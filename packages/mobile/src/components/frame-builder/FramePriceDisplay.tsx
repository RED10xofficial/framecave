import { View, Text, StyleSheet } from 'react-native'
import type { CatalogFrame } from '@shared/types/frame'
import { formatCurrency } from '@shared/utils/currency'
import { frameHasOffer } from '@shared/utils/frame'
import { colors } from '../../constants/theme'

interface FramePriceDisplayProps {
  frame: Pick<CatalogFrame, 'price' | 'offer_price'>
  size?: 'sm' | 'md'
}

export function FramePriceDisplay({ frame, size = 'md' }: FramePriceDisplayProps) {
  const hasOffer = frameHasOffer(frame)
  const priceSize = size === 'sm' ? styles.priceSm : styles.priceMd
  const strikeSize = size === 'sm' ? styles.strikeSm : styles.strikeMd

  if (!hasOffer) {
    return <Text style={[styles.price, priceSize]}>{formatCurrency(frame.price)}</Text>
  }

  return (
    <View style={styles.row}>
      <Text style={[styles.strike, strikeSize]}>{formatCurrency(frame.price)}</Text>
      <Text style={[styles.offer, priceSize]}>{formatCurrency(frame.offer_price!)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  price: { fontWeight: '700', color: colors.text },
  priceSm: { fontSize: 12 },
  priceMd: { fontSize: 16 },
  strike: { color: colors.textLight, textDecorationLine: 'line-through' },
  strikeSm: { fontSize: 12 },
  strikeMd: { fontSize: 14 },
  offer: { fontWeight: '700', color: colors.primary },
})
