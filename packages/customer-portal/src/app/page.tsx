import { FrameType } from '@shared'
import { FRAME_PRICING } from '@shared/constants/frames'
import { FrameCard } from '@/components/FrameCard'
import { SEOHeader } from '@/components/SEOHeader'

export const metadata = {
  title: 'FrameCave - Custom Frames for Your Photos',
  description:
    'Upload your photo and customize it with premium wooden, metal, or canvas frames. Order online with instant delivery.',
}

export default function Home() {
  return (
    <>
      <SEOHeader
        title="Custom Frames Online"
        subtitle="Personalize your photos with premium frames"
      />

      <section className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">Our Frame Collection</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(FRAME_PRICING).map(([type, price]) => (
            <FrameCard key={type} frameType={type as FrameType} price={price} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <a href="/upload" className="btn-primary">
            Upload Your Photo
          </a>
        </div>
      </section>
    </>
  )
}
