import { useSocialLinks } from '../lib/content'
import xIcon from '../social-icons/X.png'
import linkedinIcon from '../social-icons/Linkedin.png'
import youtubeIcon from '../social-icons/YouTube.png'
import githubIcon from '../social-icons/Github.png'
import tiktokIcon from '../social-icons/TikTok.png'
import instagramIcon from '../social-icons/Instagram.png'
import facebookIcon from '../social-icons/Facebook.png'

const PLATFORMS = [
  { key: 'facebook', label: 'Facebook', icon: facebookIcon },
  { key: 'twitter', label: 'X (Twitter)', icon: xIcon },
  { key: 'linkedin', label: 'LinkedIn', icon: linkedinIcon },
  { key: 'instagram', label: 'Instagram', icon: instagramIcon },
  { key: 'youtube', label: 'YouTube', icon: youtubeIcon },
  { key: 'tiktok', label: 'TikTok', icon: tiktokIcon },
  { key: 'github', label: 'GitHub', icon: githubIcon },
]

// Round social icons; only platforms with a link set in the admin Settings
// tab are shown.
export default function SocialLinks({ size = 'md', className = '' }) {
  const social = useSocialLinks()
  const active = PLATFORMS.filter((p) => social[p.key])
  if (active.length === 0) return null
  const box = size === 'sm' ? 'h-7 w-7 p-1' : 'h-10 w-10 p-2'
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {active.map(({ key, label, icon }) => (
        <a
          key={key}
          href={social[key]}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          title={label}
          className={`flex items-center justify-center overflow-hidden rounded-full bg-white ${box} hover:ring-2 hover:ring-leaf`}
        >
          <img src={icon} alt="" width="24" height="24" loading="lazy" className="h-full w-full object-contain" />
        </a>
      ))}
    </div>
  )
}
