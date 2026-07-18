import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  ACCESS_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '@shared/types/auth'

export async function getStoredAccessToken(): Promise<string | null> {
  return AsyncStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
}

export async function getStoredRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
}

export async function setStoredTokens(accessToken: string, refreshToken: string): Promise<void> {
  await AsyncStorage.multiSet([
    [ACCESS_TOKEN_STORAGE_KEY, accessToken],
    [REFRESH_TOKEN_STORAGE_KEY, refreshToken],
  ])
}

export async function clearStoredTokens(): Promise<void> {
  await AsyncStorage.multiRemove([
    ACCESS_TOKEN_STORAGE_KEY,
    REFRESH_TOKEN_STORAGE_KEY,
    USER_STORAGE_KEY,
  ])
}

export async function getStoredUser(): Promise<string | null> {
  return AsyncStorage.getItem(USER_STORAGE_KEY)
}

export async function setStoredUser(userJson: string): Promise<void> {
  await AsyncStorage.setItem(USER_STORAGE_KEY, userJson)
}
