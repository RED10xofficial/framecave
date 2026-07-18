import { useEffect, useRef } from 'react'
import { Animated, StyleSheet, ViewStyle } from 'react-native'

interface SkeletonProps {
  style?: ViewStyle
  borderRadius?: number
}

/**
 * Gray shimmer skeleton block.
 * Base: #E5E7EB (gray-200). Shimmer: opacity pulse from 60 → 100%.
 */
export function Skeleton({ style, borderRadius = 12 }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(1)).current

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    )
    anim.start()
    return () => anim.stop()
  }, [opacity])

  return (
    <Animated.View
      style={[
        styles.base,
        { borderRadius, opacity },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: '#E5E7EB',
  },
})
