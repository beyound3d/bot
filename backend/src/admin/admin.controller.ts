import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceService } from '../invoice/invoice.service';
import { TreasuryService } from '../treasury/treasury.service';
import { InvoiceStatus } from '@prisma/client';

@Controller('admin')
export class AdminController {
  constructor(
    private prisma: PrismaService,
    private invoiceService: InvoiceService,
    private treasuryService: TreasuryService,
  ) {}

  @Get('invoices')
  async getInvoices(
    @Query('status') status?: InvoiceStatus,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = status ? { status } : {};
    
    const [invoices, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        include: {
          payments: true,
          _count: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      invoices,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  }

  @Get('invoices/:id')
  async getInvoice(@Param('id') id: string) {
    return this.invoiceService.getInvoice(id);
  }

  @Post('invoices/:id/refund')
  async refundInvoice(@Param('id') id: string) {
    // Implement refund logic
    const invoice = await this.invoiceService.getInvoice(id);
    // TODO: Create refund transaction
    return { message: 'Refund initiated', invoice };
  }

  @Post('invoices/:id/override-status')
  async overrideStatus(
    @Param('id') id: string,
    @Body('status') status: InvoiceStatus,
  ) {
    const invoice = await this.invoiceService.getInvoice(id);
    return this.invoiceService.updateInvoiceStatus(id, status, invoice);
  }

  @Get('payments')
  async getPayments(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        include: {
          invoice: true,
        },
        orderBy: { detectedAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      this.prisma.payment.count(),
    ]);

    return {
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  }

  @Get('treasury/stats')
  async getTreasuryStats() {
    return this.treasuryService.getTreasuryStats();
  }

  @Get('audit-logs')
  async getAuditLogs(
    @Query('entity') entity?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '100',
  ) {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = entity ? { entity } : {};
    
    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    };
  }
}

