import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService, Network } from '../wallet/wallet.service';
import { InvoiceService } from '../invoice/invoice.service';
import { ethers } from 'ethers';
import TronWeb from 'tronweb';
import { InvoiceStatus, Network as PrismaNetwork } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class BlockchainService {
  private readonly logger = new Logger(BlockchainService.name);
  private evmProviders: Map<PrismaNetwork, ethers.JsonRpcProvider> = new Map();
  private tronWeb: TronWeb;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private walletService: WalletService,
    private invoiceService: InvoiceService,
  ) {
    this.initializeProviders();
  }

  private initializeProviders() {
    // Initialize EVM providers
    const ethereumRpc = this.configService.get<string>('ETHEREUM_RPC_URL');
    const polygonRpc = this.configService.get<string>('POLYGON_RPC_URL');

    if (ethereumRpc) {
      this.evmProviders.set(PrismaNetwork.ERC20, new ethers.JsonRpcProvider(ethereumRpc));
    }

    if (polygonRpc) {
      this.evmProviders.set(PrismaNetwork.POLYGON, new ethers.JsonRpcProvider(polygonRpc));
    }

    // Initialize TronWeb
    const tronGridApiKey = this.configService.get<string>('TRONGRID_API_KEY');
    const tronNetwork = this.configService.get<string>('TRON_NETWORK') || 'mainnet';
    
    this.tronWeb = new TronWeb({
      fullHost: tronNetwork === 'mainnet' 
        ? 'https://api.trongrid.io'
        : 'https://api.shasta.trongrid.io',
      headers: tronGridApiKey ? { 'TRON-PRO-API-KEY': tronGridApiKey } : {},
    });
  }

  /**
   * Watch for USDT transfers to invoice addresses
   */
  async watchInvoiceAddresses() {
    const activeInvoices = await this.prisma.invoice.findMany({
      where: {
        status: {
          in: [InvoiceStatus.PENDING, InvoiceStatus.DETECTED],
        },
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    this.logger.log(`Watching ${activeInvoices.length} active invoices`);

    for (const invoice of activeInvoices) {
      try {
        await this.checkInvoicePayment(invoice.address, invoice.network);
      } catch (error) {
        this.logger.error(`Error checking invoice ${invoice.id}:`, error);
      }
    }
  }

  /**
   * Check for payments to a specific address
   */
  async checkInvoicePayment(address: string, network: PrismaNetwork) {
    switch (network) {
      case PrismaNetwork.TRC20:
        return this.checkTronPayment(address);
      case PrismaNetwork.ERC20:
      case PrismaNetwork.POLYGON:
        return this.checkEVMPayment(address, network);
      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }

  /**
   * Check Tron (TRC20) payments
   */
  private async checkTronPayment(address: string) {
    const usdtContract = this.walletService.getUSDTContract(Network.TRC20);
    
    try {
      // Get TRC20 transfers to this address
      const contract = await this.tronWeb.contract().at(usdtContract);
      const transfers = await this.tronWeb.getEventResult(usdtContract, {
        eventName: 'Transfer',
        blockNumber: 'latest',
        onlyConfirmed: true,
      });

      // Filter transfers to our address
      const relevantTransfers = transfers.data?.filter(
        (tx: any) => tx.result?.to === address,
      ) || [];

      for (const transfer of relevantTransfers) {
        await this.processPayment(
          address,
          transfer.transaction,
          transfer.result.from,
          transfer.result.to,
          transfer.result.value,
          PrismaNetwork.TRC20,
        );
      }
    } catch (error) {
      this.logger.error(`Error checking Tron payment for ${address}:`, error);
    }
  }

  /**
   * Check EVM (ERC20/Polygon) payments
   */
  private async checkEVMPayment(address: string, network: PrismaNetwork) {
    const provider = this.evmProviders.get(network);
    if (!provider) {
      throw new Error(`Provider not initialized for ${network}`);
    }

    const usdtContract = this.walletService.getUSDTContract(
      network === PrismaNetwork.ERC20 ? Network.ERC20 : Network.POLYGON,
    );

    try {
      // Create USDT contract instance
      const contract = new ethers.Contract(
        usdtContract,
        [
          'event Transfer(address indexed from, address indexed to, uint256 value)',
        ],
        provider,
      );

      // Get recent blocks (last 100 blocks)
      const currentBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 100);

      // Query Transfer events
      const filter = contract.filters.Transfer(null, address);
      const events = await contract.queryFilter(filter, fromBlock, currentBlock);

      for (const event of events) {
        const tx = await provider.getTransaction(event.transactionHash);
        const receipt = await provider.getTransactionReceipt(event.transactionHash);

        await this.processPayment(
          address,
          event.transactionHash,
          event.args[0],
          event.args[1],
          event.args[2].toString(),
          network,
          {
            blockNumber: receipt.blockNumber,
            confirmations: receipt.confirmations,
          },
        );
      }
    } catch (error) {
      this.logger.error(`Error checking EVM payment for ${address}:`, error);
    }
  }

  /**
   * Process a detected payment
   */
  private async processPayment(
    address: string,
    txHash: string,
    fromAddress: string,
    toAddress: string,
    amount: string,
    network: PrismaNetwork,
    metadata?: any,
  ) {
    // Check if payment already exists
    const existing = await this.prisma.payment.findUnique({
      where: { txHash },
    });

    if (existing) {
      return; // Already processed
    }

    // Find invoice
    const invoice = await this.invoiceService.getInvoiceByAddress(address);
    if (!invoice) {
      this.logger.warn(`Invoice not found for address ${address}`);
      return;
    }

    // Convert amount to Decimal
    const amountDecimal = new Decimal(amount).div(1e6); // USDT has 6 decimals

    // Create payment record
    const payment = await this.prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        txHash,
        fromAddress,
        toAddress,
        amount: amountDecimal,
        confirmations: metadata?.confirmations || 0,
        rawTx: metadata || {},
      },
    });

    // Update invoice status
    if (invoice.status === InvoiceStatus.PENDING) {
      await this.invoiceService.updateInvoiceStatus(
        invoice.id,
        InvoiceStatus.DETECTED,
        invoice,
      );
    }

    this.logger.log(`Payment detected: ${txHash} for invoice ${invoice.id}`);

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        actor: 'system',
        action: 'PAYMENT_DETECTED',
        entity: 'Payment',
        entityId: payment.id,
        after: payment as any,
      },
    });

    return payment;
  }

  /**
   * Get transaction confirmations
   */
  async getConfirmations(txHash: string, network: PrismaNetwork): Promise<number> {
    switch (network) {
      case PrismaNetwork.TRC20:
        return this.getTronConfirmations(txHash);
      case PrismaNetwork.ERC20:
      case PrismaNetwork.POLYGON:
        return this.getEVMConfirmations(txHash, network);
      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }

  private async getTronConfirmations(txHash: string): Promise<number> {
    try {
      const tx = await this.tronWeb.trx.getTransaction(txHash);
      if (!tx) return 0;

      const currentBlock = await this.tronWeb.trx.getCurrentBlock();
      return Math.max(0, currentBlock.block_header.raw_data.number - tx.blockNumber);
    } catch (error) {
      this.logger.error(`Error getting Tron confirmations:`, error);
      return 0;
    }
  }

  private async getEVMConfirmations(txHash: string, network: PrismaNetwork): Promise<number> {
    const provider = this.evmProviders.get(network);
    if (!provider) return 0;

    try {
      const receipt = await provider.getTransactionReceipt(txHash);
      if (!receipt) return 0;

      return receipt.confirmations;
    } catch (error) {
      this.logger.error(`Error getting EVM confirmations:`, error);
      return 0;
    }
  }
}

