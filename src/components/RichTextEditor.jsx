import { useEffect, useMemo, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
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
import Youtube from '@tiptap/extension-youtube'
import { TextStyle, Color, FontFamily, FontSize, LineHeight } from '@tiptap/extension-text-style'
import { TaskList, TaskItem } from '@tiptap/extension-list'
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table'
import {
  ArrowUUpLeft,
  ArrowUUpRight,
  ArrowsIn,
  ArrowsMerge,
  ArrowsOut,
  ArrowsSplit,
  ArrowLineDown,
  ArrowLineLeft,
  ArrowLineRight,
  ArrowLineUp,
  CaretDown,
  ChartBar,
  Code,
  Columns,
  Eraser,
  FileText,
  Globe,
  Highlighter,
  Image as ImageIcon,
  LinkSimple,
  ListBullets,
  ListChecks,
  ListNumbers,
  Minus,
  Quotes,
  Rows,
  Table as TableIcon,
  TextAlignCenter,
  TextAlignJustify,
  TextAlignLeft,
  TextAlignRight,
  TextB,
  TextIndent,
  TextItalic,
  TextOutdent,
  TextStrikethrough,
  TextSubscript as SubscriptIcon,
  TextSuperscript as SuperscriptIcon,
  TextUnderline,
  Trash,
  VideoCamera,
  YoutubeLogo,
} from '@phosphor-icons/react'
import { ProgressBar } from './UploadProgress'
import { uploadAttachment } from '../lib/content'
import { Video, EmbedFrame, Panorama, VizEmbed, Indent } from './editor/extensions'
import { EmbedVideoDialog, LinkDialog, PanoramaDialog, VizDialog } from './editor/InsertDialogs'

const MAX_IMAGE_BYTES = 200 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp', 'image/gif']
// Supabase's free plan accepts files up to 50 MB.
const MAX_VIDEO_MB = 50
const MAX_VIDEO_BYTES = MAX_VIDEO_MB * 1024 * 1024
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']

const STYLES = [
  { id: 'p', label: 'Normal text' },
  { id: 'h1', label: 'Heading 1' },
  { id: 'h2', label: 'Heading 2' },
  { id: 'h3', label: 'Heading 3' },
  { id: 'h4', label: 'Heading 4' },
  { id: 'quote', label: 'Quote' },
  { id: 'code', label: 'Code' },
]

const FONTS = [
  { value: '', label: 'Site font (Outfit)' },
  { value: 'Inter Variable, Inter, sans-serif', label: 'Inter' },
  { value: 'Fraunces Variable, Fraunces, Georgia, serif', label: 'Fraunces (serif)' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: '"Courier New", monospace', label: 'Courier New' },
]

const SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '40px', '48px']
const LINE_HEIGHTS = [
  ['', 'Default'],
  ['1.15', '1.15'],
  ['1.5', '1.5'],
  ['2', 'Double'],
]

const TEXT_COLORS = ['#131a2b', '#5b6680', '#0a3a8f', '#1d5fd1', '#17a34a', '#12823b', '#e8730c', '#dc3c3d', '#6a4ce2', '#a3acbd']
const HIGHLIGHTS = ['#fff3a3', '#d5f5dd', '#cce3fd', '#fde2cc', '#fbd5e5', '#e9e3fb']

const SYMBOLS = ['°', '°C', '±', '×', '÷', '≈', '≠', '≤', '≥', '²', '³', '½', '¼', 'µ', '‰', '′', '″', '→', '←', '↑', '↓', '∑', 'Δ', 'π', '©', '®', '€', '£', '¢']

function Btn({ active, onClick, disabled, children, label, wide = false }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`flex h-8 ${wide ? 'gap-1.5 px-2.5 text-xs' : 'w-8'} items-center justify-center rounded-md disabled:opacity-30 ${
        active ? 'bg-brand/12 text-brand' : 'text-paper hover:bg-surface-2'
      }`}
    >
      {children}
    </button>
  )
}

