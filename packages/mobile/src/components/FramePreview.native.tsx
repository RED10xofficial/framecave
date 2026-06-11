import { View, Text, Image, StyleSheet } from 'react-native'
import { FrameType } from '@shared'
import { FRAME_PRICING } from '@shared/constants/frames'
import { formatCurrency } from '@shared'

interface FramePreviewProps {
  frameType: FrameType
  imageUri?: string
}

export function FramePreview({ frameType, imageUri }: FramePreviewProps) {
  const frameStyles: Record<FrameType, object> = {
    wooden: { borderWidth: 8, borderColor: '#92400e' },
    metal: { borderWidth: 4, borderColor: '#9ca3af' },
    canvas: { borderWidth: 2, borderColor: '#ffffff' },
    custom: { borderWidth: 8, borderColor: '#6366f1' },
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{frameType.charAt(0).toUpperCase() + frameType.slice(1)} Frame</Text>
      <View style={[styles.preview, frameStyles[frameType]]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <Text style={styles.placeholder}>Upload a photo</Text>
        )}
      </View>
      <Text style={styles.price}>{formatCurrency(FRAME_PRICING[frameType])}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16, alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 12, textTransform: 'capitalize' },
  preview: {
    width: 280,
    height: 280,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  image: { width: '100%', height: '100%' },
  placeholder: { color: '#9ca3af' },
  price: { marginTop: 12, fontSize: 16, fontWeight: '600', color: '#6366f1' },
})
