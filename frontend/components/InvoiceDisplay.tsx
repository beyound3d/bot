'use client';

import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Invoice, InvoiceStatus } from '@/types';
import { getInvoice } from '@/lib/api';

interface InvoiceDisplayProps {
  invoice: Invoice;
}

export function InvoiceDisplay({ invoice: initialInvoice }: InvoiceDisplayProps) {
  const [invoice, setInvoice] = useState(initialInvoice);
  const [timeLeft, setTimeLeft] = useState('');
  const [copied, setCopied] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Generate QR code
    if (qrCanvasRef.current) {
      QRCode.toCanvas(qrCanvasRef.current, invoice.address, {
        width: 256,
        margin: 2,
      });
    }
  }, [invoice.address]);

  useEffect(() => {
    // Poll for invoice updates
    const interval = setInterval(async () => {
      try {
        const updated = await getInvoice(invoice.id);
        setInvoice(updated);
      } catch (error) {
        console.error('Failed to fetch invoice update:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [invoice.id]);

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      const expiresAt = new Date(invoice.expiresAt);
      const now = new Date();
      const diff = expiresAt.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Expired');
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [invoice.expiresAt]);

  const copyAddress = () => {
    navigator.clipboard.writeText(invoice.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (status?: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.CONFIRMED:
        return 'bg-green-100 text-green-800';
      case InvoiceStatus.DETECTED:
        return 'bg-yellow-100 text-yellow-800';
      case InvoiceStatus.EXPIRED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Payment Invoice</h2>
        {invoice.status && (
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(invoice.status)}`}>
            {invoice.status}
          </span>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
            <p className="text-3xl font-bold text-gray-800">{invoice.usdtAmount} USDT</p>
            <p className="text-sm text-gray-500 mt-1">≈ ${(parseFloat(invoice.usdtAmount) * invoice.rate).toFixed(2)} USD</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Network</p>
            <p className="text-lg font-semibold text-gray-800">{invoice.network}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Expires In</p>
            <p className="text-lg font-semibold text-gray-800">{timeLeft}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Payment Address</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm bg-white p-2 rounded border break-all">
                {invoice.address}
              </code>
              <button
                onClick={copyAddress}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
            <canvas ref={qrCanvasRef} />
          </div>
          <p className="text-sm text-gray-600 mt-4 text-center">
            Scan QR code to pay with your wallet
          </p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Important:</strong> Only send USDT on the {invoice.network} network to this address. 
          Sending tokens on a different network may result in permanent loss.
        </p>
      </div>

      <button
        onClick={() => window.location.reload()}
        className="mt-6 w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
      >
        Create New Invoice
      </button>
    </div>
  );
}

