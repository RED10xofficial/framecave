import { View, Text, Image, StyleSheet } from 'react-native'
import { FRAME_NAME, FRAME_PRICE } from '@shared/constants/frames'
import {
  FRAME_DISPLAY_WIDTH,
  FRAME_DISPLAY_HEIGHT,
  FRAME_MAT_INSET,
  PREMIUM_FRAME_BORDER,
  PREMIUM_FRAME_COLOR,
  getFrameViewportSize,
} from '@shared/constants/frameLayout'
import { formatCurrency } from '@shared/utils/currency'
import { colors } from '../constants/theme'

interface FramePreviewProps {
  imageUri?: string
  scale?: number
  offsetX?: number
  offsetY?: number
}

export function FramePreview({
  imageUri,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
}: FramePreviewProps) {
  const viewport = getFrameViewportSize(PREMIUM_FRAME_BORDER)

  return (
    <View style={styles.container}>
      <View style={styles.shadowWrap}>
        <View style={styles.frame}>
          <View style={styles.mat}>
            <View style={[styles.viewport, { width: viewport.width, height: viewport.height }]}>
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={[
                    styles.image,
                    {
                      width: viewport.width,
                      height: viewport.height,
                      transform: [{ translateX: offsetX }, { translateY: offsetY }, { scale }],
                    },
                  ]}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.placeholder}>Your photo will appear here</Text>
              )}
            </View>
          </View>
        </View>
      </View>
      <Text style={styles.frameLabel}>{FRAME_NAME} · A4</Text>
      <Text style={styles.price}>{formatCurrency(FRAME_PRICE)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 8 },
  shadowWrap: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  frame: {
    width: FRAME_DISPLAY_WIDTH,
    height: FRAME_DISPLAY_HEIGHT,
    backgroundColor: PREMIUM_FRAME_COLOR,
    padding: PREMIUM_FRAME_BORDER,
  },
  mat: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: FRAME_MAT_INSET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewport: {
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {},
  placeholder: { color: colors.textLight, fontSize: 14, textAlign: 'center' },
  frameLabel: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textMuted,
  },
  price: { marginTop: 4, fontSize: 16, fontWeight: '600', color: colors.text },
})
