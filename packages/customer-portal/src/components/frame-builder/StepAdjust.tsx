import type { CatalogFrame } from '@shared/types/frame'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import type { AdjustData } from '@/components/InteractiveFrame'
import { InteractiveFrame } from '@/components/InteractiveFrame'
import { AdjustInstructionCallout } from '@/components/frame-builder/AdjustInstructionCallout'

interface StepAdjustProps {
  imageUrl: string
  adjustData: AdjustData
  onAdjustChange: (data: AdjustData) => void
  onBack: () => void
  onNext: () => void
  frames: CatalogFrame[]
  selectedFrame: CatalogFrame
  onFrameSelect: (frame: CatalogFrame) => void
}

export function StepAdjust({
  imageUrl,
  adjustData,
  onAdjustChange,
  onBack,
  onNext,
  frames,
  selectedFrame,
  onFrameSelect,
}: StepAdjustProps) {
  return (
    <>
      <AdjustInstructionCallout />
      <div className="flex flex-col w-full max-w-2xl mx-auto px-4 lg:px-0 pt-2 lg:pt-0 lg:h-full lg:min-h-0 lg:flex-1 gap-4 lg:gap-5">
      <div className="lg:flex-1 lg:min-h-0 lg:flex lg:items-center lg:justify-center">
        <InteractiveFrame
          imageUrl={imageUrl}
          adjustData={adjustData}
          onChange={onAdjustChange}
          frames={frames}
          selectedFrame={selectedFrame}
          onFrameSelect={onFrameSelect}
        />
      </div>

      <div className="flex gap-4 shrink-0">
        <button type="button" onClick={onBack} className="btn-secondary flex-1 shadow-sm">
          {BUILDER_COPY.buttons.back}
        </button>
        <button type="button" onClick={onNext} className="btn-primary flex-[2] shadow-sm">
          {BUILDER_COPY.buttons.toAddress}
        </button>
      </div>
      </div>
    </>
  )
}
