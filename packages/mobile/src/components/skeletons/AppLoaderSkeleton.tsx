import { View, StyleSheet, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Skeleton } from '../Skeleton'
import { colors, spacing } from '../../constants/theme'

/**
 * Full-screen skeleton shown during auth session restore.
 * Mirrors the actual HomeScreen layout:
 *   AppHeader → Step header → Content card → Bottom dock
 */
export function AppLoaderSkeleton() {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const cardSize = Math.min(width - 48, 300)

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── AppHeader ── */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerInner}>
          {/* Logo */}
          <Skeleton style={styles.logo} borderRadius={6} />
          {/* Avatar */}
          <Skeleton style={styles.avatar} borderRadius={18} />
        </View>
      </View>

      {/* ── Step header (Step badge + title + subtitle + stepper) ── */}
      <View style={styles.stepHeader}>
        <Skeleton style={styles.badge} borderRadius={4} />
        <Skeleton style={styles.stepTitle} borderRadius={6} />
        <Skeleton style={styles.stepSubtitle} borderRadius={6} />
        {/* Stepper dots */}
        <View style={styles.stepperRow}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={styles.stepperItem}>
              <Skeleton style={styles.stepperDot} borderRadius={14} />
              {i < 3 && <Skeleton style={styles.stepperLine} borderRadius={2} />}
            </View>
          ))}
        </View>
      </View>

      {/* ── Content card ── */}
      <View style={styles.contentCard}>
        {/* Upload area placeholder */}
        <View style={styles.uploadArea}>
          <Skeleton style={[styles.uploadIcon, { width: cardSize * 0.3, height: cardSize * 0.3 }]} borderRadius={50} />
          <Skeleton style={styles.uploadTitle} borderRadius={6} />
          <Skeleton style={styles.uploadSub} borderRadius={6} />
          <Skeleton style={styles.uploadBtn} borderRadius={14} />
        </View>
      </View>

      {/* ── Bottom dock spacer ── */}
      <View style={{ height: spacing.dockClearance + insets.bottom }} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  /* Header */
  header: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerInner: {
    height: spacing.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  logo: {
    width: 88,
    height: 22,
  },
  avatar: {
    width: 36,
    height: 36,
  },
  /* Step header */
  stepHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  badge: {
    height: 11,
    width: 80,
    borderRadius: 4,
  },
  stepTitle: {
    height: 24,
    width: '55%',
  },
  stepSubtitle: {
    height: 14,
    width: '75%',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  stepperItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stepperDot: {
    width: 28,
    height: 28,
  },
  stepperLine: {
    flex: 1,
    height: 3,
    marginHorizontal: 4,
  },
  /* Content card */
  contentCard: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    backgroundColor: 'rgba(255,255,255,0.85)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadArea: {
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 32,
  },
  uploadIcon: {
    marginBottom: 4,
  },
  uploadTitle: {
    height: 18,
    width: 180,
  },
  uploadSub: {
    height: 13,
    width: 220,
  },
  uploadBtn: {
    height: 48,
    width: 180,
    marginTop: 8,
  },
})
