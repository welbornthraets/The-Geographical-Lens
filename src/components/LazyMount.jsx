import { useEffect, useRef, useState } from 'react'

// Renders `children` only once the placeholder is close to the viewport, so
// heavy widgets (the Leaflet map, its tiles) don't load until needed.
export default function LazyMount({ children, placeholder = null, rootMargin = '400px', className = '' }) {
  const ref = useRef(null)
  const [show, setShow] = useState(typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (show || !ref.current) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true)
          io.disconnect()
        }
      },
      { rootMargin },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [show, rootMargin])

  if (show) return children
  return (
    <div ref={ref} className={className}>
      {placeholder}
    </div>
  )
}
