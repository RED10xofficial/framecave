import { useState, useEffect } from 'react'
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Pressable,
  useWindowDimensions,
} from 'react-native'
import { BlurView } from 'expo-blur'
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Google from 'expo-auth-session/providers/google'
import * as WebBrowser from 'expo-web-browser'
import { useAuth } from '../context/AuthContext'
import { loaderMessage } from '@shared/constants/loaderCopy'
import { colors } from '../constants/theme'

WebBrowser.maybeCompleteAuthSession()

type AuthMode = 'signin' | 'signup'

export function LoginModal() {
  const { loginModalVisible, closeLoginModal, login, loginWithGoogle, signup } = useAuth()

  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const backdropOpacity = useSharedValue(0)
  const sheetTranslateY = useSharedValue(windowHeight)

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
  const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
  const googleConfigured = !!(webClientId || iosClientId || androidClientId)

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId,
    iosClientId,
    androidClientId,
  })

  useEffect(() => {
    if (!loginModalVisible) {
      backdropOpacity.value = 0
      sheetTranslateY.value = windowHeight
      return
    }

    backdropOpacity.value = 0
    sheetTranslateY.value = windowHeight
    backdropOpacity.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    })
    sheetTranslateY.value = withTiming(0, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
    })
  }, [loginModalVisible, windowHeight, backdropOpacity, sheetTranslateY])

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }))

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }))

  const [mode, setMode] = useState<AuthMode>('signin')
  const [fullname, setFullname] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const reset = () => {
    setMode('signin')
    setFullname('')
    setPhone('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setError(null)
  }

  const finishClose = () => {
    reset()
    closeLoginModal()
  }

  const handleClose = () => {
    backdropOpacity.value = withTiming(0, { duration: 200 })
    sheetTranslateY.value = withTiming(
      windowHeight,
      { duration: 260, easing: Easing.in(Easing.cubic) },
      (finished) => {
        if (finished) runOnJS(finishClose)()
      }
    )
  }

  const run = async (action: () => Promise<unknown>) => {
    setError(null)
    setSubmitting(true)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (response?.type !== 'success') return
    const idToken = response.params.id_token
    if (!idToken) {
      setError('Google sign-in failed — no ID token returned')
      return
    }
    void run(() => loginWithGoogle(idToken))
  }, [response, loginWithGoogle])

  const handleEmailSubmit = () => {
    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
      void run(() =>
        signup({
          fullname: fullname.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        })
      )
      return
    }

    void run(() => login(email, password))
  }

  return (
    <>
      <Modal visible={loginModalVisible} animationType="none" transparent onRequestClose={handleClose}>
        <View style={styles.root}>
          <Animated.View
            style={[StyleSheet.absoluteFillObject, backdropAnimatedStyle]}
            pointerEvents={loginModalVisible ? 'auto' : 'none'}
          >
            <BlurView
              intensity={Platform.OS === 'ios' ? 28 : 40}
              tint="dark"
              experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
              style={StyleSheet.absoluteFillObject}
            >
              <Pressable style={styles.backdropTint} onPress={handleClose} accessibilityLabel="Close login" />
            </BlurView>
          </Animated.View>

          <KeyboardAvoidingView
            style={styles.overlay}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            pointerEvents="box-none"
          >
            <Animated.View
              style={[
                styles.sheet,
                { paddingBottom: Math.max(insets.bottom, 24) },
                sheetAnimatedStyle,
              ]}
            >
              <View style={styles.handle} />
              <Text style={styles.title}>
                {mode === 'signin' ? 'Sign in to continue' : 'Create your account'}
              </Text>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {googleConfigured ? (
                  <TouchableOpacity
                    style={styles.googleBtn}
                    onPress={() => promptAsync()}
                    disabled={submitting || !request}
                  >
                    {submitting ? (
                      <View style={styles.btnLoadingDark}>
                        <ActivityIndicator color={colors.text} size="small" />
                        <Text style={styles.googleBtnText}>{loaderMessage('login')}</Text>
                      </View>
                    ) : (
                      <Text style={styles.googleBtnText}>Continue with Google</Text>
                    )}
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.googleHint}>Google sign-in is not configured yet.</Text>
                )}

                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or use email</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.tabs}>
                  {(['signin', 'signup'] as AuthMode[]).map((key) => (
                    <TouchableOpacity
                      key={key}
                      style={[styles.tab, mode === key && styles.tabActive]}
                      onPress={() => {
                        setMode(key)
                        setError(null)
                      }}
                    >
                      <Text style={[styles.tabText, mode === key && styles.tabTextActive]}>
                        {key === 'signin' ? 'Sign in' : 'Sign up'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {mode === 'signup' && (
                  <>
                    <TextInput
                      style={styles.input}
                      value={fullname}
                      onChangeText={setFullname}
                      placeholder="Full name"
                      placeholderTextColor={colors.textLight}
                      autoCapitalize="words"
                    />
                    <TextInput
                      style={styles.input}
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="Phone number"
                      placeholderTextColor={colors.textLight}
                      keyboardType="phone-pad"
                    />
                  </>
                )}

                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address"
                  placeholderTextColor={colors.textLight}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password"
                  placeholderTextColor={colors.textLight}
                  secureTextEntry
                />

                {mode === 'signup' && (
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm password"
                    placeholderTextColor={colors.textLight}
                    secureTextEntry
                  />
                )}

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={handleEmailSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <View style={styles.btnLoading}>
                      <ActivityIndicator color="#fff" size="small" />
                      <Text style={styles.primaryBtnText}>
                        {loaderMessage(mode === 'signup' ? 'signup' : 'login')}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      {mode === 'signup' ? 'Create account' : 'Sign in with email'}
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdropTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '88%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 16 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabActive: {
    backgroundColor: colors.card,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  tabText: { fontSize: 14, fontWeight: '500', color: colors.textMuted },
  tabTextActive: { color: colors.text },
  error: {
    color: colors.error,
    backgroundColor: colors.errorBg,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: 8,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  googleBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 4,
  },
  googleBtnText: { fontSize: 16, fontWeight: '600', color: colors.text },
  googleHint: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 8,
  },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 8 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontSize: 11, color: colors.textLight, textTransform: 'uppercase' },
  btnLoading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnLoadingDark: { flexDirection: 'row', alignItems: 'center', gap: 8 },
})
