import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle, PaperPlaneTilt, Warning } from '@phosphor-icons/react'
import Section, { PageHeader } from '../components/Section'
import { submitMessage } from '../lib/content'
import { isSupabaseConfigured } from '../lib/supabase'
import { PHOTOS } from '../data/photos'

const REASONS = ['Submit your research', 'Training enquiry', 'Press inquiry', 'General question', 'Something else']

export default function Contact() {
  // Links such as /contact?reason=Training enquiry&course=GL-T101 ... pre-fill the form.
  const [params] = useSearchParams()
  const [form, setForm] = useState(() => {
    const reason = REASONS.includes(params.get('reason')) ? params.get('reason') : REASONS[0]
    const course = params.get('course')
    return {
      name: '',
      email: '',
      reason,
      message: course ? `I would like to register interest in ${course}.\n\n` : '',
    }
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Message should be at least 10 characters.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setStatus('sending')
    try {
      if (isSupabaseConfigured) {
        await submitMessage({
          name: form.name.trim(),
          email: form.email.trim(),
          reason: form.reason,
          body: form.message.trim(),
        })
      } else {
        await new Promise((r) => setTimeout(r, 900))
      }
      setStatus('sent')
    } catch {
      setErrors({ form: 'Something went wrong sending your message. Please try again.' })
      setStatus('idle')
    }
  }

  return (
    // Contact keeps the Fraunces + Inter pairing (see .font-classic in index.css)
    <div className="font-classic">
      <PageHeader photo={PHOTOS.makerereLawn} eyebrow="Contact" title="Get in touch">
        Researcher with a study we should cover? Journalist on deadline? Just curious about a finding? Send us a
        note.
      </PageHeader>

      <Section className="py-12 sm:py-16">
      <div className="grid gap-12 md:grid-cols-[1.3fr_0.7fr]">
      <div className="max-w-xl">
        {status === 'sent' ? (
          <div className="flex items-start gap-4 rounded-md border border-scan/40 bg-scan/5 p-8">
            <CheckCircle size={28} weight="fill" className="mt-0.5 shrink-0 text-scan" />
            <div>
              <h2 className="font-display text-xl text-paper">Message received</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Thanks, {form.name.split(' ')[0] || 'friend'}. We read every message and reply
                within a few days.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div>
              <label htmlFor="name" className="text-sm font-semibold text-paper">
                Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-base text-paper outline-none focus:border-scan focus:shadow-[0_0_0_3px_rgba(11,106,115,0.15)]"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="mt-1.5 text-xs text-earth">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="text-sm font-semibold text-paper">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-base text-paper outline-none focus:border-scan focus:shadow-[0_0_0_3px_rgba(11,106,115,0.15)]"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-earth">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reason" className="text-sm font-semibold text-paper">
                Reason for contact
              </label>
              <select
                id="reason"
                value={form.reason}
                onChange={(e) => update('reason', e.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-base text-paper outline-none focus:border-scan focus:shadow-[0_0_0_3px_rgba(11,106,115,0.15)]"
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="message" className="text-sm font-semibold text-paper">
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                className="mt-2 w-full resize-none rounded-xl border border-line bg-surface px-4 py-3.5 text-base text-paper outline-none focus:border-scan focus:shadow-[0_0_0_3px_rgba(11,106,115,0.15)]"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
              />
              {errors.message && (
                <p id="message-error" className="mt-1.5 text-xs text-earth">
                  {errors.message}
                </p>
              )}
            </div>

            {errors.form && (
              <div className="flex items-start gap-2 rounded-xl border border-earth/40 bg-earth/5 p-3">
                <Warning size={16} className="mt-0.5 shrink-0 text-earth" />
                <p className="text-xs text-muted">{errors.form}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="mt-2 inline-flex w-fit items-center justify-center gap-2 rounded-full bg-leaf px-7 py-3.5 text-sm font-semibold text-white hover:bg-scan disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'sending' ? 'Sending…' : 'Send message'}
              {status !== 'sending' && <PaperPlaneTilt size={16} weight="bold" />}
            </button>
          </form>
        )}
      </div>

      <aside className="flex flex-col gap-8 md:border-l md:border-line md:pl-10">
        <div>
          <h2 className="kicker text-muted-2">Email us directly</h2>
          <a
            href="mailto:hey.geographicalllens@protonmail.com"
            className="mt-3 block break-all font-display text-lg text-paper hover:text-scan"
          >
            hey.geographicalllens@protonmail.com
          </a>
        </div>
        <div>
          <h2 className="kicker text-muted-2">Submitting research?</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Include the paper's title, journal, and a link or DOI. We credit every study in full and link back to
            the original.
          </p>
        </div>
        <div>
          <h2 className="kicker text-muted-2">Response time</h2>
          <p className="mt-3 leading-relaxed text-muted">We read every message and reply within a few days.</p>
        </div>
      </aside>
      </div>
      </Section>
    </div>
  )
}
