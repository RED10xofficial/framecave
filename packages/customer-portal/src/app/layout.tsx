import type { Metadata } from 'next'
import { Navbar } from '@/components/Navbar'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'FrameCave - Custom Frames for Your Photos',
    template: '%s | FrameCave',
  },
  description:
    'Upload your photo and customize it with premium wooden, metal, or canvas frames. Order online with instant delivery.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  )
}
