import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Crypto Top-Up | Recharge Phones with Crypto',
  description: 'Pay with Bitcoin, Lightning, or USDC to recharge mobile phones in 150+ countries. Instant delivery, competitive rates.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-gray-900 text-white">
        {children}
      </body>
    </html>
  )
}