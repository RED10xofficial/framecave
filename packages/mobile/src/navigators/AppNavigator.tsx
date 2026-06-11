import { useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { LoginScreen } from '../screens/LoginScreen'
import { UploadScreen } from '../screens/UploadScreen'
import { OrdersScreen } from '../screens/OrdersScreen'

export type RootStackParamList = {
  Login: undefined
  Upload: undefined
  Orders: undefined
}

const Stack = createStackNavigator<RootStackParamList>()

export function AppNavigator() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#6366f1' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        {!isLoggedIn ? (
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {() => <LoginScreen onLogin={() => setIsLoggedIn(true)} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Upload" component={UploadScreen} options={{ title: 'Upload' }} />
            <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'My Orders' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
