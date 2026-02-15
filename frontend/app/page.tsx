'use client';

import { useState } from 'react';
import { CreateInvoiceForm } from '@/components/CreateInvoiceForm';
import { InvoiceDisplay } from '@/components/InvoiceDisplay';
import { Invoice } from '@/types';

export default function Home() {
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          USDT Payment Portal
        </h1>
        
        {!invoice ? (
          <CreateInvoiceForm onInvoiceCreated={setInvoice} />
        ) : (
          <InvoiceDisplay invoice={invoice} />
        )}
      </div>
    </main>
  );
}

