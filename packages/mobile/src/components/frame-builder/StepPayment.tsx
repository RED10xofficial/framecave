import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native'
import { MapPin, ShieldCheck } from 'lucide-react-native'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import type { CatalogFrame } from '@shared/types/frame'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { formatCurrency } from '@shared/utils/currency'
import { formatDeliveryAddress } from '@shared/utils/address'
import { getFrameEffectivePrice } from '@shared/utils/frame'
import { FramePriceDisplay } from './FramePriceDisplay'
import { colors } from '../../constants/theme'

interface StepPaymentProps {
  frame: CatalogFrame
  address: DeliveryAddress | null
  onBack: () => void
  onPay: () => void
  paying?: boolean
  payLabel?: string
}

export function StepPayment({ frame, address, onBack, onPay, paying, payLabel }: StepPaymentProps) {
  const amount = getFrameEffectivePrice(frame)

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>{BUILDER_COPY.payment.summary}</Text>

          <View style={styles.itemRow}>
            <Image source={{ uri: frame.image }} style={styles.thumb} />
            <View style={styles.itemText}>
              <Text style={styles.itemName} numberOfLines={1}>
                {frame.name}
              </Text>
              <Text style={styles.itemSub}>Custom framed print · A4</Text>
            </View>
            <FramePriceDisplay frame={frame} size="sm" />
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrency(amount)}</Text>
          </View>
        </View>

        {address ? (
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <MapPin size={13} color={colors.textLight} strokeWidth={2} />
              <Text style={styles.deliverLabel}>{BUILDER_COPY.payment.deliverTo}</Text>
            </View>
            <Text style={styles.addressName}>{address.recipient_name}</Text>
            <Text style={styles.addressText}>{formatDeliveryAddress(address)}</Text>
          </View>
        ) : null}

        <View style={styles.secureNote}>
          <ShieldCheck size={16} color={colors.textLight} strokeWidth={2} style={styles.secureIcon} />
          <Text style={styles.secureNoteText}>{BUILDER_COPY.payment.secureNote}</Text>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} disabled={paying}>
          <Text style={styles.backBtnText}>{BUILDER_COPY.buttons.back}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.completeBtn, (paying || !address) && styles.btnDisabled]}
          onPress={onPay}
          disabled={paying || !address}
        >
          {paying ? (
            <Text style={styles.completeBtnText}>{payLabel ?? BUILDER_COPY.payment.preparingOrder}</Text>
          ) : (
            <Text style={styles.completeBtnText}>{BUILDER_COPY.payment.payWithRazorpay}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  scroll: { flex: 1 },
  scrollContent: { gap: 12, paddingBottom: 4 },
  summary: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  summaryTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  itemText: { flex: 1, minWidth: 0, marginRight: 4 },
  itemName: { fontSize: 14, fontWeight: '600', color: colors.text },
  itemSub: { fontSize: 11, color: colors.textLight, marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: '#FAFAFA',
  },
  totalLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  totalValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  addressCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 16,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  deliverLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  addressName: { fontSize: 14, fontWeight: '600', color: colors.text },
  addressText: { fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 4,
  },
  secureIcon: { marginTop: 1 },
  secureNoteText: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  actions: { flexDirection: 'row', gap: 12, flexShrink: 0, paddingTop: 12, paddingBottom: 8 },
  backBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  backBtnText: { fontSize: 16, fontWeight: '600', color: colors.text },
  completeBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  completeBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnDisabled: { opacity: 0.5 },
})
