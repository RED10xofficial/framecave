import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LogIn, LogOut, User } from 'lucide-react-native'
import { Logo } from './Logo'
import { colors, spacing } from '../constants/theme'
import { Skeleton } from './Skeleton'

interface AppHeaderProps {
  userName?: string
  onSignInPress?: () => void
  onProfilePress?: () => void
  onSignOutPress?: () => void
  loading?: boolean
  isSignedIn?: boolean
}

function profileInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?'
}

export function AppHeader({
  userName,
  onSignInPress,
  onProfilePress,
  onSignOutPress,
  loading,
  isSignedIn,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets()
  const [menuVisible, setMenuVisible] = useState(false)

  const closeMenu = () => setMenuVisible(false)

  const handleProfile = () => {
    closeMenu()
    onProfilePress?.()
  }

  const handleLogout = () => {
    closeMenu()
    onSignOutPress?.()
  }

  return (
    <>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.inner}>
          <Logo height={26} />
          {loading ? (
            <Skeleton style={styles.skeletonAvatar} borderRadius={18} />
          ) : isSignedIn && userName ? (
            <TouchableOpacity
              onPress={() => setMenuVisible(true)}
              style={styles.avatarBtn}
              accessibilityLabel="Open profile menu"
            >
              <Text style={styles.avatarText}>{profileInitial(userName)}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onSignInPress}
              style={styles.iconBtnFilled}
              accessibilityLabel="Sign in"
            >
              <LogIn size={18} color="#fff" strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={closeMenu}>
        <Pressable style={styles.backdrop} onPress={closeMenu}>
          <Pressable
            style={[styles.menu, { top: insets.top + spacing.headerHeight + 8 }]}
            onPress={() => {}}
          >
            <TouchableOpacity style={styles.menuItem} onPress={handleProfile}>
              <User size={18} color={colors.text} strokeWidth={2} />
              <Text style={styles.menuItemText}>Profile</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <LogOut size={18} color={colors.error} strokeWidth={2} />
              <Text style={[styles.menuItemText, styles.menuItemDanger]}>Logout</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  inner: {
    height: spacing.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  skeletonAvatar: {
    width: 36,
    height: 36,
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  iconBtnFilled: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  menu: {
    position: 'absolute',
    right: 16,
    minWidth: 168,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  menuItemDanger: {
    color: colors.error,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
})
