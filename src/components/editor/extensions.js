// Custom TipTap blocks for the article editor: video files, 360 photos,
// embedded data visualisations, and paragraph indentation.
import { Extension, Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import PanoramaNodeView from './PanoramaNodeView'
import VizNodeView from './VizNodeView'
import { parseMarkers } from '../../lib/panoramaMarkers'
import { SAFE_FRAME } from '../../lib/videoLinks'

export const Video = Node.create({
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
    return ['video', mergeAttributes(HTMLAttributes, { controls: '', class: 'editor-video', preload: 'metadata' })]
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

// Google Drive and Vimeo videos. The address is checked against a short
// list of video players, so nothing else can be framed in an article.
export const EmbedFrame = Node.create({
  name: 'embedFrame',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null, parseHTML: (el) => el.querySelector('iframe')?.getAttribute('src') || null },
      provider: { default: '', parseHTML: (el) => el.getAttribute('data-embed') || '' },
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-embed]' }]
  },
  renderHTML({ node }) {
    const src = SAFE_FRAME.test(node.attrs.src || '') ? node.attrs.src : ''
    return [
      'div',
      { 'data-embed': node.attrs.provider || 'video', class: 'gl-embed' },
      ['iframe', { src, allow: 'autoplay; fullscreen; picture-in-picture', allowfullscreen: 'true', frameborder: '0', loading: 'lazy', title: 'Video' }],
    ]
  },
  addCommands() {
    return {
      setEmbedFrame:
        (attrs) =>
        ({ commands }) =>
          SAFE_FRAME.test(attrs?.src || '') ? commands.insertContent({ type: this.name, attrs }) : false,
    }
  },
})

const PANORAMA_ATTRS = ['src', 'srcMedium', 'preview', 'caption', 'partial', 'yaw', 'pitch', 'zoom', 'autorotate', 'markers']

const dataName = (key) => `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`

// Saved as a plain <figure> with the preview image, so the article still
// shows a picture anywhere the interactive viewer cannot run.
export const Panorama = Node.create({
  name: 'panorama',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    const defaults = { caption: '', partial: false, yaw: 0, pitch: 0, zoom: 40, autorotate: false, markers: [] }
    return Object.fromEntries(
      PANORAMA_ATTRS.map((key) => [
        key,
        {
          default: defaults[key] ?? null,
          parseHTML: (el) => {
            const v = el.getAttribute(dataName(key))
            if (['partial', 'autorotate'].includes(key)) return v === 'true'
            if (['yaw', 'pitch', 'zoom'].includes(key)) return v === null ? defaults[key] : Number(v)
            if (key === 'markers') return parseMarkers(v)
            return v ?? defaults[key] ?? null
          },
          renderHTML: () => ({}),
        },
      ]),
    )
  },
  parseHTML() {
    return [{ tag: 'figure[data-panorama]' }]
  },
  renderHTML({ node }) {
    const a = node.attrs
    const markers = parseMarkers(a.markers)
    const data = Object.fromEntries(
      PANORAMA_ATTRS.filter((key) => key !== 'markers').map((key) => [dataName(key), String(a[key] ?? '')]),
    )
    if (markers.length) data['data-markers'] = JSON.stringify(markers)
    // The info points are also written out as a plain list, so they can be
    // read anywhere the viewer does not run.
    const list = markers.length
      ? [['ol', { class: 'gl-panorama-points' }, ...markers.map((m, i) => ['li', {}, m.text ? `${m.title || `Point ${i + 1}`}: ${m.text}` : m.title || `Point ${i + 1}`])]]
      : []
    return [
      'figure',
      { 'data-panorama': '', class: 'gl-panorama', ...data },
      ['img', { src: a.preview || a.srcMedium || a.src, alt: a.caption || '360 degree photo', loading: 'lazy' }],
      ['figcaption', {}, a.caption ? `360° view: ${a.caption}` : '360° view'],
      ...list,
    ]
  },
  addNodeView() {
    return ReactNodeViewRenderer(PanoramaNodeView, { stopEvent: () => true })
  },
  addCommands() {
    return {
      setPanorama:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    }
  },
})

export const VizEmbed = Node.create({
  name: 'vizEmbed',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      slug: { default: null, parseHTML: (el) => el.getAttribute('data-viz'), renderHTML: () => ({}) },
      title: { default: '', parseHTML: (el) => el.getAttribute('data-title') || el.textContent || '', renderHTML: () => ({}) },
    }
  },
  parseHTML() {
    return [{ tag: 'figure[data-viz]' }]
  },
  renderHTML({ node }) {
    return [
      'figure',
      { 'data-viz': node.attrs.slug, 'data-title': node.attrs.title, class: 'gl-viz' },
      ['figcaption', {}, `Interactive chart: ${node.attrs.title || node.attrs.slug}`],
    ]
  },
  addNodeView() {
    return ReactNodeViewRenderer(VizNodeView, { stopEvent: () => true })
  },
  addCommands() {
    return {
      setVizEmbed:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    }
  },
})

// Paragraph and heading indent, like Word's Increase Indent button. Inside a
// list the same buttons nest or un-nest the list item instead.
export const Indent = Extension.create({
  name: 'indent',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading'],
        attributes: {
          indent: {
            default: 0,
            parseHTML: (el) => Number(el.getAttribute('data-indent')) || 0,
            renderHTML: (attrs) =>
              attrs.indent ? { 'data-indent': attrs.indent, style: `margin-left: ${attrs.indent * 2}em` } : {},
          },
        },
      },
    ]
  },
  addCommands() {
    const change =
      (delta) =>
      ({ editor, state, tr, dispatch }) => {
        if (editor.isActive('listItem') || editor.isActive('taskItem')) {
          const item = editor.isActive('taskItem') ? 'taskItem' : 'listItem'
          return delta > 0 ? editor.commands.sinkListItem(item) : editor.commands.liftListItem(item)
        }
        const { from, to } = state.selection
        let changed = false
        state.doc.nodesBetween(from, to, (node, pos) => {
          if (node.type.name === 'paragraph' || node.type.name === 'heading') {
            const indent = Math.max(0, Math.min(8, (node.attrs.indent || 0) + delta))
            if (indent !== node.attrs.indent) {
              tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent })
              changed = true
            }
          }
        })
        if (changed && dispatch) dispatch(tr)
        return changed
      }
    return { indent: () => change(1), outdent: () => change(-1) }
  },
  addKeyboardShortcuts() {
    return {
      Tab: () => (this.editor.isActive('table') || this.editor.isActive('codeBlock') ? false : this.editor.commands.indent()),
      'Shift-Tab': () => (this.editor.isActive('table') || this.editor.isActive('codeBlock') ? false : this.editor.commands.outdent()),
    }
  },
})
