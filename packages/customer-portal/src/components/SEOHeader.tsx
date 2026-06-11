interface SEOHeaderProps {
  title: string
  subtitle?: string
}

export function SEOHeader({ title, subtitle }: SEOHeaderProps) {
  return (
    <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-16">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-bold">{title}</h1>
        {subtitle && <p className="mt-4 text-lg text-indigo-100 max-w-2xl mx-auto">{subtitle}</p>}
      </div>
    </header>
  )
}
