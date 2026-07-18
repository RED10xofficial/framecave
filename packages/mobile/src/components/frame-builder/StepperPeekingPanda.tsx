import { useEffect, useRef } from 'react'
import { Animated, Easing, Image, StyleSheet } from 'react-native'

const PANDA_SIZE = 25
const PANDA_TOP = -22
const STEP_COL_WIDTH = 72
const CONNECTOR_WIDTH = 32

export const STEPPER_TOP_PADDING = 22

interface StepperPeekingPandaProps {
  currentStep: number
  stepCount: number
  containerWidth: number | null
}

function targetXFor(currentStep: number, stepCount: number, containerWidth: number): number {
  const contentWidth = stepCount * STEP_COL_WIDTH + (stepCount - 1) * CONNECTOR_WIDTH
  const leftOffset = Math.max(0, (containerWidth - contentWidth) / 2)
  return (
    leftOffset +
    (currentStep - 1) * (STEP_COL_WIDTH + CONNECTOR_WIDTH) +
    STEP_COL_WIDTH / 2 -
    PANDA_SIZE / 2
  )
}

export function StepperPeekingPanda({
  currentStep,
  stepCount,
  containerWidth,
}: StepperPeekingPandaProps) {
  const translateX = useRef(new Animated.Value(0)).current
  const hasInitializedRef = useRef(false)

  useEffect(() => {
    if (!containerWidth) return
    const targetX = targetXFor(currentStep, stepCount, containerWidth)

    if (!hasInitializedRef.current) {
      translateX.setValue(targetX)
      hasInitializedRef.current = true
      return
    }

    Animated.timing(translateX, {
      toValue: targetX,
      duration: 480,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [containerWidth, currentStep, stepCount, translateX])

  if (!containerWidth) return null

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrapper,
        {
          transform: [{ translateX }],
        },
      ]}
    >
      <Image
        source={require('../../../assets/peeking-panda.png')}
        style={styles.image}
        resizeMode="contain"
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: PANDA_TOP,
    left: 0,
    width: PANDA_SIZE,
    height: PANDA_SIZE,
    zIndex: 5,
  },
  image: {
    width: PANDA_SIZE,
    height: PANDA_SIZE,
  },
})
