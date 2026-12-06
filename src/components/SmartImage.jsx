import { responsive, fallBack } from '../lib/imageCdn'

// <img> for uploaded photos: sized for the screen, lazy, and decoded off the
// main thread. Pass `priority` for the first image people see.
export default function SmartImage({ src, sizes, max, priority = false, alt = '', ...rest }) {
  if (!src) return null
  const r = responsive(src, { sizes, max })
  return (
    <img
      {...rest}
      src={r.src}
      srcSet={r.srcSet}
      sizes={r.srcSet ? r.sizes : undefined}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onError={(e) => fallBack(e.currentTarget, src)}
    />
  )
}
