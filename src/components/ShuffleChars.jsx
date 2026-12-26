import React, { useEffect, useRef } from 'react'

const SCRAMBLE = ['!', '@', '#', '$', '%', '&', '*', 'F', 'K', 'T', '_']

export default function ShuffleChars({ text, className = '', as: Tag = 'span' }) {
  const ref = useRef(null)
  const words = text.split(' ')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chars = [...el.querySelectorAll('.char')]
    const originals = chars.map(c => c.textContent)
    let active = -1
    let restoreTimer = 0

    const restore = idx => {
      if (idx < 0) return
      chars[idx].textContent = originals[idx]
      chars[idx].style.opacity = '1'
    }

    const onMove = e => {
      if (Z_isMobile()) return
      const char = e.target.closest?.('.char')
      const idx = char ? chars.indexOf(char) : -1
      if (idx < 0 || idx === active) return
      restore(active)
      active = idx
      clearTimeout(restoreTimer)
      let step = 0
      const cycle = () => {
        if (active !== idx) return
        chars[idx].textContent = SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]
        chars[idx].style.opacity = '1'
        if (++step < 5) restoreTimer = setTimeout(cycle, 30)
        else restoreTimer = setTimeout(() => restore(idx), 30)
      }
      cycle()
    }
    const onLeave = () => {
      clearTimeout(restoreTimer)
      restore(active)
      active = -1
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
      clearTimeout(restoreTimer)
    }
  }, [text])

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="word">
            {[...word].map((ch, ci) => (
              <span className="char" key={ci}>{ch}</span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  )
}

function Z_isMobile() {
  return window.innerWidth < 1200
}
