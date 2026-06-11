import Link from 'next/link'

export function Navbar() {
  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          FrameCave
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/frames" className="text-gray-600 hover:text-indigo-600">
            Frames
          </Link>
          <Link href="/upload" className="text-gray-600 hover:text-indigo-600">
            Upload
          </Link>
          <Link href="/orders" className="text-gray-600 hover:text-indigo-600">
            Orders
          </Link>
          <Link href="/login" className="btn-primary text-sm py-2 px-4">
            Sign In
          </Link>
        </div>
      </div>
    </nav>
  )
}
