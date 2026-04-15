import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { QueryProvider } from '@/providers/QueryProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Crypto Top-Up | Recharge Phones with Crypto',
  description: 'Pay with Bitcoin, Lightning, or USDC to recharge mobile phones in 150+ countries. Instant delivery, competitive rates.',
  keywords: ['crypto', 'bitcoin', 'mobile recharge', 'airtime', 'USDC', 'lightning network'],
  openGraph: {
    title: 'Crypto Top-Up',
    description: 'Recharge any phone with cryptocurrency',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Crypto Top-Up',
    description: 'Recharge any phone with cryptocurrency',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-900 text-white`}>
        <QueryProvider>
          {children}
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1f2937',
                color: '#fff',
                border: '1px solid #374151',
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  )
}