import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { ChevronLeft, Phone, Mail } from 'lucide-react-native'
import { getCompanySettings } from '@shared/api/client'
import type { CompanySettings } from '@shared/types/companySettings'
import { colors, spacing } from '../constants/theme'
import { Skeleton } from '../components/Skeleton'

export function HelpScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation()
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    getCompanySettings()
      .then((result) => {
        if (!cancelled) setSettings(result)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={colors.text} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About FrameCave</Text>
          {loading ? (
            <View style={{ gap: 8 }}>
              <Skeleton style={styles.skeletonLine} />
              <Skeleton style={styles.skeletonLineShort} />
            </View>
          ) : (
            <Text style={styles.aboutText}>
              {settings?.about || 'FrameCave turns your favourite photos into beautifully framed gifts.'}
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Get in touch</Text>

          {loading ? (
            <View style={{ gap: 12 }}>
              <Skeleton style={styles.skeletonRow} />
              <Skeleton style={styles.skeletonRow} />
            </View>
          ) : (
            <>
              {settings?.phone ? (
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={() => Linking.openURL(`tel:${settings.phone}`)}
                >
                  <View style={styles.contactIcon}>
                    <Phone size={18} color={colors.text} strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.contactLabel}>Phone</Text>
                    <Text style={styles.contactValue}>{settings.phone}</Text>
                  </View>
                </TouchableOpacity>
              ) : null}

              {settings?.email ? (
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={() => Linking.openURL(`mailto:${settings.email}`)}
                >
                  <View style={styles.contactIcon}>
                    <Mail size={18} color={colors.text} strokeWidth={2} />
                  </View>
                  <View>
                    <Text style={styles.contactLabel}>Email</Text>
                    <Text style={styles.contactValue}>{settings.email}</Text>
                  </View>
                </TouchableOpacity>
              ) : null}

              {!settings?.phone && !settings?.email ? (
                <Text style={styles.aboutText}>Contact details coming soon.</Text>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: spacing.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  content: { padding: 16, paddingBottom: spacing.dockClearance + 24, gap: 16 },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textLight,
  },
  aboutText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  skeletonLine: { height: 14, borderRadius: 6 },
  skeletonLineShort: { height: 14, width: '60%', borderRadius: 6 },
  skeletonRow: { height: 44, borderRadius: 12 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactLabel: { fontSize: 12, color: colors.textLight },
  contactValue: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 1 },
})
