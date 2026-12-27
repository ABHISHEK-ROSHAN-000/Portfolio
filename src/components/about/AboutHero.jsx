import React, { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, Z } from '../../lib/gl/context.js'
import { shuffleIn } from '../Shuffle.jsx'
import { ABOUT } from '../../data/about.js'
import { useLogo } from '../../effects/about-logo.js'

export default function AboutHero() {
  const root = useRef(null)
  const title = useRef(null)
  const content = useRef(null)
  useLogo(root, 'aboutHero', 'a')

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = title.current?.querySelectorAll('.word') || []
      gsap.set(words, { yPercent: 105, autoAlpha: 0 })
      const tl = gsap.timeline({ delay: Z.isLoaded ? 0 : 0.4 })
      tl.to(words, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: 'gl.outExpo', stagger: 0.05 })
      tl.add(shuffleIn(content.current, { stagger: 0.007, square: false }), 0.3)
    }, root)
    return () => ctx.revert()
  }, [])

  const splitWords = text =>
    [...text.matchAll(/\S+/g)].map((m, i) => (
      <span className="word inline-block overflow-hidden" key={i}>
        <span className="inline-block">{m[0]}</span>
      </span>
    ))

  return (
    <c-about-hero
      ref={root}
      className="relative grid-w content-end gap-y-20 pt-200 pb-margin min-h-screen-mobile xl:min-h-screen"
    >
      <c-logo
        data-id="aboutHero"
        cid="aboutHero"
        data-model="a"
        className="absolute-full block pointer-events-none"
      />
      <h1 ref={content} className="about-hero-content col-span-full md:col-span-5 lg:col-span-4 xl:col-span-3 flex items-end">
        <p>{ABOUT.hero.content}</p>
      </h1>
      <div
        ref={title}
        className="about-hero-title col-span-full max-md:order-first md:max-xl:absolute md:max-xl:bottom-10 md:max-xl:left-0 flex max-xl:flex-col xl:justify-end items-end font-heading max-xl:text-[12vw] md:max-xl:text-[12.3vw] max-xl:leading-[100%] max-xl:-tracking-[0.3rem] xl:col-start-5  xl:col-end-13 xl:heading-xl xl:-mb-7 pointer-events-none z-1"
      >
        {ABOUT.hero.title.map((line, i) => (
          <span key={i} style={i < ABOUT.hero.title.length - 1 ? { marginRight: '0.18em' } : undefined}>
            {splitWords(line)}
          </span>
        ))}
      </div>
    </c-about-hero>
  )
}
