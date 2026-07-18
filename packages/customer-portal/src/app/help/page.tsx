import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, Mail, Phone } from 'lucide-react'
import { getCompanySettings } from '@shared/api/client'
import { generatePageMetadata } from '@/lib/seo'

export const metadata: Metadata = generatePageMetadata({
  title: 'Help & Support',
  description: 'Get in touch with the FrameCave team — phone, email, and everything about us.',
  path: '/help',
})

// Company info rarely changes; re-fetch at most once an hour.
export const revalidate = 3600

export default async function HelpPage() {
  const settings = await getCompanySettings().catch(() => null)

  return (
    <div className="w-full min-h-full flex flex-col items-center px-4 lg:px-10 py-10 lg:py-16">
      <Link
        href="/"
        className="self-start inline-flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-gray-700 transition-colors mb-6"
      >
        <ChevronLeft className="w-4 h-4" strokeWidth={2} />
        Back to Home
      </Link>
      <div className="w-full max-w-lg flex flex-col items-center text-center">
        <div className="relative w-36 h-36">
          <Image
            src="/share-image.png"
            alt="FrameCave mascot"
            fill
            priority
            className="object-contain drop-shadow-xl"
          />
        </div>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">We&apos;re here to help</h1>
        <p className="mt-2.5 text-sm text-gray-500 max-w-sm leading-relaxed">
          {settings?.about ||
            'FrameCave turns your favourite photos into beautifully framed gifts.'}
        </p>

        <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {settings?.phone && (
            <a
              href={`tel:${settings.phone}`}
              className="group relative overflow-hidden rounded-2xl border border-gray-200/80 p-5 flex flex-col items-start gap-4 text-left hover:-translate-y-0.5 transition-transform shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
            >
              {/* Premium monochrome gradient — shared with the frame builder stepper panel */}
              <div
                className="absolute inset-0 bg-[linear-gradient(145deg,#fafafa_0%,#f5f5f5_42%,#ececec_100%)]"
                aria-hidden
              />
              <div
                className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/90 blur-2xl"
                aria-hidden
              />
              <div
                className="absolute bottom-6 -left-8 h-24 w-24 rounded-full bg-neutral-300/25 blur-2xl"
                aria-hidden
              />
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.95)_0%,transparent_55%)]"
                aria-hidden
              />

              <span className="relative w-10 h-10 rounded-full bg-white/85 border border-gray-900/10 flex items-center justify-center shadow-sm">
                <Phone className="w-[18px] h-[18px] text-gray-900" strokeWidth={2} />
              </span>
              <span className="relative">
                <span className="block text-xs text-gray-500">Call us</span>
                <span className="block text-sm font-semibold text-gray-900 mt-0.5">{settings.phone}</span>
              </span>
            </a>
          )}

          {settings?.email && (
            <a
              href={`mailto:${settings.email}`}
              className="group relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-5 flex flex-col items-start gap-4 text-left hover:-translate-y-0.5 hover:shadow-lg transition-all"
            >
              <span className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center">
                <Mail className="w-[18px] h-[18px] text-brand" strokeWidth={2} />
              </span>
              <span>
                <span className="block text-xs text-gray-400">Email us</span>
                <span className="block text-sm font-semibold text-gray-900 mt-0.5 break-all">
                  {settings.email}
                </span>
              </span>
            </a>
          )}
        </div>

        {!settings?.phone && !settings?.email && (
          <p className="mt-6 text-sm text-gray-400">Contact details coming soon.</p>
        )}

        <p className="mt-10 text-xs text-gray-400">Made with care by FrameCave 🐼</p>
      </div>
    </div>
  )
}
