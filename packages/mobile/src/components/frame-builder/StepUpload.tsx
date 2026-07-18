import { useState } from 'react'
import { View, Text, TouchableOpacity, Image, ImageBackground, StyleSheet, useWindowDimensions, ActivityIndicator } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { Image as ImageIcon } from 'lucide-react-native'
import { colors, spacing } from '../../constants/theme'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { loaderMessage, NEXT_STEP_LOADER_MS } from '@shared/constants/loaderCopy'

interface StepUploadProps {
  imageUri: string | null
  onImageSelect: (uri: string) => void
  onNext: () => void
}

export function StepUpload({ imageUri, onImageSelect, onNext }: StepUploadProps) {
  const { height } = useWindowDimensions()
  const uploadMaxHeight = Math.max(180, height - spacing.headerHeight - spacing.dockClearance - 220)
  const [advancing, setAdvancing] = useState(false)

  const handleNext = async () => {
    if (!imageUri || advancing) return
    setAdvancing(true)
    await new Promise((resolve) => setTimeout(resolve, NEXT_STEP_LOADER_MS))
    onNext()
  }

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    })
    if (!result.canceled && result.assets[0]) {
      onImageSelect(result.assets[0].uri)
    }
  }

  return (
    <View style={styles.container}>
      <View style={[styles.mediaWrap, { maxHeight: uploadMaxHeight }]}>
        {imageUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="cover" />
            <TouchableOpacity style={styles.changeBtn} onPress={pickImage}>
              <Text style={styles.changeBtnText}>{BUILDER_COPY.upload.changePhoto}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.uploadArea} onPress={pickImage} activeOpacity={0.85}>
            <ImageBackground
              source={require('../../../assets/bg-frame.webp')}
              resizeMode="cover"
              style={styles.uploadBg}
              imageStyle={styles.uploadBgImage}
            >
              <View style={styles.uploadOverlay} />
              <View style={styles.uploadContent}>
                <View style={styles.uploadIcon}>
                  <ImageIcon size={28} color={colors.textMuted} strokeWidth={1.75} />
                </View>
                <View style={styles.uploadTextCard}>
                  <Text style={styles.uploadTitle}>{BUILDER_COPY.upload.cta}</Text>
                  <Text style={styles.uploadHint}>{BUILDER_COPY.upload.hint}</Text>
                  <Text style={styles.uploadHint}>{BUILDER_COPY.upload.hint2}</Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={[styles.nextBtn, (!imageUri || advancing) && styles.nextBtnDisabled]}
        onPress={() => void handleNext()}
        disabled={!imageUri || advancing}
      >
        {advancing ? (
          <View style={styles.btnLoading}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.nextBtnText}>{loaderMessage('next')}</Text>
          </View>
        ) : (
          <Text style={styles.nextBtnText}>{BUILDER_COPY.buttons.next}</Text>
        )}
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 8,
    justifyContent: 'space-between',
    gap: 16,
  },
  mediaWrap: {
    flex: 1,
    minHeight: 180,
  },
  uploadArea: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  uploadBg: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
  },
  uploadBgImage: {
    opacity: 0.30,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  uploadContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  uploadIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: { fontSize: 16, fontWeight: '600', color: colors.text, textAlign: 'center' },
  uploadTextCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 4,
    alignItems: 'center',
  },
  uploadHint: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
    textAlign: 'center',
  },
  previewWrap: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  preview: { width: '100%', height: '100%' },
  changeBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  changeBtnText: { fontSize: 13, fontWeight: '600', color: colors.text },
  nextBtn: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    flexShrink: 0,
  },
  nextBtnDisabled: { opacity: 0.4 },
  btnLoading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
})
