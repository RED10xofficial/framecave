import { Image, StyleSheet, View, ViewStyle } from 'react-native'

interface LogoProps {
  height?: number
  style?: ViewStyle
}

export function Logo({ height = 48, style }: LogoProps) {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ height, width: height * 4.2 }}
        resizeMode="contain"
        accessibilityLabel="FrameCave logo"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
})
