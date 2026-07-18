export interface BlogPost {
  title: string
  content: string
  date: string
}

/** Static blog content. Slug is the route segment under /blog/[slug]. */
export const BLOG_POSTS: Record<string, BlogPost> = {
  'choosing-the-right-frame': {
    title: 'Choosing the Right Frame for Your Photo',
    content:
      'Our Premium Frame is A4 portrait with a white mat — upload your photo, adjust the crop, and we print, frame, and deliver. Consider room decor and photo subject when positioning your finished piece.',
    date: '2024-01-15',
  },
  'canvas-vs-wooden-frames': {
    title: 'Why We Offer One Premium Frame',
    content:
      'FrameCave focuses on a single Premium Frame — A4 portrait with white mat — so every order gets the same gallery-quality finish. Upload your photo and we handle print, framing, and delivery.',
    date: '2024-02-20',
  },
}
