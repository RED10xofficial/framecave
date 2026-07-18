'use client'

import { useEffect, useRef, useState } from 'react'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import type { CatalogFrame } from '@shared/types/frame'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import {
  uploadPhoto,
  createOrder,
  getDeliveryAddresses,
  getFrames,
  createRazorpayCheckout,
  verifyRazorpayPayment,
} from '@shared/api/client'
import { openRazorpayCheckout, RazorpayDismissedError } from '@/lib/razorpay'
import { Stepper } from '@/components/frame-builder/Stepper'
import { BuilderStepperPanel } from '@/components/frame-builder/BuilderStepperPanel'
import { StepUpload } from '@/components/frame-builder/StepUpload'
import { StepAdjust } from '@/components/frame-builder/StepAdjust'
import { StepAddress } from '@/components/frame-builder/StepAddress'
import { StepPayment } from '@/components/frame-builder/StepPayment'
import { useAuth } from '@/context/AuthProvider'
import type { AdjustData } from '@/components/InteractiveFrame'
import { renderFrameToBlob } from '@/lib/renderFrameToBlob'
import { useRouter } from 'next/navigation'
import { PaymentSuccessCelebration } from '@/components/frame-builder/PaymentSuccessCelebration'
import { BuilderSkeleton } from '@/components/skeletons/BuilderSkeleton'

const STEPS = [...BUILDER_COPY.steps]

