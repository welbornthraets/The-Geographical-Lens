import { useState } from 'react'
import { XLogo, FacebookLogo, LinkedinLogo, InstagramLogo, CopySimple, CheckCircle } from '@phosphor-icons/react'
import { trackShare } from '../lib/analytics'

// Twitter/X, Facebook, and LinkedIn all support pre-filled "share intent"
// URLs. Instagram deliberately does not expose one (it's app-only for
// posting), so "copy link" is the actual working path there — clicking it
// just explains that instead of pretending to open a broken share dialog.
export default function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false)
  const [showInstagramNote, setShowInstagramNote] = useState(false)

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const links = [
    {
      label: 'Share on X',
      icon: XLogo,
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      label: 'Share on Facebook',
      icon: FacebookLogo,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: 'Share on LinkedIn',
      icon: LinkedinLogo,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
  ]

  async function handleCopy() {
    trackShare(`copy-link:${url}`)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', url)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map(({ label, icon: Icon, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
          onClick={() => trackShare(`${label}:${url}`)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-scan/50 hover:text-scan"
        >
          <Icon size={16} weight="bold" />
        </a>
      ))}

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            trackShare(`Share on Instagram:${url}`)
            setShowInstagramNote((v) => !v)
          }}
          aria-label="Share on Instagram"
          title="Share on Instagram"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-scan/50 hover:text-scan"
        >
          <InstagramLogo size={16} weight="bold" />
        </button>
        {showInstagramNote && (
          <div className="coordinate absolute bottom-full left-1/2 z-10 mb-2 w-56 -translate-x-1/2 rounded-lg border border-line bg-surface p-3 text-[11px] leading-relaxed text-muted shadow-lg">
            Instagram doesn't support direct web links — copy the link below and paste it into your
            post or story.
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs text-paper transition-colors hover:border-scan/50"
      >
        {copied ? (
          <>
            <CheckCircle size={14} weight="bold" className="text-scan" />
            Copied
          </>
        ) : (
          <>
            <CopySimple size={14} weight="bold" />
            Copy link
          </>
        )}
      </button>
    </div>
  )
}
