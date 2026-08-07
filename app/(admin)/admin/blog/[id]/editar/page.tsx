import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import PostEditor from '@/components/admin/blog/post-editor'

export const metadata = { title: 'Editar Post | Blog Admin' }

export default async function EditarBlogPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }  = await params
  const post    = await db.blogPost.findUnique({
    where: { id },
    include: {
      tags:     { include: { tag: true } },
      products: { include: { product: true } },
    },
  })

  if (!post) notFound()

  const initialData = {
    title:      post.title,
    content:    post.content,
    excerpt:    post.excerpt     || '',
    coverImage: post.coverImage  || '',
    status:     post.status,
    categoryId: post.categoryId  || '',
    metaTitle:  post.metaTitle   || '',
    metaDesc:   post.metaDesc    || '',
    tagIds:     post.tags.map(t => t.tagId),
    productIds: post.products.map(p => p.productId),
  }

  return (
    <div>
      <div className="mb-6 px-4">
        <h1 className="text-2xl font-bold text-gray-900">Editar Post</h1>
        <p className="text-sm text-gray-500 mt-1 truncate">{post.title}</p>
      </div>
      <PostEditor postId={id} initialData={initialData} />
    </div>
  )
}