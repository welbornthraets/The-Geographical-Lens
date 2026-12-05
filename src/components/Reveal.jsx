import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'

// Shared observer: one IntersectionObserver for every revealed element.
let observer
const callbacks = new WeakMap()

function observe(el, cb) {
  if (typeof IntersectionObserver === 'undefined') {
    cb()
    return () => {}
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            callbacks.get(entry.target)?.()
            observer.unobserve(entry.target)
            callbacks.delete(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
  }
  callbacks.set(el, cb)
  observer.observe(el)
  return () => {
    observer.unobserve(el)
    callbacks.delete(el)
  }
}

function useReveal() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Anything already on screen at mount shows immediately.
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setVisible(true)
      return
    }
    return observe(el, () => setVisible(true))
  }, [])

  return [ref, visible]
}

export default function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const [ref, visible] = useReveal()
  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? { '--reveal-delay': `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  )
}

// Reveals each child in turn once the group scrolls into view.
export function Stagger({ children, className = '', gap = 0.07 }) {
  const [ref, visible] = useReveal()
  let i = 0
  return (
    <div ref={ref} className={className}>
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child
        const index = i++
        return cloneElement(child, { visible, delay: Math.min(index, 8) * gap })
      })}
    </div>
  )
}

export function StaggerItem({ children, className = '', visible = true, delay = 0 }) {
  return (
    <div
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? { '--reveal-delay': `${delay}s` } : undefined}
    >
      {children}
    </div>
  )
}
