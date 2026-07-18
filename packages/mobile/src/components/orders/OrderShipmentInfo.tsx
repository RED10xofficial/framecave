import { useState } from 'react'
import { View, Text, StyleSheet, Platform, TouchableOpacity, Linking } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import type { Order } from '@shared/types/order'
import { buildDeliveryTrackingUrl } from '@shared/utils/delivery'
import { colors, spacing } from '../../constants/theme'

interface OrderShipmentInfoProps {
  order: Pick<
    Order,
    'delivery_partner_name' | 'delivery_partner_tracking_url' | 'shipment_number'
  >
  compact?: boolean
}

export function OrderShipmentInfo({ order, compact }: OrderShipmentInfoProps) {
  const [copied, setCopied] = useState(false)

  const hasPartner = Boolean(order.delivery_partner_name)
  const hasTracking = Boolean(order.shipment_number)
  const trackingUrl = buildDeliveryTrackingUrl(
    order.delivery_partner_tracking_url,
    order.shipment_number
  )

  if (!hasPartner && !hasTracking) return null

  const handleCopyTracking = async () => {
    if (!order.shipment_number) return
    await Clipboard.setStringAsync(order.shipment_number)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleOpenTracking = () => {
    if (!trackingUrl) return
    void Linking.openURL(trackingUrl)
  }

  return (
    <View style={[styles.box, compact && styles.boxCompact]}>
      <Text style={[styles.label, compact && styles.labelCompact]}>Shipment</Text>
      {hasPartner ? (
        <Text style={[styles.line, compact && styles.lineCompact]} numberOfLines={1}>
          <Text style={styles.muted}>Partner: </Text>
          {order.delivery_partner_name}
        </Text>
      ) : null}
      {hasTracking ? (
        <Text style={[styles.tracking, compact && styles.trackingCompact]} numberOfLines={1}>
          <Text style={styles.muted}>Tracking: </Text>
          {order.shipment_number}
        </Text>
      ) : null}
      {hasTracking ? (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCopyTracking}>
            <Text style={styles.actionText}>{copied ? 'Copied' : 'Copy tracking ID'}</Text>
          </TouchableOpacity>
          {trackingUrl ? (
            <TouchableOpacity style={styles.actionBtn} onPress={handleOpenTracking}>
              <Text style={styles.actionText}>Track shipment</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: '#DDD6FE',
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  boxCompact: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: '#6D28D9',
  },
  labelCompact: {
    fontSize: 10,
  },
  line: {
    fontSize: 13,
    color: colors.text,
  },
  lineCompact: {
    fontSize: 12,
  },
  tracking: {
    fontSize: 13,
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
  },
  trackingCompact: {
    fontSize: 12,
  },
  muted: {
    color: colors.textMuted,
    fontFamily: undefined,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    borderWidth: 1,
    borderColor: '#DDD6FE',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5B21B6',
  },
})
