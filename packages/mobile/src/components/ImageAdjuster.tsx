import { useEffect, useCallback, type RefObject } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Image, type View as RNView } from 'react-native'
import { Minus, Plus } from 'lucide-react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated'
import {
  PREMIUM_FRAME_COLOR,
  getResponsiveFrameLayout,
} from '@shared/constants/frameLayout'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import type { AdjustData } from './frame-builder/StepAdjust'
import { colors } from '../constants/theme'

interface ImageAdjusterProps {
  imageUri: string
  adjustData: AdjustData
  onChange: (data: AdjustData) => void
  frameRef?: RefObject<RNView | null>
  /** Transparent PNG overlay for the selected frame */
  previewImageUrl?: string | null
  /** Available width/height for the frame preview; it's scaled down to fit. */
  maxWidth?: number
  maxHeight?: number
}

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const ZOOM_STEP = 0.15

function clamp(value: number, min: number, max: number) {
  'worklet'
  return Math.min(max, Math.max(min, value))
}

export function ImageAdjuster({
  imageUri,
  adjustData,
  onChange,
  frameRef,
  previewImageUrl,
  maxWidth,
  maxHeight,
}: ImageAdjusterProps) {
  const orientation = adjustData.orientation ?? 'portrait'
  const layout = getResponsiveFrameLayout(orientation, maxWidth, maxHeight)
  const displayScale = layout.scale
  const usesPreviewOverlay = Boolean(previewImageUrl?.trim())

  const scale = useSharedValue(adjustData.scale)
  const savedScale = useSharedValue(adjustData.scale)
  const translateX = useSharedValue(adjustData.offsetX)
  const translateY = useSharedValue(adjustData.offsetY)
  const savedTranslateX = useSharedValue(adjustData.offsetX)
  const savedTranslateY = useSharedValue(adjustData.offsetY)

  const syncFromProps = useCallback(
    (data: AdjustData) => {
      scale.value = data.scale
      savedScale.value = data.scale
      translateX.value = data.offsetX
      translateY.value = data.offsetY
      savedTranslateX.value = data.offsetX
      savedTranslateY.value = data.offsetY
    },
    [scale, savedScale, translateX, translateY, savedTranslateX, savedTranslateY]
  )

  useEffect(() => {
    syncFromProps(adjustData)
  }, [adjustData, syncFromProps])

  const emitChange = useCallback(
    (next: Pick<AdjustData, 'scale' | 'offsetX' | 'offsetY'>) => {
      onChange({ ...next, orientation })
    },
    [onChange, orientation]
  )

  const pinch = Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = clamp(savedScale.value * event.scale, MIN_SCALE, MAX_SCALE)
    })
    .onEnd(() => {
      savedScale.value = scale.value
      runOnJS(emitChange)({
        scale: scale.value,
        offsetX: translateX.value,
        offsetY: translateY.value,
      })
    })

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      // Divide by the display scale so the stored offset stays in the same
      // full-size coordinate space regardless of how small the frame is
      // rendered on screen — a finger movement always feels 1:1 on screen.
      translateX.value = savedTranslateX.value + event.translationX / displayScale
      translateY.value = savedTranslateY.value + event.translationY / displayScale
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value
      savedTranslateY.value = translateY.value
      runOnJS(emitChange)({
        scale: scale.value,
        offsetX: translateX.value,
        offsetY: translateY.value,
      })
    })

  const composed = Gesture.Simultaneous(pinch, pan)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value * displayScale },
      { translateY: translateY.value * displayScale },
      { scale: scale.value },
    ],
  }))

  const zoomBy = (delta: number) => {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, adjustData.scale + delta))
    syncFromProps({ ...adjustData, scale: next })
    onChange({ ...adjustData, scale: next })
  }

  const atMaxZoom = adjustData.scale >= MAX_SCALE - 0.001
  const atMinZoom = adjustData.scale <= MIN_SCALE + 0.001

  return (
    <View style={styles.container}>
      <View style={styles.frameWrap}>
        <View style={styles.shadowWrap}>
          <View
            ref={frameRef}
            collapsable={false}
            style={[
              styles.frameExport,
              { width: layout.frameWidth, height: layout.frameHeight },
            ]}
          >
            <View
              style={[
                styles.frameInner,
                {
                  padding: layout.borderWidth,
                  backgroundColor: usesPreviewOverlay ? 'transparent' : PREMIUM_FRAME_COLOR,
                },
              ]}
            >
              <View style={[styles.mat, { padding: layout.matInset }]}>
                <GestureDetector gesture={composed}>
                  <View
                    style={[styles.viewport, { width: layout.viewportWidth, height: layout.viewportHeight }]}
                  >
                    <Animated.Image
                      source={{ uri: imageUri }}
                      style={[
                        {
                          width: layout.viewportWidth,
                          height: layout.viewportHeight,
                        },
                        animatedStyle,
                      ]}
                      resizeMode="contain"
                    />
                  </View>
                </GestureDetector>
              </View>
            </View>
            {usesPreviewOverlay ? (
              <Image
                source={{ uri: previewImageUrl! }}
                style={styles.frameOverlay}
                resizeMode="stretch"
                pointerEvents="none"
              />
            ) : null}
          </View>
        </View>
      </View>

      {/* Zoom controls sit below the frame so they never need extra
          horizontal room next to it (which used to push off-screen). */}
      <View style={styles.zoomControls}>
        <TouchableOpacity
          style={[styles.zoomBtn, atMinZoom && styles.zoomBtnDisabled]}
          onPress={() => zoomBy(-ZOOM_STEP)}
          disabled={atMinZoom}
          accessibilityLabel={BUILDER_COPY.adjust.zoomOut}
        >
          <Minus size={18} color={colors.text} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.zoomLabel}>{Math.round(adjustData.scale * 100)}%</Text>
        <TouchableOpacity
          style={[styles.zoomBtn, atMaxZoom && styles.zoomBtnDisabled]}
          onPress={() => zoomBy(ZOOM_STEP)}
          disabled={atMaxZoom}
          accessibilityLabel={BUILDER_COPY.adjust.zoomIn}
        >
          <Plus size={18} color={colors.text} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>{BUILDER_COPY.adjust.hint}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 10, alignItems: 'center' },
  frameWrap: { position: 'relative', alignItems: 'center' },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  zoomLabel: {
    minWidth: 40,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: colors.textLight,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnDisabled: { opacity: 0.4 },
  shadowWrap: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 12,
  },
  frameExport: {
    position: 'relative',
    overflow: 'hidden',
  },
  frameInner: {
    ...StyleSheet.absoluteFillObject,
  },
  frameOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  mat: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewport: {
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  hint: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
})
