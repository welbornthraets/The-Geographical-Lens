import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const MERIDIAN_COUNT = 9
const LATITUDES = [-60, -30, 0, 30, 60]

export default function Globe({ size = 640, className = '' }) {
  const reduce = useReducedMotion()
  const wrapperRef = useRef(null)
  const [measured, setMeasured] = useState(size)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width
      if (width) setMeasured(width)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const meridians = Array.from({ length: MERIDIAN_COUNT }, (_, i) => (180 / MERIDIAN_COUNT) * i)

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: measured * 2.4 }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: 'rotateX(-12deg)',
        }}
      >
        <div
          className={reduce ? '' : 'animate-[globe-spin_60s_linear_infinite]'}
          style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 36% 30%, rgba(51,225,200,0.14), rgba(51,225,200,0) 62%)',
            }}
          />

          {meridians.map((deg) => (
            <div
              key={deg}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: '1px solid rgba(51,225,200,0.22)',
                transform: `rotateY(${deg}deg)`,
              }}
            />
          ))}

          {LATITUDES.map((lat) => {
            const rad = (lat * Math.PI) / 180
            const scale = Math.cos(rad)
            const offset = Math.sin(rad) * (measured / 2)
            return (
              <div
                key={lat}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  border:
                    lat === 0
                      ? '1px solid rgba(51,225,200,0.42)'
                      : '1px solid rgba(224,141,60,0.18)',
                  transform: `rotateX(90deg) translateZ(${offset}px) scale(${scale})`,
                }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
