import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'USDT Payment Portal',
  description: 'Self-custody USDT payment portal',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

