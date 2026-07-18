export const BUILDER_STEP_IMAGES = [
  '/step1.png',
  '/step2.png',
  '/step3.png',
  '/step4.png',
] as const

export function builderStepImage(step: number): string {
  const index = Math.min(Math.max(step, 1), BUILDER_STEP_IMAGES.length) - 1
  return BUILDER_STEP_IMAGES[index]
}
