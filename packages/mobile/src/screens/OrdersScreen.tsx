import { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native'
import { Order } from '@shared'
import { formatCurrency, formatDateTime } from '@shared'
import { getOrders } from '../services/api'

export function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Mock user ID — replace with auth in production
    getOrders('user-id')
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Orders</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.frameType}>{item.frame_type} Frame</Text>
            <Text style={styles.date}>{formatDateTime(new Date(item.created_at))}</Text>
            <View style={styles.orderFooter}>
              <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
              <Text style={styles.status}>{item.status}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet</Text>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', padding: 16 },
  orderCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  frameType: { fontSize: 16, fontWeight: '600', textTransform: 'capitalize' },
  date: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  amount: { fontWeight: '600', color: '#6366f1' },
  status: { textTransform: 'capitalize', color: '#6b7280' },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 32 },
})
