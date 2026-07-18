'use client'

import { ChangeEvent, useId, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { readImagePreview } from '@/lib/readImagePreview'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { loaderMessage, NEXT_STEP_LOADER_MS } from '@shared/constants/loaderCopy'
import { ButtonSpinner } from '@/components/ButtonSpinner'

interface StepUploadProps {
  imagePreview: string | null
  onImageSelect: (file: File, previewUrl: string) => void
  onNext: () => void
}

const PREVIEW_BOX_CLASS =
  'relative w-full aspect-[4/3] max-h-[min(52vh,480px)] mx-auto rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 shadow-sm'

const UPLOAD_AREA_CLASS =
  'relative flex w-full max-w-2xl mx-auto aspect-[4/3] max-h-[min(52vh,480px)] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden transition-all duration-200 hover:border-gray-400'

export function StepUpload({ imagePreview, onImageSelect, onNext }: StepUploadProps) {
  const inputId = useId()
  const [reading, setReading] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleNext = async () => {
    if (!imagePreview || reading || advancing) return
    setAdvancing(true)
    await new Promise((resolve) => setTimeout(resolve, NEXT_STEP_LOADER_MS))
    onNext()
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setReading(true)
    setError(null)
    try {
      const previewUrl = await readImagePreview(file)
      onImageSelect(file, previewUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : BUILDER_COPY.errors.imageLoadFailed)
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 lg:h-full lg:min-h-0 lg:flex-1 lg:gap-5 lg:px-0 lg:pt-0">
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleFileChange}
      />

      <div className="flex w-full flex-1 items-center justify-center lg:min-h-0">
        {imagePreview ? (
          <div className={`${PREVIEW_BOX_CLASS} group`}>
            <img
              src={imagePreview}
              alt="Upload preview"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <label
              htmlFor={inputId}
              className="absolute bottom-4 right-4 z-10 cursor-pointer rounded-full border border-gray-200 bg-white/95 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white"
            >
              {BUILDER_COPY.upload.changePhoto}
            </label>
          </div>
        ) : (
          <label htmlFor={inputId} className={`${UPLOAD_AREA_CLASS} ${reading ? 'cursor-wait opacity-70' : ''}`}>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.3]"
              style={{ backgroundImage: "url('/bg-frame.webp')" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-white/55"
            />
            <div className="pointer-events-none relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-gray-100 bg-white/95 shadow-sm backdrop-blur-sm">
              <ImageIcon size={28} className="text-gray-500" strokeWidth={1.5} />
            </div>
            <div className="pointer-events-none relative z-10 rounded-2xl bg-white/80 px-5 py-3 text-center shadow-sm backdrop-blur-sm">
              <p className="font-semibold text-gray-900">
                {reading ? BUILDER_COPY.upload.loading : BUILDER_COPY.upload.cta}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-600">{BUILDER_COPY.upload.hint}</p>
              <p className="mt-1 text-xs font-medium text-gray-400">{BUILDER_COPY.upload.hint2}</p>
            </div>
          </label>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={() => void handleNext()}
        disabled={!imagePreview || reading || advancing}
        className="btn-primary w-full shrink-0 shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        {advancing ? (
          <span className="inline-flex items-center justify-center gap-2">
            <ButtonSpinner />
            {loaderMessage('next')}
          </span>
        ) : (
          BUILDER_COPY.buttons.next
        )}
      </button>
    </div>
  )
}
