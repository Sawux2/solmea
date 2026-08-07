'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { useCallback } from 'react'
import {
  Bold, Italic, Strikethrough, List, ListOrdered,
  Heading2, Heading3, Quote, Minus, Link as LinkIcon,
  Image as ImageIcon, Undo, Redo, Code,
} from 'lucide-react'

interface TipTapEditorProps {
  content: string
  onChange: (html: string) => void
  onImageUpload?: (file: File) => Promise<string>
  placeholder?: string
}

export default function TipTapEditor({ content, onChange, onImageUpload, placeholder }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-red-600 underline' } }),
      Placeholder.configure({ placeholder: placeholder || 'Comece a escrever seu artigo aqui...' }),
    ],
    immediatelyRender: false,
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none min-h-[400px] focus:outline-none p-5',
      },
    },
  })

  const addLink = useCallback(() => {
    const url = window.prompt('URL do link:')
    if (!url || !editor) return
    editor.chain().focus().setLink({ href: url }).run()
  }, [editor])

  const addImage = useCallback(async () => {
    if (!editor) return
    if (onImageUpload) {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) return
        const url = await onImageUpload(file)
        editor.chain().focus().setImage({ src: url }).run()
      }
      input.click()
    } else {
      const url = window.prompt('URL da imagem:')
      if (url) editor.chain().focus().setImage({ src: url }).run()
    }
  }, [editor, onImageUpload])

  if (!editor) return null

  const btn = (active: boolean) =>
    `p-2 rounded-lg transition-colors ${active ? 'bg-red-100 text-red-700' : 'hover:bg-gray-100 text-gray-600'}`

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-gray-100 bg-gray-50">
        <button type="button" onClick={() => editor.chain().focus().undo().run()} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400" title="Desfazer"><Undo className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400" title="Refazer"><Redo className="w-4 h-4" /></button>
        <div className="w-px h-5 bg-gray-200 mx-1" />

        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(editor.isActive('heading', { level: 2 }))} title="Título H2"><Heading2 className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={btn(editor.isActive('heading', { level: 3 }))} title="Título H3"><Heading3 className="w-4 h-4" /></button>
        <div className="w-px h-5 bg-gray-200 mx-1" />

        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={btn(editor.isActive('bold'))} title="Negrito"><Bold className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(editor.isActive('italic'))} title="Itálico"><Italic className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={btn(editor.isActive('strike'))} title="Tachado"><Strikethrough className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleCode().run()} className={btn(editor.isActive('code'))} title="Código"><Code className="w-4 h-4" /></button>
        <div className="w-px h-5 bg-gray-200 mx-1" />

        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btn(editor.isActive('bulletList'))} title="Lista"><List className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btn(editor.isActive('orderedList'))} title="Lista numerada"><ListOrdered className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btn(editor.isActive('blockquote'))} title="Citação"><Quote className="w-4 h-4" /></button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Separador"><Minus className="w-4 h-4" /></button>
        <div className="w-px h-5 bg-gray-200 mx-1" />

        <button type="button" onClick={addLink} className={btn(editor.isActive('link'))} title="Link"><LinkIcon className="w-4 h-4" /></button>
        <button type="button" onClick={addImage} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Imagem"><ImageIcon className="w-4 h-4" /></button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />

      {/* Footer com contador */}
      <div className="px-5 py-2 border-t border-gray-100 bg-gray-50 text-xs text-gray-400 text-right">
        {editor.getText().split(/\s+/).filter(Boolean).length} palavras
        · ~{Math.max(1, Math.ceil(editor.getText().split(/\s+/).filter(Boolean).length / 200))} min de leitura
      </div>
    </div>
  )
}