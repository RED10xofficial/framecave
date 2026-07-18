import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { generatePageMetadata } from '@/lib/seo'
import { BLOG_POSTS } from '@/lib/blogPosts'

interface BlogPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = BLOG_POSTS[slug]
  if (!post) return {}

  return generatePageMetadata({
    title: post.title,
    description: post.content.slice(0, 160),
    path: `/blog/${slug}`,
  })
}

export default async function BlogPostPage({ params }: BlogPageProps) {
  const { slug } = await params
  const post = BLOG_POSTS[slug]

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
