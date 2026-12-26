import React, { useEffect, useRef } from 'react'
import { HOME } from '../data/home.js'
import { shuffleIn } from './Shuffle.jsx'
import { splitToChars } from './SplitChars.jsx'

export default function Hero() {
  const rootRef = useRef(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const title = el.querySelector('.hero-title')
    const content = el.querySelector('.hero-content')
    const tl = shuffleIn(title, { stagger: 0.01, delay: 0.4 })
    tl.add(shuffleIn(content, { stagger: 0.01, delay: 0.45 }), 0.05)
    return () => tl.kill()
  }, [])

  return (
    <c-hero ref={rootRef} className="relative block px-margin py-40 h-screen-mobile xl:h-screen">
      <c-logo data-id="hero" cid="hero" data-model="artefakt" className="absolute-full block pointer-events-none" />
      <div className="grid-w absolute bottom-margin left-0">
        <div className="hero-title shuffle col-span-3 xl:col-span-2">
          {splitToChars(HOME.hero.title[0])}<br />
          {splitToChars(HOME.hero.title[1])}
        </div>

        <h1 className="hero-content shuffle col-span-full md:col-start-5 lg:col-start-7 xl:col-start-8 md:col-end-13 max-md:mt-10">
          <p>{splitToChars(HOME.hero.content)}</p>
        </h1>
      </div>
    </c-hero>
  )
}
