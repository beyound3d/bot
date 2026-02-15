import axios from 'axios';
import { Invoice, Network } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const createInvoice = async (
  fiatAmountUsd: number,
  network: Network,
  customerId?: string,
): Promise<Invoice> => {
  const response = await api.post('/invoices', {
    fiatAmountUsd,
    network,
    customerId,
  });
  return response.data;
};

export const getInvoice = async (id: string): Promise<Invoice> => {
  const response = await api.get(`/invoices/${id}`);
  return response.data;
};

export const getInvoiceByAddress = async (address: string): Promise<Invoice> => {
  const response = await api.get(`/invoices/address/${address}`);
  return response.data;
};

