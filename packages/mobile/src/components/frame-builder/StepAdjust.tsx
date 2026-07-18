import { type RefObject } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  type View as RNView,
} from 'react-native'
import { RectangleHorizontal, RectangleVertical } from 'lucide-react-native'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import type { FrameOrientation } from '@shared/constants/frameLayout'
import type { CatalogFrame } from '@shared/types/frame'
import { ImageAdjuster } from '../ImageAdjuster'
import { FramePicker } from './FramePicker'
import { colors, spacing } from '../../constants/theme'

/** Rough height of the picker + orientation toggle + actions + gaps/hint
 * that share the screen with the frame preview, so the frame can be sized
 * to fit the remaining space instead of overflowing it. */
const NON_FRAME_CHROME_HEIGHT = 300

export interface AdjustData {
  scale: number
  offsetX: number
  offsetY: number
  orientation: FrameOrientation
}

interface StepAdjustProps {
  imageUri: string
  adjustData: AdjustData
  onAdjustChange: (data: AdjustData) => void
  onBack: () => void
  onNext: () => void
  frameRef?: RefObject<RNView | null>
  frames: CatalogFrame[]
  selectedFrame: CatalogFrame
  onFrameSelect: (frame: CatalogFrame) => void
}

export function StepAdjust({
  imageUri,
  adjustData,
  onAdjustChange,
  onBack,
  onNext,
  frameRef,
  frames,
  selectedFrame,
  onFrameSelect,
}: StepAdjustProps) {
  const { width, height } = useWindowDimensions()
  const maxFrameWidth = width - 32
  const maxFrameHeight = Math.max(
    220,
    height - spacing.headerHeight - spacing.dockClearance - NON_FRAME_CHROME_HEIGHT
  )

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <FramePicker frames={frames} selectedFrame={selectedFrame} onSelect={onFrameSelect} />

        <View style={styles.orientationWrap}>
          <Text style={styles.orientationLabel}>{BUILDER_COPY.adjust.orientationLabel}</Text>
          <View style={styles.orientationToggle}>
            <TouchableOpacity
              style={[
                styles.orientationBtn,
                adjustData.orientation === 'portrait' && styles.orientationBtnActive,
              ]}
              onPress={() =>
                onAdjustChange({ orientation: 'portrait', scale: 1, offsetX: 0, offsetY: 0 })
              }
            >
              <RectangleVertical size={16} color={adjustData.orientation === 'portrait' ? colors.text : colors.textMuted} strokeWidth={1.75} />
              <Text
                style={[
                  styles.orientationBtnText,
                  adjustData.orientation === 'portrait' && styles.orientationBtnTextActive,
                ]}
              >
                {BUILDER_COPY.adjust.portrait}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.orientationBtn,
                adjustData.orientation === 'landscape' && styles.orientationBtnActive,
              ]}
              onPress={() =>
                onAdjustChange({ orientation: 'landscape', scale: 1, offsetX: 0, offsetY: 0 })
              }
            >
              <RectangleHorizontal size={16} color={adjustData.orientation === 'landscape' ? colors.text : colors.textMuted} strokeWidth={1.75} />
              <Text
                style={[
                  styles.orientationBtnText,
                  adjustData.orientation === 'landscape' && styles.orientationBtnTextActive,
                ]}
              >
                {BUILDER_COPY.adjust.landscape}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ImageAdjuster
          imageUri={imageUri}
          adjustData={adjustData}
          onChange={onAdjustChange}
          frameRef={frameRef}
          previewImageUrl={selectedFrame.preview_image}
          maxWidth={maxFrameWidth}
          maxHeight={maxFrameHeight}
        />
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>{BUILDER_COPY.buttons.back}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitBtn} onPress={onNext}>
          <Text style={styles.submitBtnText}>{BUILDER_COPY.buttons.toAddress}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  scroll: { flex: 1 },
  scrollContent: { gap: 16, paddingBottom: 8, alignItems: 'center' },
  orientationWrap: { alignItems: 'center', gap: 8 },
  orientationLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  orientationToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    padding: 4,
    gap: 4,
  },
  orientationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  orientationBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  orientationBtnText: { fontSize: 14, fontWeight: '500', color: colors.textMuted },
  orientationBtnTextActive: { color: colors.text },
  actions: { flexDirection: 'row', gap: 12, flexShrink: 0, paddingTop: 12 },
  backBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  backBtnText: { fontSize: 16, fontWeight: '600', color: colors.text },
  submitBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
