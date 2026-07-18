import 'react-native-gesture-handler'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { setApiBase } from '@shared/api/config'
import { AppNavigator } from './src/navigators/AppNavigator'
import { AuthProvider } from './src/context/AuthContext'
import { colors } from './src/constants/theme'

const apiUrl = process.env.EXPO_PUBLIC_API_URL
if (apiUrl) {
  setApiBase(apiUrl)
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <AuthProvider>
          <AppNavigator />
          <StatusBar style="dark" />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
