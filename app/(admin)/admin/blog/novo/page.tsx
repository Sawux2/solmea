import PostEditor from '@/components/admin/blog/post-editor'

export const metadata = { title: 'Novo Post | Blog Admin' }

export default function NovoBlogPage() {
  return (
    <div>
      <div className="mb-6 px-4">
        <h1 className="text-2xl font-bold text-gray-900">Novo Post</h1>
        <p className="text-sm text-gray-500 mt-1">Crie um novo artigo para o blog</p>
      </div>
      <PostEditor />
    </div>
  )
}