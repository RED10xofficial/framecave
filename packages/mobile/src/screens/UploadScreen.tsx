import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native'
import { FrameType } from '@shared'
import { FRAME_TYPES, FRAME_PRICING } from '@shared/constants/frames'
import { FramePreview } from '../components/FramePreview.native'

export function UploadScreen() {
  const [frameType, setFrameType] = useState<FrameType>('wooden')
  const [loading, setLoading] = useState(false)

  const handleUpload = () => {
    setLoading(true)
    // Image picker integration — future scope
    setTimeout(() => setLoading(false), 1000)
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Upload Your Photo</Text>

      <FramePreview frameType={frameType} />

      <View style={styles.frameSelector}>
        {FRAME_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.frameOption, frameType === type && styles.frameOptionActive]}
            onPress={() => setFrameType(type)}
          >
            <Text
              style={[styles.frameOptionText, frameType === type && styles.frameOptionTextActive]}
            >
              {type} — ₹{FRAME_PRICING[type]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.uploadButton} onPress={handleUpload} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.uploadButtonText}>Select Photo</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 20 },
  frameSelector: { padding: 16, gap: 8 },
  frameOption: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  frameOptionActive: { borderColor: '#6366f1', backgroundColor: '#eef2ff' },
  frameOptionText: { textTransform: 'capitalize' },
  frameOptionTextActive: { color: '#6366f1', fontWeight: '600' },
  uploadButton: {
    margin: 16,
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
})
