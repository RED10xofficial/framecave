interface LogoProps {
  height?: number
  className?: string
  style?: React.CSSProperties
  alt?: string
}

export function Logo({ height = 40, className = '', style, alt = 'FrameCave' }: LogoProps) {
  return (
    <img
      src="/logo.png"
      alt={alt}
      height={height}
      className={className}
      style={{ height, width: 'auto', objectFit: 'contain', ...style }}
    />
  )
}
