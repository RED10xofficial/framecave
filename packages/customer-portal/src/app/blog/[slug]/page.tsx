import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { generatePageMetadata } from '@/lib/seo'

const BLOG_POSTS: Record<string, { title: string; content: string; date: string }> = {
  'choosing-the-right-frame': {
    title: 'Choosing the Right Frame for Your Photo',
    content:
      'Selecting the perfect frame can transform an ordinary photo into a stunning display piece. Consider the photo subject, room decor, and personal style when choosing between wooden, metal, canvas, or custom frames.',
    date: '2024-01-15',
  },
  'canvas-vs-wooden-frames': {
    title: 'Canvas vs Wooden Frames: Which is Right for You?',
    content:
      'Canvas frames offer a modern gallery-style look, while wooden frames bring warmth and traditional elegance. Learn the pros and cons of each to make the best choice for your space.',
    date: '2024-02-20',
  },
}

interface BlogPageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const post = BLOG_POSTS[params.slug]
  if (!post) return {}

  return generatePageMetadata({
    title: post.title,
    description: post.content.slice(0, 160),
    path: `/blog/${params.slug}`,
  })
}

export default function BlogPostPage({ params }: BlogPageProps) {
  const post = BLOG_POSTS[params.slug]

  if (!post) {
    notFound()
  }

  return (
    <article className="container mx-auto px-4 py-12 max-w-3xl">
      <time className="text-sm text-gray-500">{post.date}</time>
      <h1 className="text-4xl font-bold mt-2 mb-6">{post.title}</h1>
      <div className="prose prose-lg text-gray-700">
        <p>{post.content}</p>
      </div>
    </article>
  )
}

export function generateStaticParams() {
  return Object.keys(BLOG_POSTS).map((slug) => ({ slug }))
}