function Sep() {
  return <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
}

function Group({ label, children }) {
  return (
    <div className="flex shrink-0 flex-col items-center border-r border-line px-2 last:border-r-0">
      <div className="flex flex-nowrap items-center gap-0.5 sm:flex-wrap">{children}</div>
      <span className="mt-0.5 hidden text-[10px] uppercase tracking-wider text-muted-2 lg:block">{label}</span>
    </div>
  )
}

function Popover({ label, icon, children, swatch }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    // The panel is fixed to the screen, so it closes if the page moves.
    const onScroll = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('touchstart', close)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('touchstart', close)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])
  function toggle() {
    const r = ref.current?.getBoundingClientRect()
    // Fixed position keeps the panel on screen even when the ribbon is a
    // sideways-scrolling strip on a phone.
    if (r) setPos({ top: r.bottom + 4, left: Math.max(8, Math.min(r.left, window.innerWidth - 268)) })
    setOpen((v) => !v)
  }
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggle}
        title={label}
        aria-label={label}
        aria-expanded={open}
        className="flex h-8 items-center gap-0.5 rounded-md px-1.5 text-paper hover:bg-surface-2"
      >
        <span className="flex flex-col items-center">
          {icon}
          {swatch !== undefined && <span className="mt-[1px] h-[3px] w-4 rounded-sm" style={{ background: swatch || 'transparent' }} />}
        </span>
        <CaretDown size={10} />
      </button>
      {open && (
        <div style={pos ? { position: 'fixed', top: pos.top, left: pos.left } : undefined} className="z-[75] max-w-[calc(100vw-16px)] rounded-lg border border-line bg-white p-2 shadow-[0_12px_32px_rgba(6,39,95,0.18)]" onMouseDown={(e) => e.target.tagName !== 'INPUT' && e.preventDefault()}>
          {typeof children === 'function' ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  )
}

function Select({ value, onChange, options, label, width = 'w-36' }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      title={label}
      className={`h-8 ${width} rounded-md border border-line bg-white px-2 text-xs text-paper outline-none focus:border-brand`}
    >
      {options.map((o) => (
        <option key={o.value ?? o.id} value={o.value ?? o.id}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

// Word style editor for publications, field reports and findings: a ribbon
// (Home, Insert, Table, View), page view, full screen, word count, and
// blocks for 360 photos and interactive charts.
export default function RichTextEditor({ value, onChange, placeholder }) {
  const imageInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const [tab, setTab] = useState('home')
  const [notice, setNotice] = useState('')
  const [upload, setUpload] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [pageView, setPageView] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [initialContent] = useState(value || '')

  // Memoised so TipTap does not reconfigure (and lose the cursor) on every
  // keystroke.
  const extensions = useMemo(
    () => [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4] }, link: false, underline: false }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } }),
      Image.configure({ resize: { enabled: true, alwaysPreserveAspectRatio: true, minWidth: 80 } }),
      Video,
      EmbedFrame,
      Youtube.configure({ nocookie: true, modestBranding: true, HTMLAttributes: { class: 'gl-youtube' } }),
      Panorama,
      VizEmbed,
      Indent,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      LineHeight.configure({ types: ['paragraph', 'heading'] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TaskList,
      TaskItem.configure({ nested: true }),
      CharacterCount,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder: placeholder || 'Start writing…' }),
    ],
    [placeholder],
  )

  const editorProps = useMemo(
    () => ({ attributes: { class: 'prose-editor prose-content max-w-none focus:outline-none', spellcheck: 'true' } }),
    [],
  )

  const editor = useEditor({
    extensions,
    content: initialContent,
    editorProps,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor: ed }) => onChange(ed.getHTML()),
  })

  useEffect(() => {
    if (editor && value !== editor.getHTML() && document.activeElement?.closest('.rich-text-editor') === null) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  useEffect(() => {
    if (!fullscreen) return
    const onKey = (e) => e.key === 'Escape' && !dialog && setFullscreen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [fullscreen, dialog])

  if (!editor) return null
  const chain = () => editor.chain().focus()

  // Inserts a block (video, 360 photo, chart) after whatever block is
  // selected, instead of replacing it, and leaves an empty line below the
  // last block so writing can carry on.
  function insertBlock(content) {
    const { selection } = editor.state
    const c = editor.chain().focus()
    const ok = (selection.node ? c.insertContentAt(selection.to, content) : c.insertContent(content)).run()
    if (ok) {
      const { doc } = editor.state
      if (doc.lastChild?.isAtom) {
        editor.chain().insertContentAt(doc.content.size, { type: 'paragraph' }).focus('end').run()
      }
    }
    return ok
  }

  const currentStyle = editor.isActive('heading', { level: 1 })
    ? 'h1'
    : editor.isActive('heading', { level: 2 })
      ? 'h2'
      : editor.isActive('heading', { level: 3 })
        ? 'h3'
        : editor.isActive('heading', { level: 4 })
          ? 'h4'
          : editor.isActive('blockquote')
            ? 'quote'
            : editor.isActive('codeBlock')
              ? 'code'
              : 'p'

  function setStyle(id) {
    const c = chain()
    if (editor.isActive('blockquote') && id !== 'quote') c.lift('blockquote')
    if (id === 'p') c.setParagraph()
    else if (id.startsWith('h')) c.setHeading({ level: Number(id[1]) })
    else if (id === 'quote') c.setParagraph().setBlockquote()
    else if (id === 'code') c.setCodeBlock()
    c.run()
  }

  const textStyle = editor.getAttributes('textStyle')
  const fontFamily = textStyle.fontFamily || ''
  const fontSize = textStyle.fontSize || ''
  const lineHeight = editor.getAttributes('paragraph').lineHeight || editor.getAttributes('heading').lineHeight || ''

  async function handleImageFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return setNotice('Images must be JPEG, PNG, WebP, GIF or SVG.')
    if (file.size > MAX_IMAGE_BYTES) return setNotice('Image must be smaller than 200 MB.')
    setNotice('')
    setUpload({ label: 'Uploading image', phase: 'preparing' })
    try {
      const url = await uploadAttachment(file, 'editor-images', { quiet: true, onProgress: (p) => setUpload({ label: 'Uploading image', ...p }) })
      setUpload(null)
      const alt = window.prompt('Describe the image for screen readers (alt text)', '') || ''
      chain().setImage({ src: url, alt }).run()
      setNotice('')
    } catch (err) {
      setUpload(null)
      setNotice(err.message || 'Upload failed.')
    }
  }

  async function handleVideoFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    // Phones sometimes leave the type blank, so the file name decides too.
    const okType = ACCEPTED_VIDEO_TYPES.includes(file.type) || /\.(mp4|m4v|webm|ogv|ogg|mov)$/i.test(file.name)
    if (!okType) return setNotice('Videos must be MP4, WebM, OGG or MOV. For other videos, upload to YouTube or Google Drive and use “YouTube or Drive”.')
    if (file.size > MAX_VIDEO_BYTES) {
      const mb = Math.round(file.size / 1024 / 1024)
      return setNotice(`This video is ${mb} MB; uploads here are limited to ${MAX_VIDEO_MB} MB. Upload it to YouTube or Google Drive, then add it with “YouTube or Drive”.`)
    }
    setNotice('')
    setUpload({ label: 'Uploading video (keep this page open)', phase: 'preparing' })
    try {
      const url = await uploadAttachment(file, 'editor-videos', { quiet: true, onProgress: (p) => setUpload({ label: 'Uploading video (keep this page open)', ...p }) })
      setUpload(null)
      insertBlock({ type: 'video', attrs: { src: url } })
      setNotice('')
    } catch (err) {
      setUpload(null)
      setNotice(
        /exceeded|too large|maximum|413/i.test(err.message || '')
          ? 'The video is too large for the website storage. Upload it to YouTube or Google Drive, then add it with “YouTube or Drive”.'
          : `Video upload failed: ${err.message || 'unknown error'}.`,
      )
    }
  }

  function applyLink(url) {
    setDialog(null)
    if (!url) chain().extendMarkRange('link').unsetLink().run()
    else chain().extendMarkRange('link').setLink({ href: /^(https?:|mailto:|\/|#)/.test(url) ? url : `https://${url}` }).run()
  }

  const inTable = editor.isActive('table')
  const words = editor.storage.characterCount?.words() ?? 0
  const chars = editor.storage.characterCount?.characters() ?? 0

  const tabs = [
    ['home', 'Home'],
    ['insert', 'Insert'],
    ['table', 'Table'],
    ['view', 'View'],
  ]

  const ribbon = (
    <div className="border-b border-line bg-white">
      <div className="flex items-center gap-1 border-b border-line px-2">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-3 py-2 text-[13px] font-medium ${tab === id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-paper'} ${id === 'table' && inTable && tab !== 'table' ? 'text-leaf' : ''}`}
          >
            {label}
            {id === 'table' && inTable && tab !== 'table' && ' •'}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-0.5">
          <Btn label="Undo (Ctrl+Z)" onClick={() => chain().undo().run()} disabled={!editor.can().undo()}>
            <ArrowUUpLeft size={16} />
          </Btn>
          <Btn label="Redo (Ctrl+Y)" onClick={() => chain().redo().run()} disabled={!editor.can().redo()}>
            <ArrowUUpRight size={16} />
          </Btn>
        </span>
      </div>

      {/* Phones get one sideways-scrolling strip, like Word on Android. */}
      <div className="ribbon-strip flex min-h-[3.25rem] flex-nowrap items-stretch gap-y-1 overflow-x-auto px-1 py-1.5 sm:flex-wrap sm:overflow-visible">
        {tab === 'home' && (
          <>
            <Group label="Font">
              <Select label="Paragraph style" value={currentStyle} onChange={setStyle} options={STYLES} width="w-32" />
              <Select label="Font" value={fontFamily} onChange={(v) => (v ? chain().setFontFamily(v).run() : chain().unsetFontFamily().run())} options={FONTS} width="w-36" />
              <Select
                label="Font size"
                value={fontSize}
                onChange={(v) => (v ? chain().setFontSize(v).run() : chain().unsetFontSize().run())}
                options={[{ value: '', label: 'Size' }, ...SIZES.map((s) => ({ value: s, label: s.replace('px', '') }))]}
                width="w-16"
              />
              <Sep />
              <Btn label="Bold (Ctrl+B)" active={editor.isActive('bold')} onClick={() => chain().toggleBold().run()}>
                <TextB size={16} weight="bold" />
              </Btn>
              <Btn label="Italic (Ctrl+I)" active={editor.isActive('italic')} onClick={() => chain().toggleItalic().run()}>
                <TextItalic size={16} />
              </Btn>
              <Btn label="Underline (Ctrl+U)" active={editor.isActive('underline')} onClick={() => chain().toggleUnderline().run()}>
                <TextUnderline size={16} />
              </Btn>
              <Btn label="Strikethrough" active={editor.isActive('strike')} onClick={() => chain().toggleStrike().run()}>
                <TextStrikethrough size={16} />
              </Btn>
              <Btn label="Subscript (for example CO₂)" active={editor.isActive('subscript')} onClick={() => chain().toggleSubscript().run()}>
                <SubscriptIcon size={16} />
              </Btn>
              <Btn label="Superscript (for example km²)" active={editor.isActive('superscript')} onClick={() => chain().toggleSuperscript().run()}>
                <SuperscriptIcon size={16} />
              </Btn>
              <Popover label="Text colour" icon={<span className="text-sm font-bold leading-none text-paper">A</span>} swatch={textStyle.color || '#131a2b'}>
                {(close) => (
                  <div className="w-48">
                    <div className="grid grid-cols-5 gap-1.5">
                      {TEXT_COLORS.map((c) => (
                        <button key={c} type="button" title={c} onClick={() => (chain().setColor(c).run(), close())} className="h-7 w-7 rounded-md border border-line" style={{ background: c }} />
                      ))}
                    </div>
                    <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                      Custom <input type="color" onChange={(e) => chain().setColor(e.target.value).run()} className="h-6 w-10" />
                    </label>
                    <button type="button" onClick={() => (chain().unsetColor().run(), close())} className="mt-2 text-xs text-brand">
                      Automatic colour
                    </button>
                  </div>
                )}
              </Popover>
              <Popover label="Highlight colour" icon={<Highlighter size={16} />} swatch={editor.getAttributes('highlight').color || ''}>
                {(close) => (
                  <div className="w-44">
                    <div className="grid grid-cols-6 gap-1.5">
                      {HIGHLIGHTS.map((c) => (
                        <button key={c} type="button" title={c} onClick={() => (chain().setHighlight({ color: c }).run(), close())} className="h-6 w-6 rounded-md border border-line" style={{ background: c }} />
                      ))}
                    </div>
                    <button type="button" onClick={() => (chain().unsetHighlight().run(), close())} className="mt-2 text-xs text-brand">
                      No highlight
                    </button>
                  </div>
                )}
              </Popover>
              <Btn label="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()}>
                <Eraser size={16} />
              </Btn>
            </Group>
            <Group label="Paragraph">
              <Btn label="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => chain().setTextAlign('left').run()}>
                <TextAlignLeft size={16} />
              </Btn>
              <Btn label="Centre" active={editor.isActive({ textAlign: 'center' })} onClick={() => chain().setTextAlign('center').run()}>
                <TextAlignCenter size={16} />
              </Btn>
              <Btn label="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => chain().setTextAlign('right').run()}>
                <TextAlignRight size={16} />
              </Btn>
              <Btn label="Justify" active={editor.isActive({ textAlign: 'justify' })} onClick={() => chain().setTextAlign('justify').run()}>
                <TextAlignJustify size={16} />
              </Btn>
              <Sep />
              <Btn label="Bullets" active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()}>
                <ListBullets size={16} />
              </Btn>
              <Btn label="Numbering" active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()}>
                <ListNumbers size={16} />
              </Btn>
              <Btn label="Checklist" active={editor.isActive('taskList')} onClick={() => chain().toggleTaskList().run()}>
                <ListChecks size={16} />
              </Btn>
              <Btn label="Decrease indent (Shift+Tab)" onClick={() => chain().outdent().run()}>
                <TextOutdent size={16} />
              </Btn>
              <Btn label="Increase indent (Tab)" onClick={() => chain().indent().run()}>
                <TextIndent size={16} />
              </Btn>
              <Select
                label="Line spacing"
                value={lineHeight}
                onChange={(v) => (v ? chain().setLineHeight(v).run() : chain().unsetLineHeight().run())}
                options={LINE_HEIGHTS.map(([value, label]) => ({ value, label: value ? `Spacing ${label}` : 'Line spacing' }))}
                width="w-28"
              />
              <Sep />
              <Btn label="Quote" active={editor.isActive('blockquote')} onClick={() => chain().toggleBlockquote().run()}>
                <Quotes size={16} />
              </Btn>
              <Btn label="Code" active={editor.isActive('codeBlock')} onClick={() => chain().toggleCodeBlock().run()}>
                <Code size={16} />
              </Btn>
            </Group>
          </>
        )}

        {tab === 'insert' && (
          <>
            <Group label="Media">
              <Btn wide label="Picture (JPEG, PNG, WebP, GIF or SVG)" onClick={() => imageInputRef.current?.click()}>
                <ImageIcon size={16} /> Picture
              </Btn>
              <Btn wide label="360° photo (immersive, drag to look around)" onClick={() => setDialog('panorama')}>
                <Globe size={16} /> 360° photo
              </Btn>
              <Btn wide label="Video file (MP4, WebM, OGG or MOV)" onClick={() => videoInputRef.current?.click()}>
                <VideoCamera size={16} /> Video
              </Btn>
              <Btn wide label="Online video: YouTube, Google Drive or Vimeo link" onClick={() => setDialog('youtube')}>
                <YoutubeLogo size={16} /> YouTube or Drive
              </Btn>
            </Group>
            <Group label="Data">
              <Btn wide label="Interactive chart or map from Data visualisations" onClick={() => setDialog('viz')}>
                <ChartBar size={16} /> Chart or map
              </Btn>
              <Btn wide label="Table" onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} disabled={inTable}>
                <TableIcon size={16} /> Table
              </Btn>
            </Group>
            <Group label="Text">
              <Btn wide label="Link (Ctrl+K)" active={editor.isActive('link')} onClick={() => setDialog('link')}>
                <LinkSimple size={16} /> Link
              </Btn>
              <Btn wide label="Horizontal line" onClick={() => chain().setHorizontalRule().run()}>
                <Minus size={16} /> Line
              </Btn>
              <Popover label="Symbols" icon={<span className="px-1 text-sm">Ω Symbol</span>}>
                {(close) => (
                  <div className="grid w-56 grid-cols-6 gap-1">
                    {SYMBOLS.map((s) => (
                      <button key={s} type="button" onClick={() => (chain().insertContent(s).run(), close())} className="h-8 rounded-md border border-line text-sm hover:border-brand">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </Popover>
            </Group>
          </>
        )}

        {tab === 'table' && (
          <>
            {!inTable && (
              <div className="flex items-center gap-3 px-2 text-sm text-muted">
                <Btn wide label="Insert table" onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
                  <TableIcon size={16} /> Insert table
                </Btn>
                Click inside a table to edit its rows and columns.
              </div>
            )}
            {inTable && (
              <>
                <Group label="Rows and columns">
                  <Btn label="Insert row above" onClick={() => chain().addRowBefore().run()}>
                    <ArrowLineUp size={16} />
                  </Btn>
                  <Btn label="Insert row below" onClick={() => chain().addRowAfter().run()}>
                    <ArrowLineDown size={16} />
                  </Btn>
                  <Btn label="Insert column left" onClick={() => chain().addColumnBefore().run()}>
                    <ArrowLineLeft size={16} />
                  </Btn>
                  <Btn label="Insert column right" onClick={() => chain().addColumnAfter().run()}>
                    <ArrowLineRight size={16} />
                  </Btn>
                  <Btn wide label="Delete row" onClick={() => chain().deleteRow().run()}>
                    <Rows size={16} /> Delete row
                  </Btn>
                  <Btn wide label="Delete column" onClick={() => chain().deleteColumn().run()}>
                    <Columns size={16} /> Delete column
                  </Btn>
                </Group>
                <Group label="Cells">
                  <Btn wide label="Merge selected cells" onClick={() => chain().mergeCells().run()} disabled={!editor.can().mergeCells()}>
                    <ArrowsMerge size={16} /> Merge
                  </Btn>
                  <Btn wide label="Split cell" onClick={() => chain().splitCell().run()} disabled={!editor.can().splitCell()}>
                    <ArrowsSplit size={16} /> Split
                  </Btn>
                  <Btn wide label="Header row on or off" onClick={() => chain().toggleHeaderRow().run()}>
                    Header row
                  </Btn>
                  <Btn wide label="Header column on or off" onClick={() => chain().toggleHeaderColumn().run()}>
                    Header column
                  </Btn>
                </Group>
                <Group label="Table">
                  <Btn wide label="Delete table" onClick={() => chain().deleteTable().run()}>
                    <Trash size={16} /> Delete table
                  </Btn>
                </Group>
              </>
            )}
          </>
        )}

        {tab === 'view' && (
          <Group label="View">
            <Btn wide label="Page view" active={pageView} onClick={() => setPageView((v) => !v)}>
              <FileText size={16} /> Page view
            </Btn>
            <Btn wide label={fullscreen ? 'Exit full screen (Esc)' : 'Full screen writing'} active={fullscreen} onClick={() => setFullscreen((v) => !v)}>
              {fullscreen ? <ArrowsIn size={16} /> : <ArrowsOut size={16} />} {fullscreen ? 'Exit full screen' : 'Full screen'}
            </Btn>
          </Group>
        )}
      </div>
    </div>
  )

  return (
    <div className={`rich-text-editor flex flex-col overflow-hidden border border-line bg-surface-2 ${fullscreen ? 'fixed inset-0 z-[70] rounded-none' : 'rounded-xl'}`}>
      {ribbon}

      <input ref={imageInputRef} type="file" accept={ACCEPTED_IMAGE_TYPES.join(',')} onChange={handleImageFile} className="hidden" />
      <input ref={videoInputRef} type="file" accept={ACCEPTED_VIDEO_TYPES.join(',')} onChange={handleVideoFile} className="hidden" />
      {upload && (
        <div className="border-b border-line bg-brand/5 px-4 py-2.5">
          <ProgressBar label={upload.label} loaded={upload.loaded} total={upload.total} preparing={upload.phase === 'preparing'} />
        </div>
      )}
      {notice && (
        <p role="status" className="border-b border-line bg-brand/5 px-4 py-2 text-sm text-brand">
          {notice}
        </p>
      )}

      <div className={`${fullscreen ? 'flex-1' : 'max-h-[75vh] min-h-[420px]'} overflow-y-auto ${pageView ? 'px-3 py-6 sm:px-8' : 'bg-white'}`}>
        <div className={pageView ? 'editor-page mx-auto w-full max-w-[816px] rounded-sm bg-white px-6 py-10 shadow-[0_1px_3px_rgba(19,26,43,0.12),0_8px_24px_rgba(19,26,43,0.06)] sm:px-[72px] sm:py-[72px]' : 'px-5 py-4'}>
          <EditorContent editor={editor} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-1.5 text-[11px] text-muted-2">
        <span className="hidden sm:inline">Tip: paste straight from Word or Google Docs. Tab indents, Shift+Tab outdents.</span>
        <span className="flex gap-3">
          <span>{words.toLocaleString('en-GB')} words</span>
          <span>{chars.toLocaleString('en-GB')} characters</span>
          <span>{Math.max(1, Math.round(words / 220))} min read</span>
        </span>
      </div>

      {dialog === 'panorama' && (
        <PanoramaDialog
          onClose={() => setDialog(null)}
          onInsert={(attrs) => {
            setDialog(null)
            insertBlock({ type: 'panorama', attrs })
          }}
        />
      )}
      {dialog === 'viz' && (
        <VizDialog
          onClose={() => setDialog(null)}
          onInsert={(attrs) => {
            setDialog(null)
            insertBlock({ type: 'vizEmbed', attrs })
          }}
        />
      )}
      {dialog === 'youtube' && (
        <EmbedVideoDialog
          onClose={() => setDialog(null)}
          onInsert={(video) => {
            setDialog(null)
            const ok =
              video.kind === 'youtube'
                ? insertBlock({ type: 'youtube', attrs: { src: video.src, start: video.start || 0 } })
                : insertBlock({ type: 'embedFrame', attrs: { src: video.src, provider: video.provider } })
            setNotice(ok ? '' : 'That video could not be added. Check the link and try again.')
          }}
        />
      )}
      {dialog === 'link' && <LinkDialog initial={editor.getAttributes('link').href} onClose={() => setDialog(null)} onSubmit={applyLink} />}
    </div>
  )
}
