import type { Metadata, Viewport } from 'next'
import { GardenProvider } from '@/components/garden'
import { Frame } from '@/components/frame'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Hanzi Garden · HSK 1', template: '%s | Hanzi Garden' },
  description:
    'Practice Mandarin with English and Khmer explanations, flashcards, audio and stroke order.',
  icons: { icon: '/mark.svg' },
  robots: { index: false, follow: false },
}
export const viewport: Viewport = { themeColor: '#f6f8f6', viewportFit: 'cover' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-garden="local">
      <body>
        <GardenProvider>
          <Frame>{children}</Frame>
        </GardenProvider>
      </body>
    </html>
  )
}
