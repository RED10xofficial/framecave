interface SkProps {
  className?: string
}

/** Single shimmer block with glassmorphism base */
export function Sk({ className = '' }: SkProps) {
  return <div className={`sk rounded-xl ${className}`} />
}
