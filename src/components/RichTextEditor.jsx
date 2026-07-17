import { useEffect, useMemo, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { Node, mergeAttributes } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import CharacterCount from '@tiptap/extension-character-count'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import {
  TextB,
  TextItalic,
  TextUnderline,
  TextStrikethrough,
  TextSubscript as SubscriptIcon,
  TextSuperscript as SuperscriptIcon,
  Highlighter,
  TextHOne,
  TextHTwo,
  TextHThree,
  TextAlignLeft,
  TextAlignCenter,
  TextAlignRight,
  TextAlignJustify,
  ListBullets,
  ListNumbers,
  Quotes,
  Code,
  Minus,
  LinkSimple,
  Table as TableIcon,
  ColumnsPlusRight,
  RowsPlusBottom,
  TrashSimple,
  Image as ImageIcon,
  VideoCamera,
  Eraser,
  ArrowUUpLeft,
  ArrowUUpRight,
} from '@phosphor-icons/react'
import { uploadAttachment } from '../lib/content'

const MAX_IMAGE_BYTES = 200 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/svg+xml', 'image/png', 'image/jpeg']

const MAX_VIDEO_BYTES = 1024 * 1024 * 1024
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']

const Video = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: null } }
  },
  parseHTML() {
    return [{ tag: 'video' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['video', mergeAttributes(HTMLAttributes, { controls: '', class: 'editor-video' })]
  },
  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: options }),
    }
  },
})

