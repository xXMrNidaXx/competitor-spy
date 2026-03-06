import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Competitor Spy - Analyze Any Website Instantly',
  description: 'Enter a competitor URL and get instant insights: tech stack, SEO audit, performance metrics, and more. Free analysis tool.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-white min-h-screen">{children}</body>
    </html>
  )
}
