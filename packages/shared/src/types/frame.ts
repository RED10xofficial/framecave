export type FrameType = 'wooden' | 'metal' | 'canvas' | 'custom'

export interface Frame {
  type: FrameType
  name: string
  description: string
  price: number
}
