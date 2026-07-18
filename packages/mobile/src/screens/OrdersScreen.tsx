import { useCallback, useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
  Image,
} from 'react-native'
import { useFocusEffect } from '@react-navigation/native'
import { Image as ImageIcon } from 'lucide-react-native'
import { Order, OrderStatus } from '@shared/types/order'
import { formatCurrency } from '@shared/utils/currency'
import { formatFrameLabel } from '@shared/constants/frames'
import { formatDateTime } from '@shared/utils/date'
import { formatOrderStatus } from '@shared/utils/order'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { getOrdersPaginated } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { colors, spacing } from '../constants/theme'
import { OrdersGridSkeleton } from '../components/skeletons/OrderCardSkeleton'
import { OrderShipmentInfo } from '../components/orders/OrderShipmentInfo'

const PAGE_SIZE = 6
const GRID_H_PADDING = 16
const GRID_GAP = 12
const CARD_PADDING = 10
const CARD_INNER_RADIUS = 12

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string }> = {
  pending: { bg: '#FFFBEB', text: '#B45309' },
  confirmed_not_paid: { bg: '#FFF7ED', text: '#C2410C' },
  confirmed: { bg: '#EFF6FF', text: '#1D4ED8' },
  shipped: { bg: '#F5F3FF', text: '#6D28D9' },
  delivered: { bg: '#ECFDF5', text: '#047857' },
  cancelled: { bg: '#F3F4F6', text: '#4B5563' },
}

function getNumColumns(width: number) {
  if (width >= 900) return 3
  return 2
}

function getCardWidth(screenWidth: number, numColumns: number) {
  if (numColumns <= 1) return undefined
  const available = screenWidth - GRID_H_PADDING * 2 - GRID_GAP * (numColumns - 1)
  return available / numColumns
}

function OrderCard({
  item,
  numColumns,
  cardWidth,
}: {
  item: Order
  numColumns: number
  cardWidth?: number
}) {
  const statusStyle = STATUS_COLORS[item.status]
  const isGrid = numColumns > 1

  return (
    <View style={[styles.card, isGrid && cardWidth != null && { width: cardWidth }]}>
      <View style={styles.imageWrap}>
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={styles.previewImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <ImageIcon size={isGrid ? 24 : 32} color={colors.textLight} strokeWidth={1.5} />
          </View>
        )}
      </View>
      <View style={[styles.cardBody, isGrid && styles.cardBodyGrid]}>
        <View style={[styles.cardHeader, isGrid && styles.cardHeaderGrid]}>
          <Text style={[styles.frameType, isGrid && styles.frameTypeGrid]} numberOfLines={1}>
            {formatFrameLabel(item.frame_type, item.frame_name)}
          </Text>
          <View style={[styles.statusBadge, isGrid && styles.statusBadgeGrid, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, isGrid && styles.statusTextGrid, { color: statusStyle.text }]}>
              {formatOrderStatus(item.status)}
            </Text>
          </View>
        </View>
        <Text style={[styles.date, isGrid && styles.dateGrid]} numberOfLines={1}>
          {formatDateTime(new Date(item.created_at))}
        </Text>
        <OrderShipmentInfo order={item} compact={isGrid} />
        <View style={styles.cardFooter}>
          <Text style={[styles.orderId, isGrid && styles.orderIdGrid]} numberOfLines={1}>
            #{item.id.slice(0, 8)}
          </Text>
          <Text style={[styles.amount, isGrid && styles.amountGrid]}>{formatCurrency(item.amount)}</Text>
        </View>
      </View>
    </View>
  )
}

export function OrdersScreen() {
  const { width } = useWindowDimensions()
  const numColumns = getNumColumns(width)
  const cardWidth = getCardWidth(width, numColumns)
  const { user, openLoginModal } = useAuth()

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const fetchingRef = useRef(false)

  const fetchPage = useCallback(
    async (p: number, append: boolean) => {
      if (!user || fetchingRef.current) return
      fetchingRef.current = true
      if (append) setLoadingMore(true)
      else setLoading(true)

      try {
        const result = await getOrdersPaginated(user.id, p, PAGE_SIZE)
        setOrders((prev) => (append ? [...prev, ...result.data] : result.data))
        setHasMore(p < result.pagination.totalPages)
        setPage(p)
        setError(null)
      } catch (err) {
        console.error(err)
        if (!append) {
          setError(err instanceof Error ? err.message : 'Failed to load orders')
          setOrders([])
        }
      } finally {
        fetchingRef.current = false
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [user]
  )

  useEffect(() => {
    if (!user) {
      setOrders([])
      setPage(1)
      setHasMore(true)
      setError(null)
    }
  }, [user?.id])

  useFocusEffect(
    useCallback(() => {
      if (!user) return
      void fetchPage(1, false)
    }, [user?.id, fetchPage])
  )

  const handleEndReached = () => {
    if (hasMore && !fetchingRef.current) {
      fetchPage(page + 1, true)
    }
  }

  if (!user) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Your orders</Text>
        <Text style={styles.emptyText}>Sign in to view and track your frame orders</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => openLoginModal()}>
          <Text style={styles.primaryBtnText}>Sign in</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your orders</Text>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && orders.length === 0 ? (
        <OrdersGridSkeleton count={6} />
      ) : (
        <FlatList
          style={styles.listContainer}
          key={`orders-${numColumns}`}
          data={orders}
          numColumns={numColumns}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
          renderItem={({ item }) => (
            <OrderCard item={item} numColumns={numColumns} cardWidth={cardWidth} />
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{BUILDER_COPY.orders.empty}</Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <OrdersGridSkeleton count={2} />
            ) : !hasMore && orders.length > 0 ? (
              <Text style={styles.endText}>All orders loaded</Text>
            ) : null
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 8 },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: colors.background,
    paddingBottom: spacing.dockClearance + 24,
  },
  emptyTitle: { fontSize: 24, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 24,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  listContainer: { flex: 1 },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  list: { paddingHorizontal: GRID_H_PADDING, paddingBottom: spacing.dockClearance + 24, flexGrow: 1 },
  columnWrapper: { gap: GRID_GAP, justifyContent: 'flex-start' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: CARD_PADDING,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  cardBodyGrid: { paddingTop: 8, gap: 6 },
  cardHeaderGrid: { flexDirection: 'column', alignItems: 'flex-start', gap: 6 },
  frameTypeGrid: { fontSize: 13 },
  statusBadgeGrid: { paddingHorizontal: 8, paddingVertical: 3 },
  statusTextGrid: { fontSize: 10 },
  dateGrid: { fontSize: 10 },
  orderIdGrid: { fontSize: 10 },
  amountGrid: { fontSize: 15 },
  imageWrap: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: CARD_INNER_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  cardBody: { paddingTop: 10, gap: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  frameType: { fontSize: 16, fontWeight: '600', color: colors.text, flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  date: { fontSize: 12, color: colors.textLight },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  orderId: { fontSize: 11, color: colors.textLight, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  amount: { fontSize: 18, fontWeight: '700', color: colors.text },
  endText: { textAlign: 'center', fontSize: 12, color: colors.textLight, marginVertical: 16 },
})
