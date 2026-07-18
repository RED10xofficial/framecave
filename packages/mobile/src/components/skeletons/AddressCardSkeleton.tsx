import { View, StyleSheet, ScrollView } from 'react-native'
import { Skeleton } from '../Skeleton'

function AddressCardItem() {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Skeleton style={styles.labelChip} borderRadius={6} />
        <Skeleton style={styles.radio} borderRadius={12} />
      </View>
      <View style={styles.lines}>
        <Skeleton style={styles.line} />
        <Skeleton style={[styles.line, { width: '80%' }]} />
        <Skeleton style={[styles.line, { width: '65%' }]} />
        <Skeleton style={[styles.line, { width: '55%' }]} />
      </View>
    </View>
  )
}

export function AddressListSkeleton() {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
      scrollEnabled={false}
    >
      <AddressCardItem />
      <AddressCardItem />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  card: {
    width: 220,
    height: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelChip: {
    width: 52,
    height: 20,
  },
  radio: {
    width: 20,
    height: 20,
  },
  lines: {
    flex: 1,
    gap: 8,
  },
  line: {
    height: 11,
    width: '90%',
  },
})
