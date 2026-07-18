import { View, StyleSheet } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { MainTabNavigator } from './MainTabNavigator'
import { navigationRef, navigateToSettings, type RootStackParamList } from './navigationRef'
import { AppHeader } from '../components/AppHeader'
import { LoginModal } from '../components/LoginModal'
import { HelpScreen } from '../screens/HelpScreen'
import { useAuth } from '../context/AuthContext'
import { colors } from '../constants/theme'
import { AppLoaderSkeleton } from '../components/skeletons/AppLoaderSkeleton'

const RootStack = createStackNavigator<RootStackParamList>()

function MainScreen() {
  const { user, loading, openLoginModal, logout } = useAuth()

  return (
    <View style={styles.root}>
      <AppHeader
        loading={loading}
        isSignedIn={!!user}
        userName={user?.fullname}
        onSignInPress={() => openLoginModal()}
        onProfilePress={navigateToSettings}
        onSignOutPress={logout}
      />
      <MainTabNavigator />
      <LoginModal />
    </View>
  )
}

export function AppNavigator() {
  const { loading } = useAuth()

  if (loading) {
    return <AppLoaderSkeleton />
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Main" component={MainScreen} />
        <RootStack.Screen name="Help" component={HelpScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
})
