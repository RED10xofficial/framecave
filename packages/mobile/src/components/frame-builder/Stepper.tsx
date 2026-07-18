import { useState } from 'react'
import { View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native'
import { colors } from '../../constants/theme'
import { StepperPeekingPanda, STEPPER_TOP_PADDING } from './StepperPeekingPanda'

interface StepperProps {
  steps: string[]
  currentStep: number
}

export function Stepper({ steps, currentStep }: StepperProps) {
  const [containerWidth, setContainerWidth] = useState<number | null>(null)

  const handleLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <StepperPeekingPanda
        currentStep={currentStep}
        stepCount={steps.length}
        containerWidth={containerWidth}
      />
      {steps.map((label, index) => {
        const stepNumber = index + 1
        const isActive = stepNumber === currentStep
        const isComplete = stepNumber < currentStep

        return (
          <View key={label} style={styles.stepRow}>
            <View style={styles.stepCol}>
              <View
                style={[
                  styles.circle,
                  isActive && styles.circleActive,
                  isComplete && styles.circleComplete,
                ]}
              >
                <Text
                  style={[
                    styles.circleText,
                    (isActive || isComplete) && styles.circleTextActive,
                  ]}
                >
                  {isComplete ? '✓' : stepNumber}
                </Text>
              </View>
              <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={2}>
                {label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View style={[styles.line, isComplete && styles.lineComplete]} />
            )}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: STEPPER_TOP_PADDING,
    paddingBottom: 4,
  },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
  stepCol: { alignItems: 'center', width: 72 },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: { backgroundColor: colors.primary },
  circleComplete: { backgroundColor: colors.brand },
  circleText: { fontSize: 14, fontWeight: '600', color: colors.textLight },
  circleTextActive: { color: '#fff' },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textLight,
    marginTop: 6,
    minHeight: 32,
    textAlign: 'center',
  },
  labelActive: { color: colors.text },
  line: {
    width: 32,
    height: 2,
    backgroundColor: colors.border,
    marginTop: 15,
  },
  lineComplete: { backgroundColor: colors.brand },
})
