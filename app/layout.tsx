import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StoryToon - Turn Your Stories into Comics Instantly',
  description: 'Transform your written stories into beautiful illustrated comic panels with balloons and consistent characters. AI-powered story to comic converter.',
  keywords: ['story to comic', 'comic generator', 'AI comics', 'story converter', 'storytelling'],
  authors: [{ name: 'StoryToon Team' }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f172a',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={cn(inter.className, "min-h-screen bg-background antialiased")}>
        {children}
      </body>
    </html>
  )
}
