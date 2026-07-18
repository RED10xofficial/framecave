import Image from 'next/image'

interface LogoProps {
  height?: number
  className?: string
  priority?: boolean
}

export function Logo({ height = 36, className = '', priority = false }: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="FrameCave"
      width={Math.round(height * 4.2)}
      height={height}
      priority={priority}
      className={className}
      style={{ height, width: 'auto' }}
    />
  )
}
