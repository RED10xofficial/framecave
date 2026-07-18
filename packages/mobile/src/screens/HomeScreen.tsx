import { useEffect, useRef, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, type View as RNView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import { captureRef } from 'react-native-view-shot'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { getFrameDisplayDimensions } from '@shared/constants/frameLayout'
import type { CatalogFrame } from '@shared/types/frame'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import { Stepper } from '../components/frame-builder/Stepper'
import { StepUpload } from '../components/frame-builder/StepUpload'
import { StepAdjust, AdjustData } from '../components/frame-builder/StepAdjust'
import { StepAddress } from '../components/frame-builder/StepAddress'
import { StepPayment } from '../components/frame-builder/StepPayment'
import { PaymentSuccessCelebration } from '../components/frame-builder/PaymentSuccessCelebration'
import { BuilderSkeleton } from '../components/skeletons/BuilderSkeleton'
import { useAuth } from '../context/AuthContext'
import { uploadPhoto, createOrder, getDeliveryAddresses, getFrames } from '../services/api'
import { colors, spacing } from '../constants/theme'
import type { MainTabParamList } from '../navigators/MainTabNavigator'

const STEPS = [...BUILDER_COPY.steps]

export function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>()
  const { user, openLoginModal } = useAuth()
  const frameRef = useRef<RNView>(null)
  const [step, setStep] = useState(1)
  const [frames, setFrames] = useState<CatalogFrame[]>([])
  const [framesLoading, setFramesLoading] = useState(true)
  const [selectedFrame, setSelectedFrame] = useState<CatalogFrame | null>(null)
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [adjustData, setAdjustData] = useState<AdjustData>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    orientation: 'portrait',
  })
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [completedFrameImageUrl, setCompletedFrameImageUrl] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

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
    if (!user || !selectedAddressId) {
      setSelectedAddress(null)
      return
    }
    void getDeliveryAddresses(user.id)
      .then((list) => setSelectedAddress(list.find((a) => a.id === selectedAddressId) ?? null))
      .catch(() => setSelectedAddress(null))
  }, [user, selectedAddressId, step])

  const goToAddressStep = () => {
    const advance = () => setStep(3)
    if (!user) {
      openLoginModal(advance)
      return
    }
    advance()
  }

  const handleCompleteOrder = () => {
    if (!imageUri || !selectedAddressId || !selectedFrame) return

    const completeOrder = async () => {
      setSubmitting(true)
      setSubmitError(null)
      try {
        if (!frameRef.current) throw new Error('Frame preview not ready')
        const frameSize = getFrameDisplayDimensions(adjustData.orientation ?? 'portrait')
        const uri = await captureRef(frameRef, {
          format: 'jpg',
          quality: 0.92,
          width: frameSize.width,
          height: frameSize.height,
        })
        const originalBlob = await (await fetch(imageUri)).blob()
        const { url: uploadedImageUrl } = await uploadPhoto(originalBlob)
        const blob = await (await fetch(uri)).blob()
        const { url } = await uploadPhoto(blob)
        await createOrder({
          imageUrl: url,
          uploadedImageUrl,
          frameId: selectedFrame.id,
          cropData: adjustData,
          deliveryAddressId: selectedAddressId,
        })
        setCompletedFrameImageUrl(url)
        setSubmitted(true)
      } catch (err) {
        console.error(err)
        setSubmitError(err instanceof Error ? err.message : BUILDER_COPY.errors.submitFailed)
      } finally {
        setSubmitting(false)
      }
    }

    if (!user) {
      openLoginModal(completeOrder)
      return
    }

    completeOrder()
  }

  const resetBuilder = () => {
    setStep(1)
    setSubmitted(false)
    setImageUri(null)
    setAdjustData({ scale: 1, offsetX: 0, offsetY: 0, orientation: 'portrait' })
    setSelectedAddressId(null)
    setSelectedAddress(null)
    setSubmitError(null)
    setCompletedFrameImageUrl(null)
    if (frames[0]) setSelectedFrame(frames[0])
  }

  const goToOrders = () => {
    resetBuilder()
    navigation.navigate('Orders')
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
      <View style={styles.loading}>
        <Text style={styles.loadingText}>No frames available right now.</Text>
      </View>
    )
  }

  const stepTitle = BUILDER_COPY.steps[step - 1]
  const stepSubtitle = BUILDER_COPY.stepSubtitles[step - 1]

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.stepBadge}>
          Step {step} of {STEPS.length}
        </Text>
        <Text style={styles.stepTitle}>{stepTitle}</Text>
        <Text style={styles.stepSubtitle}>{stepSubtitle}</Text>
        <Stepper steps={STEPS} currentStep={step} />
      </View>

      {submitError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{submitError}</Text>
        </View>
      ) : null}

      <View style={styles.contentCard}>
        <View style={styles.contentInner}>
          {step === 1 && (
            <StepUpload
              imageUri={imageUri}
              onImageSelect={(uri) => {
                setImageUri(uri)
                setAdjustData({ scale: 1, offsetX: 0, offsetY: 0, orientation: 'portrait' })
                setSubmitted(false)
                setSubmitError(null)
                setSelectedAddressId(null)
                setSelectedAddress(null)
              }}
              onNext={() => imageUri && setStep(2)}
            />
          )}
          {step === 2 && imageUri && (
            <StepAdjust
              imageUri={imageUri}
              adjustData={adjustData}
              onAdjustChange={setAdjustData}
              onBack={() => setStep(1)}
              onNext={goToAddressStep}
              frameRef={frameRef}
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
              onPay={handleCompleteOrder}
              paying={submitting}
            />
          )}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingBottom: spacing.dockClearance,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  loadingText: { fontSize: 14, color: colors.textMuted },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  stepBadge: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textLight,
    marginBottom: 6,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
  },
  stepSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  contentCard: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    backgroundColor: 'rgba(255,255,255,0.85)',
    overflow: 'hidden',
  },
  contentInner: {
    flex: 1,
    paddingVertical: 12,
  },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: { color: colors.error, fontSize: 13 },
})
