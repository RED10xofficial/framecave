import { View, StyleSheet, useWindowDimensions } from 'react-native'
import { Skeleton } from '../Skeleton'
import { spacing } from '../../constants/theme'

/**
 * Full-screen skeleton shown while HomeScreen fetches the frames catalog.
 * Mimics the upload step layout: header bar + upload card + CTA button.
 */
export function BuilderSkeleton() {
  const { width } = useWindowDimensions()
  const cardSize = Math.min(width - 48, 340)

  return (
    <View style={styles.root}>
      {/* Step indicator row */}
      <View style={styles.stepRow}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={i} style={styles.stepItem}>
            <Skeleton style={styles.stepDot} borderRadius={20} />
            {i < 3 && <Skeleton style={styles.stepLine} borderRadius={4} />}
          </View>
        ))}
      </View>

      {/* Upload / frame preview card */}
      <View style={styles.cardWrapper}>
        <View style={[styles.card, { width: cardSize }]}>
          <Skeleton style={[styles.frameArea, { height: cardSize * 1.2 }]} borderRadius={16} />
          <View style={styles.cardFooter}>
            <Skeleton style={styles.footerLine1} />
            <Skeleton style={styles.footerLine2} />
          </View>
        </View>
      </View>

      {/* CTA button */}
      <Skeleton style={styles.cta} borderRadius={22} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: spacing.headerHeight + 16,
    paddingBottom: spacing.dockClearance + 16,
    alignItems: 'center',
    gap: 28,
    backgroundColor: 'transparent',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 0,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 28,
    height: 28,
  },
  stepLine: {
    flex: 1,
    height: 3,
    marginHorizontal: 4,
  },
  cardWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    padding: 12,
    gap: 12,
  },
  frameArea: {
    width: '100%',
  },
  cardFooter: {
    gap: 8,
    paddingHorizontal: 4,
  },
  footerLine1: {
    height: 13,
    width: '60%',
    alignSelf: 'center',
  },
  footerLine2: {
    height: 11,
    width: '40%',
    alignSelf: 'center',
  },
  cta: {
    height: 52,
    width: 200,
  },
})
