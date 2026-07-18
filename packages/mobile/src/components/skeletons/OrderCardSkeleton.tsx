import { View, StyleSheet, useWindowDimensions } from 'react-native'
import { Skeleton } from '../Skeleton'

const GRID_H_PADDING = 16
const GRID_GAP = 12

function getNumColumns(width: number) {
  if (width >= 900) return 3
  return 2
}

function getCardWidth(screenWidth: number, numColumns: number) {
  const available = screenWidth - GRID_H_PADDING * 2 - GRID_GAP * (numColumns - 1)
  return available / numColumns
}

function OrderCardSkeletonItem({ cardWidth }: { cardWidth?: number }) {
  return (
    <View style={[styles.card, cardWidth ? { width: cardWidth } : styles.cardFull]}>
      {/* Thumbnail */}
      <Skeleton style={styles.thumbnail} borderRadius={0} />
      {/* Content rows */}
      <View style={styles.body}>
        <View style={styles.row}>
          <View style={styles.textGroup}>
            <Skeleton style={styles.titleLine} />
            <Skeleton style={styles.subtitleLine} />
          </View>
          <Skeleton style={styles.badge} borderRadius={20} />
        </View>
        <View style={styles.footer}>
          <Skeleton style={styles.idLine} />
          <Skeleton style={styles.amountLine} />
        </View>
      </View>
    </View>
  )
}

export function OrdersGridSkeleton({ count = 6 }: { count?: number }) {
  const { width } = useWindowDimensions()
  const numColumns = getNumColumns(width)
  const cardWidth = getCardWidth(width, numColumns)

  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <OrderCardSkeletonItem key={i} cardWidth={cardWidth} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
    paddingHorizontal: GRID_H_PADDING,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardFull: {
    width: '100%',
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  body: {
    padding: 12,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  textGroup: {
    flex: 1,
    gap: 6,
  },
  titleLine: {
    height: 14,
    width: '70%',
  },
  subtitleLine: {
    height: 11,
    width: '50%',
  },
  badge: {
    height: 22,
    width: 72,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  idLine: {
    height: 11,
    width: 64,
  },
  amountLine: {
    height: 16,
    width: 56,
  },
})
