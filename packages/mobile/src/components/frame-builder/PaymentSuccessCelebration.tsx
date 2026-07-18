import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { colors } from '../../constants/theme'

interface PaymentSuccessCelebrationProps {
  frameImageUrl: string
  onCreateAnother: () => void
  onViewOrders: () => void
}

export function PaymentSuccessCelebration({
  frameImageUrl,
  onCreateAnother,
  onViewOrders,
}: PaymentSuccessCelebrationProps) {
  return (
    <View style={styles.container}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: frameImageUrl }} style={styles.image} resizeMode="contain" />
      </View>

      <Text style={styles.title}>{BUILDER_COPY.success.title}</Text>
      <Text style={styles.body}>{BUILDER_COPY.success.body}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryBtn} onPress={onCreateAnother}>
          <Text style={styles.primaryBtnText}>{BUILDER_COPY.success.again}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onViewOrders}>
          <Text style={styles.secondaryBtnText}>{BUILDER_COPY.success.viewOrders}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  imageWrap: {
    maxWidth: 320,
    width: '100%',
    borderRadius: 4,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 12,
  },
  image: {
    width: '100%',
    height: 320,
    backgroundColor: '#fff',
  },
  title: {
    marginTop: 28,
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  body: {
    marginTop: 8,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  actions: {
    marginTop: 28,
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  secondaryBtnText: { color: colors.text, fontSize: 15, fontWeight: '600' },
})
