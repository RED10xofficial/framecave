import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { ChevronRight, HelpCircle } from 'lucide-react-native'
import { useAuth } from '../context/AuthContext'
import { navigateToHelp } from '../navigators/navigationRef'
import { colors, spacing } from '../constants/theme'

export function SettingsScreen() {
  const { user, openLoginModal, logout } = useAuth()

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        {user ? (
          <>
            <View style={styles.profile}>
              <Text style={styles.name}>{user.fullname}</Text>
              <Text style={styles.detail}>{user.email}</Text>
              <Text style={styles.detail}>{user.phone}</Text>
            </View>
            <TouchableOpacity style={styles.dangerBtn} onPress={logout}>
              <Text style={styles.dangerBtnText}>Sign out</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.signInRow} onPress={() => openLoginModal()}>
            <Text style={styles.signInRowText}>Sign in to your account</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.helpRow} onPress={navigateToHelp}>
          <View style={styles.helpRowLeft}>
            <HelpCircle size={18} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.helpRowText}>Help & Support</Text>
          </View>
          <ChevronRight size={18} color={colors.textLight} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: spacing.dockClearance + 24 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 16 },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  profile: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  detail: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  dangerBtn: { padding: 16 },
  dangerBtnText: { color: colors.error, fontSize: 16, fontWeight: '500' },
  signInRow: { padding: 16 },
  signInRowText: { fontSize: 16, fontWeight: '500', color: colors.text },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  helpRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  helpRowText: { fontSize: 16, fontWeight: '500', color: colors.text },
  version: { fontSize: 12, color: colors.textLight, paddingHorizontal: 16, paddingBottom: 16 },
})
