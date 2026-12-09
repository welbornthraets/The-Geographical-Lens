import { useEffect, useRef, useState } from 'react'
import { ArrowSquareOut, X } from '@phosphor-icons/react'
import SmartImage from './SmartImage'

// Bios longer than this, or written in more than one paragraph, show a short
// preview on the card and open in full in a dialog.
const SHORT_BIO = 150

const paragraphs = (text) =>
  String(text || '')
    .split(/\n\s*\n|\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)

function Photo({ member, sizes, max, className = '', letterClass }) {
  return member.photoUrl ? (
    <div className={`bg-surface-2 ${className}`}>
      <SmartImage src={member.photoUrl} alt={member.name} sizes={sizes} max={max} className="h-full w-full object-cover" />
    </div>
  ) : (
    <div className={`flex items-center justify-center bg-gradient-to-br from-brand-bright to-brand-deep ${className}`}>
      <span className={`font-bold text-white/90 ${letterClass}`}>{member.name.charAt(0)}</span>
    </div>
  )
}

function ProfileLink({ href }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
      View profile
      <ArrowSquareOut size={14} />
    </a>
  )
}

function BioDialog({ member, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      // Not closing here: the dialog leaves the page with the component, and
      // a close() would fire onClose again.
      document.body.style.overflow = overflow
    }
  }, [])
  const showRole = member.role && member.role !== member.name
  return (
    <dialog
      ref={ref}
      aria-labelledby={`bio-${member.id}`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[88vh] w-[min(42rem,calc(100vw-2rem))] overflow-hidden rounded-xl bg-white p-0 text-left shadow-2xl backdrop:bg-brand-deep/60"
    >
      <div className="flex max-h-[88vh] flex-col">
        <div className="flex items-center gap-4 border-b border-line p-5 sm:gap-5 sm:p-6">
          <Photo member={member} sizes="96px" max={320} className="h-20 w-20 shrink-0 overflow-hidden rounded-full sm:h-24 sm:w-24" letterClass="text-4xl" />
          <div className="min-w-0 flex-1">
            <h3 id={`bio-${member.id}`} className="text-xl font-bold text-paper sm:text-2xl">
              {member.name}
            </h3>
            {showRole && <p className="mt-1 font-semibold text-leaf">{member.role}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-full text-muted hover:bg-surface-2 hover:text-paper"
          >
            <X size={20} weight="bold" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="space-y-4 text-base leading-relaxed text-muted">
            {paragraphs(member.bio).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {member.link && (
            <div className="mt-6">
              <ProfileLink href={member.link} />
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default function TeamMemberCard({ member }) {
  const [open, setOpen] = useState(false)
  const bio = String(member.bio || '').trim()
  const long = bio.length > SHORT_BIO || paragraphs(bio).length > 1
  const showRole = member.role && member.role !== member.name
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white text-center shadow-[0_10px_34px_rgba(6,39,95,0.12)]">
      <Photo member={member} sizes="320px" max={640} className="aspect-square w-full" letterClass="text-7xl" />
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold text-paper">{member.name}</h3>
        {showRole && <p className="mt-1 font-semibold text-leaf">{member.role}</p>}
        {bio && <p className={`mt-3 text-sm leading-relaxed text-muted ${long ? 'line-clamp-3' : ''}`}>{paragraphs(bio).join(' ')}</p>}
        {(long || member.link) && (
          <div className="mt-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-4">
            {long && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                className="rounded-full border-2 border-brand px-4 py-1.5 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
              >
                Read full bio
              </button>
            )}
            {member.link && <ProfileLink href={member.link} />}
          </div>
        )}
      </div>
      {open && <BioDialog member={member} onClose={() => setOpen(false)} />}
    </div>
  )
}
