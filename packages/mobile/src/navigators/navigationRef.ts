import { createNavigationContainerRef } from '@react-navigation/native'
import type { NavigatorScreenParams } from '@react-navigation/native'
import type { MainTabParamList } from './MainTabNavigator'

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList> | undefined
  Help: undefined
}

export const navigationRef = createNavigationContainerRef<RootStackParamList>()

export function navigateToSettings() {
  if (navigationRef.isReady()) {
    navigationRef.navigate('Main', { screen: 'Settings' })
  }
}

export function navigateToHelp() {
  if (navigationRef.isReady()) {
    navigationRef.navigate('Help')
  }
}
