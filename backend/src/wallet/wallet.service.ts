import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';
import TronWeb from 'tronweb';
import * as bip32 from 'bip32';

export enum Network {
  TRC20 = 'TRC20',
  ERC20 = 'ERC20',
  POLYGON = 'POLYGON',
}

@Injectable()
export class WalletService {
  private masterSeed: string;
  private tronWeb: TronWeb;

  constructor(private configService: ConfigService) {
    this.masterSeed = this.configService.get<string>('HD_WALLET_MASTER_SEED') || '';
    
    // Initialize TronWeb for TRC20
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
   * Derive a unique address for an invoice
   * @param invoiceIndex - Unique index for the invoice
   * @param network - Network type
   * @returns { address, derivationPath }
   */
  async deriveAddress(invoiceIndex: number, network: Network): Promise<{ address: string; derivationPath: string }> {
    let derivationPath: string;
    let address: string;

    switch (network) {
      case Network.TRC20:
        derivationPath = `m/44'/195'/0'/0/${invoiceIndex}`;
        address = await this.deriveTronAddress(derivationPath);
        break;
      
      case Network.ERC20:
      case Network.POLYGON:
        derivationPath = `m/44'/60'/0'/0/${invoiceIndex}`;
        address = await this.deriveEVMAddress(derivationPath);
        break;
      
      default:
        throw new Error(`Unsupported network: ${network}`);
    }

    return { address, derivationPath };
  }

  /**
   * Derive Tron (TRC20) address from derivation path
   */
  private async deriveTronAddress(derivationPath: string): Promise<string> {
    if (!this.masterSeed) {
      throw new Error('HD_WALLET_MASTER_SEED not configured');
    }

    // For production, use KMS or secure key derivation
    // This is a simplified version - in production, keys should never be in memory
    const seed = Buffer.from(this.masterSeed, 'hex');
    const root = bip32.fromSeed(seed);
    const pathParts = derivationPath.split('/').slice(1);
    let node = root;
    
    for (const part of pathParts) {
      const index = part.endsWith("'") 
        ? parseInt(part.slice(0, -1)) + 0x80000000 
        : parseInt(part);
      node = node.derive(index);
    }
    
    const privateKey = node.privateKey?.toString('hex');
    if (!privateKey) {
      throw new Error('Failed to derive private key');
    }
    
    const account = this.tronWeb.address.fromPrivateKey(privateKey);
    return account;
  }

  /**
   * Derive EVM (ERC20/Polygon) address from derivation path
   */
  private async deriveEVMAddress(derivationPath: string): Promise<string> {
    if (!this.masterSeed) {
      throw new Error('HD_WALLET_MASTER_SEED not configured');
    }

    // For production, use KMS or secure key derivation
    const seed = Buffer.from(this.masterSeed, 'hex');
    const root = bip32.fromSeed(seed);
    const pathParts = derivationPath.split('/').slice(1);
    let node = root;
    
    for (const part of pathParts) {
      const index = part.endsWith("'") 
        ? parseInt(part.slice(0, -1)) + 0x80000000 
        : parseInt(part);
      node = node.derive(index);
    }
    
    const privateKey = node.privateKey;
    if (!privateKey) {
      throw new Error('Failed to derive private key');
    }
    
    const wallet = new ethers.Wallet(privateKey);
    return wallet.address;
  }

  /**
   * Get the USDT contract address for a network
   */
  getUSDTContract(network: Network): string {
    switch (network) {
      case Network.TRC20:
        return this.configService.get<string>('USDT_TRC20_CONTRACT') || 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
      case Network.ERC20:
        return this.configService.get<string>('USDT_ERC20_CONTRACT') || '0xdAC17F958D2ee523a2206206994597C13D831ec7';
      case Network.POLYGON:
        return this.configService.get<string>('USDT_POLYGON_CONTRACT') || '0xc2132D05D31c914a87C6611C10748AEb04B58e8F';
      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }
}

