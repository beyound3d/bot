import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Network } from '@prisma/client';

export class CreateInvoiceDto {
  @IsNumber()
  @Min(0.01)
  fiatAmountUsd: number;

  @IsEnum(Network)
  network: Network;

  @IsOptional()
  @IsString()
  customerId?: string;
}