export function FrameBuilder() {
  const router = useRouter()
  const { user, openLoginModal } = useAuth()
  const [step, setStep] = useState(1)
  const [frames, setFrames] = useState<CatalogFrame[]>([])
  const [framesLoading, setFramesLoading] = useState(true)
  const [selectedFrame, setSelectedFrame] = useState<CatalogFrame | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [sourceFile, setSourceFile] = useState<File | null>(null)
  const [adjustData, setAdjustData] = useState<AdjustData>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    orientation: 'portrait',
  })
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [payLabel, setPayLabel] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [completedFrameImageUrl, setCompletedFrameImageUrl] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const previewRef = useRef<string | null>(null)

  useEffect(() => {
    void getFrames()
      .then((list) => {
        setFrames(list)
        setSelectedFrame(list[0] ?? null)
      })
      .catch(() => setSubmitError('Couldn’t load frames — please refresh'))
      .finally(() => setFramesLoading(false))
  }, [])

  useEffect(() => {
    previewRef.current = imagePreview
    return () => {
      const url = previewRef.current
      if (url?.startsWith('blob:')) URL.revokeObjectURL(url)
    }
  }, [imagePreview])

  useEffect(() => {
    if (!user || !selectedAddressId) {
      setSelectedAddress(null)
      return
    }
    void getDeliveryAddresses(user.id)
      .then((list) => {
        setSelectedAddress(list.find((a) => a.id === selectedAddressId) ?? null)
      })
      .catch(() => setSelectedAddress(null))
  }, [user, selectedAddressId, step])

  const handleImageSelect = (file: File, previewUrl: string) => {
    setSourceFile(file)
    setImagePreview((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev)
      return previewUrl
    })
    setAdjustData({ scale: 1, offsetX: 0, offsetY: 0, orientation: 'portrait' })
    setSubmitted(false)
    setSubmitError(null)
    setSelectedAddressId(null)
    setSelectedAddress(null)
    setCompletedFrameImageUrl(null)
  }

  const goToAddressStep = () => {
    const advance = () => setStep(3)
    if (!user) {
      openLoginModal(advance)
      return
    }
    advance()
  }

  const handlePayWithRazorpay = () => {
    if (!imagePreview || !selectedAddressId || !selectedFrame) return

    const payForOrder = async () => {
      setSubmitting(true)
      setSubmitError(null)
      setPayLabel(BUILDER_COPY.payment.preparingOrder)
      try {
        let uploadedImageUrl: string | undefined
        if (sourceFile) {
          const uploaded = await uploadPhoto(sourceFile)
          uploadedImageUrl = uploaded.url
        }

        const blob = await renderFrameToBlob(imagePreview, adjustData, selectedFrame.preview_image)
        const file = new File([blob], 'frame.jpg', { type: 'image/jpeg' })
        const { url } = await uploadPhoto(file)
        const order = await createOrder({
          imageUrl: url,
          uploadedImageUrl,
          frameId: selectedFrame.id,
          cropData: adjustData,
          deliveryAddressId: selectedAddressId,
        })

        const session = await createRazorpayCheckout(order.id)
        setSubmitting(false)
        setPayLabel(null)

        const payment = await openRazorpayCheckout(session)

        setSubmitting(true)
        setPayLabel(BUILDER_COPY.payment.verifyingPayment)
        await verifyRazorpayPayment({
          orderId: order.id,
          razorpay_payment_id: payment.razorpay_payment_id,
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_signature: payment.razorpay_signature,
        })
        setCompletedFrameImageUrl(url)
        setSubmitted(true)
      } catch (err) {
        if (err instanceof RazorpayDismissedError) return
        console.error(err)
        setSubmitError(
          err instanceof Error
            ? err.message.includes('signature') || err.message.includes('verify')
              ? BUILDER_COPY.errors.paymentVerifyFailed
              : err.message.includes('Payment')
                ? BUILDER_COPY.errors.paymentFailed
                : err.message
            : BUILDER_COPY.errors.paymentFailed
        )
      } finally {
        setSubmitting(false)
        setPayLabel(null)
      }
    }

    if (!user) {
      openLoginModal(payForOrder)
      return
    }

    payForOrder()
  }

  const resetBuilder = () => {
    setStep(1)
    setSubmitted(false)
    setImagePreview(null)
    setSourceFile(null)
    setAdjustData({ scale: 1, offsetX: 0, offsetY: 0, orientation: 'portrait' })
    setSelectedAddressId(null)
    setSelectedAddress(null)
    setSubmitError(null)
    setCompletedFrameImageUrl(null)
    if (frames[0]) setSelectedFrame(frames[0])
  }

  const goToOrders = () => {
    resetBuilder()
    router.push('/orders')
  }

  if (submitted && completedFrameImageUrl) {
    return (
      <PaymentSuccessCelebration
        frameImageUrl={completedFrameImageUrl}
        onCreateAnother={resetBuilder}
        onViewOrders={goToOrders}
      />
    )
  }

  if (framesLoading) {
    return <BuilderSkeleton />
  }

  if (!selectedFrame || frames.length === 0) {
    return (
      <div className="px-4 lg:px-10 py-20 text-center text-sm text-gray-500">
        No frames available right now — please check back soon.
      </div>
    )
  }

  const sidebarContent = () => {
    if (step === 1) {
      return { title: BUILDER_COPY.sidebar.uploadTitle, tips: BUILDER_COPY.sidebar.uploadTips }
    }
    if (step === 2) {
      return { title: BUILDER_COPY.sidebar.adjustTitle, tips: BUILDER_COPY.sidebar.adjustTips }
    }
    if (step === 3) {
      return { title: BUILDER_COPY.sidebar.addressTitle, tips: BUILDER_COPY.sidebar.addressTips }
    }
    return { title: BUILDER_COPY.sidebar.paymentTitle, tips: BUILDER_COPY.sidebar.paymentTips }
  }

  const sidebar = sidebarContent()
  const stepTitle = BUILDER_COPY.steps[step - 1]
  const stepSubtitle = BUILDER_COPY.stepSubtitles[step - 1]

  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      <div className="flex-1 min-w-0 flex flex-col lg:flex-row lg:min-h-0">
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="shrink-0 px-4 lg:px-10 pt-4 lg:pt-5 pb-3 lg:pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 mb-1.5">
              Step {step} of {BUILDER_COPY.steps.length}
            </p>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-gray-900">
              {stepTitle}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{stepSubtitle}</p>

            <div className="mt-3 lg:hidden">
              <Stepper steps={STEPS} currentStep={step} orientation="horizontal" />
            </div>
          </div>

          {submitError && (
            <div className="mx-4 lg:mx-10 mb-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shrink-0">
              {submitError}
            </div>
          )}

          <div className="flex-1 min-h-0 mx-4 lg:mx-10 mb-4 lg:mb-5 rounded-2xl border border-gray-100 bg-white/60 overflow-hidden flex flex-col">
            <div className="flex flex-1 min-h-0 flex-col items-center w-full py-3 lg:py-4">
              {step === 1 && (
                <StepUpload
                  imagePreview={imagePreview}
                  onImageSelect={handleImageSelect}
                  onNext={() => imagePreview && setStep(2)}
                />
              )}
              {step === 2 && imagePreview && (
                <StepAdjust
                  imageUrl={imagePreview}
                  adjustData={adjustData}
                  onAdjustChange={setAdjustData}
                  onBack={() => setStep(1)}
                  onNext={goToAddressStep}
                  frames={frames}
                  selectedFrame={selectedFrame}
                  onFrameSelect={setSelectedFrame}
                />
              )}
              {step === 3 && user && (
                <StepAddress
                  userId={user.id}
                  userName={user.fullname}
                  userPhone={user.phone}
                  selectedAddressId={selectedAddressId}
                  onSelectAddress={setSelectedAddressId}
                  onBack={() => setStep(2)}
                  onProceed={() => {
                    if (!selectedAddressId) {
                      setSubmitError(BUILDER_COPY.errors.addressRequired)
                      return
                    }
                    setSubmitError(null)
                    setStep(4)
                  }}
                />
              )}
              {step === 4 && user && (
                <StepPayment
                  frame={selectedFrame}
                  address={selectedAddress}
                  onBack={() => setStep(3)}
                  onPay={handlePayWithRazorpay}
                  paying={submitting}
                  payLabel={payLabel ?? undefined}
                />
              )}
            </div>
          </div>
        </div>

        <BuilderStepperPanel
          currentStep={step}
          sidebarTitle={sidebar.title}
          sidebarTips={sidebar.tips}
        />
      </div>
    </div>
  )
}
