import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native'

interface ImageCropperProps {
  imageUri: string
  onCrop: (data: { x: number; y: number; width: number; height: number }) => void
}

/** Basic image cropper placeholder — full crop UI to be implemented */
export function ImageCropper({ imageUri, onCrop }: ImageCropperProps) {
  const [cropped, setCropped] = useState(false)

  const handleCrop = () => {
    onCrop({ x: 0, y: 0, width: 300, height: 300 })
    setCropped(true)
    Alert.alert('Crop Applied', 'Image cropped successfully')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Crop your photo</Text>
      <TouchableOpacity style={styles.button} onPress={handleCrop}>
        <Text style={styles.buttonText}>{cropped ? 'Re-crop' : 'Apply Crop'}</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  label: { fontSize: 16, fontWeight: '500', marginBottom: 12 },
  button: {
    backgroundColor: '#6366f1',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
})
