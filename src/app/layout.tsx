import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SupportPilot - AI Support Agent for Shopify',
  description: 'The most accurate and reliable AI-powered support agent for Shopify stores, reducing support ticket volume by 30%+',
  keywords: 'Shopify, AI, Support, Chatbot, Customer Service, RAG',
  authors: [{ name: 'SupportPilot Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  )
}
