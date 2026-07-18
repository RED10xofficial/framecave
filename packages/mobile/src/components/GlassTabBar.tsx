import React, { useEffect, useRef, useCallback } from 'react'
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native'
import { BlurView } from 'expo-blur'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { Home, ClipboardList, Settings, type LucideIcon } from 'lucide-react-native'
import { colors } from '../constants/theme'

const ITEM_WIDTH = 75
const ITEM_HEIGHT = 45
const DOCK_PADDING = 3
const BOTTOM_GAP = -8
const PRESS_SCALE = 0.96

const TAB_ICONS: Record<string, LucideIcon> = {
  Home,
  Orders: ClipboardList,
  Settings,
}

export const DOCK_HEIGHT = DOCK_PADDING * 2 + ITEM_HEIGHT

export function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()
  const slideAnim = useRef(new Animated.Value(state.index * ITEM_WIDTH)).current
  const dockScale = useRef(new Animated.Value(1)).current

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: state.index * ITEM_WIDTH,
      useNativeDriver: true,
      damping: 22,
      stiffness: 220,
      mass: 0.8,
    }).start()
  }, [state.index, slideAnim])

  const pulseDock = useCallback(() => {
    dockScale.stopAnimation()
    dockScale.setValue(1)
    Animated.sequence([
      Animated.timing(dockScale, {
        toValue: PRESS_SCALE,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(dockScale, {
        toValue: 1,
        useNativeDriver: true,
        damping: 16,
        stiffness: 320,
        mass: 0.7,
      }),
    ]).start()
  }, [dockScale])

  const handlePress = (routeName: string) => {
    pulseDock()
    navigation.navigate(routeName)
  }

  return (
    <View
      style={[styles.wrapper, { paddingBottom: insets.bottom + BOTTOM_GAP }]}
      pointerEvents="box-none"
    >
      <Animated.View style={[styles.dockShadow, { transform: [{ scale: dockScale }] }]}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 50 : 60}
          tint="dark"
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          style={styles.dock}
        >
          <View style={styles.glassTint} pointerEvents="none" />
          <View style={styles.glassSheen} pointerEvents="none" />

          <Animated.View
            style={[
              styles.highlight,
              {
                transform: [{ translateX: slideAnim }],
              },
            ]}
          />

          {state.routes.map((route, index) => {
            const active = state.index === index
            const Icon = TAB_ICONS[route.name] ?? Home

            return (
              <TouchableOpacity
                key={route.key}
                onPress={() => handlePress(route.name)}
                style={styles.tab}
                activeOpacity={1}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Icon
                  size={20}
                  color={active ? colors.dockIconActive : colors.dockIcon}
                  strokeWidth={active ? 2.25 : 1.75}
                />
              </TouchableOpacity>
            )
          })}
        </BlurView>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  dockShadow: {
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 16,
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dockBorder,
    padding: DOCK_PADDING,
    backgroundColor: Platform.OS === 'android' ? colors.dockTint : 'transparent',
  },
  glassTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.dockTint,
  },
  glassSheen: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: colors.dockBorder,
    opacity: 0.55,
  },
  highlight: {
    position: 'absolute',
    top: DOCK_PADDING,
    left: DOCK_PADDING,
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: ITEM_HEIGHT / 2,
    backgroundColor: colors.dockActive,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  tab: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
})