function ToolbarButton({ active, onClick, disabled, children, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded transition-colors disabled:opacity-30 ${
        active ? 'bg-scan/15 text-scan' : 'text-muted hover:bg-abyss hover:text-paper'
      }`}
    >
      {children}
    </button>
  )
}

export default function RichTextEditor({ value, onChange, placeholder }) {
  const fileInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [imageError, setImageError] = useState('')
  const [videoUploading, setVideoUploading] = useState(false)
  const [videoError, setVideoError] = useState('')

  // Captured once on mount only — ongoing external value changes are synced
  // via the setContent effect below, never by re-diffing this option object.
  const [initialContent] = useState(value || '')

  // TipTap re-diffs its options against the editor on every render and calls
  // setOptions() (forcing a full ProseMirror view redraw) whenever anything
  // differs — including by reference. Without memoizing these, the
  // .configure() calls and the plain object literal below created a new
  // reference every keystroke, forcing a redraw on every keystroke and
  // causing the cursor/scroll position to jump and text to appear to vanish.
  const extensions = useMemo(
    () => [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false, underline: false }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Video,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight,
      Subscript,
      Superscript,
      CharacterCount,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder: placeholder || 'Write the full article…' }),
    ],
    [placeholder],
  )

  const editorProps = useMemo(
    () => ({
      attributes: {
        class: 'prose-editor min-h-[220px] max-w-none px-4 py-3 text-sm text-paper focus:outline-none',
      },
    }),
    [],
  )

  const editor = useEditor({
    extensions,
    content: initialContent,
    editorProps,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  useEffect(() => {
    if (editor && value !== editor.getHTML() && document.activeElement?.closest('.rich-text-editor') === null) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  if (!editor) return null

  function setLink() {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('Link URL', previousUrl || 'https://')
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  function insertTable() {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
  }

  function clearFormatting() {
    editor.chain().focus().clearNodes().unsetAllMarks().run()
  }

  function triggerImagePick() {
    setImageError('')
    fileInputRef.current?.click()
  }

  async function handleImageFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Images must be SVG, PNG, or JPEG.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('Image must be smaller than 200MB.')
      return
    }

    setImageError('')
    setUploading(true)
    try {
      const url = await uploadAttachment(file, 'editor-images')
      editor.chain().focus().setImage({ src: url }).run()
    } catch (err) {
      setImageError(err.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  function triggerVideoPick() {
    setVideoError('')
    videoInputRef.current?.click()
  }

  async function handleVideoFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
      setVideoError('Videos must be MP4, WebM, OGG, or MOV.')
      return
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setVideoError('Video must be smaller than 1GB.')
      return
    }

    setVideoError('')
    setVideoUploading(true)
    try {
      const url = await uploadAttachment(file, 'editor-videos')
      editor.chain().focus().setVideo({ src: url }).run()
    } catch (err) {
      setVideoError(err.message || 'Upload failed.')
    } finally {
      setVideoUploading(false)
    }
  }

  const inTable = editor.isActive('table')
  const wordCount = editor.storage.characterCount?.words() ?? 0
  const charCount = editor.storage.characterCount?.characters() ?? 0

  return (
    <div className="rich-text-editor overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line p-1.5">
        <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <ArrowUUpLeft size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <ArrowUUpRight size={15} weight="bold" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
          <TextHOne size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <TextHTwo size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <TextHThree size={15} weight="bold" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <TextB size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <TextItalic size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <TextUnderline size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <TextStrikethrough size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Highlight" active={editor.isActive('highlight')} onClick={() => editor.chain().focus().toggleHighlight().run()}>
          <Highlighter size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Subscript" active={editor.isActive('subscript')} onClick={() => editor.chain().focus().toggleSubscript().run()}>
          <SubscriptIcon size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Superscript" active={editor.isActive('superscript')} onClick={() => editor.chain().focus().toggleSuperscript().run()}>
          <SuperscriptIcon size={15} weight="bold" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
          <TextAlignLeft size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
          <TextAlignCenter size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
          <TextAlignRight size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Justify" active={editor.isActive({ textAlign: 'justify' })} onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
          <TextAlignJustify size={15} weight="bold" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <ListBullets size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListNumbers size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quotes size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Code block" active={editor.isActive('codeBlock')} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          <Code size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Link" active={editor.isActive('link')} onClick={setLink}>
          <LinkSimple size={15} weight="bold" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Insert image (SVG, PNG, or JPEG, up to 200MB)" onClick={triggerImagePick} disabled={uploading}>
          <ImageIcon size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Insert video (MP4, WebM, OGG, or MOV, up to 1GB)" onClick={triggerVideoPick} disabled={videoUploading}>
          <VideoCamera size={15} weight="bold" />
        </ToolbarButton>
        <ToolbarButton label="Insert table" active={inTable} onClick={insertTable} disabled={inTable}>
          <TableIcon size={15} weight="bold" />
        </ToolbarButton>
        {inTable && (
          <>
            <ToolbarButton label="Add column" onClick={() => editor.chain().focus().addColumnAfter().run()}>
              <ColumnsPlusRight size={15} weight="bold" />
            </ToolbarButton>
            <ToolbarButton label="Add row" onClick={() => editor.chain().focus().addRowAfter().run()}>
              <RowsPlusBottom size={15} weight="bold" />
            </ToolbarButton>
            <ToolbarButton label="Delete table" onClick={() => editor.chain().focus().deleteTable().run()}>
              <TrashSimple size={15} weight="bold" />
            </ToolbarButton>
          </>
        )}
        <span className="mx-1 h-5 w-px bg-line" />
        <ToolbarButton label="Clear formatting" onClick={clearFormatting}>
          <Eraser size={15} weight="bold" />
        </ToolbarButton>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/svg+xml,image/png,image/jpeg"
        onChange={handleImageFile}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/ogg,video/quicktime"
        onChange={handleVideoFile}
        className="hidden"
      />

      {uploading && <p className="border-b border-line px-4 py-1.5 text-xs text-muted-2">Uploading image…</p>}
      {imageError && <p className="border-b border-line px-4 py-1.5 text-xs text-earth">{imageError}</p>}
      {videoUploading && <p className="border-b border-line px-4 py-1.5 text-xs text-muted-2">Uploading video…</p>}
      {videoError && <p className="border-b border-line px-4 py-1.5 text-xs text-earth">{videoError}</p>}

      <EditorContent editor={editor} />

      <div className="coordinate flex items-center justify-end gap-3 border-t border-line px-4 py-1.5 text-[11px] text-muted-2">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
      </div>
    </div>
  )
}
