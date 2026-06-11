'use client'

import { useState, ChangeEvent } from 'react'
import { FrameType } from '@shared'
import { FRAME_TYPES, FRAME_PRICING } from '@shared/constants/frames'

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [frameType, setFrameType] = useState<FrameType>('wooden')

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <section className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-center mb-8">Upload Your Photo</h1>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm"
          />
          <p className="mt-2 text-sm text-gray-500">JPG, PNG up to 10MB</p>
        </div>

        {preview && (
          <div className="aspect-square max-w-md mx-auto overflow-hidden rounded-lg shadow-lg">
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Select Frame Type</label>
          <select
            value={frameType}
            onChange={(e) => setFrameType(e.target.value as FrameType)}
            className="w-full border rounded-lg px-3 py-2"
          >
            {FRAME_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)} — ₹{FRAME_PRICING[type]}
              </option>
            ))}
          </select>
        </div>

        {selectedFile && (
          <button className="btn-primary w-full">Continue to Checkout — ₹{FRAME_PRICING[frameType]}</button>
        )}
      </div>
    </section>
  )
}
