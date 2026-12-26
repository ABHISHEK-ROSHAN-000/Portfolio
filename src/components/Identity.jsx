import React, { useEffect, useRef } from 'react'
import { HOME } from '../data/home.js'
import { asset } from '../lib/asset.js'
import { gsap, ScrollTrigger } from '../lib/gl/context.js'
import { mount as mountIdentityRoom } from '../effects/identityRoom.js'
import { shuffleIn } from './Shuffle.jsx'
import { splitToChars } from './SplitChars.jsx'

const ID = HOME.identity

export default function Identity() {
  const rootRef = useRef(null)
  const roomRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const triggers = []
    const titles = [...root.querySelectorAll('c-title')]
    titles.forEach(title => {
      const lines = [...title.querySelectorAll('.line')]
      gsap.set(lines, { opacity: 0 })
      const tl = gsap.timeline()
      lines.forEach((line, i) => {
        gsap.set(line, { yPercent: 50, scaleY: 3, transformOrigin: 'top' })
        tl.to(line, { yPercent: 0, scaleY: 1, ease: 'gl.fastInOut', duration: 0.8 }, 0.1 * i)
          .set(line, { opacity: 1 }, '<10%')
          .set(line, { opacity: 0 }, '<0.1')
          .set(line, { opacity: 1 }, '<0.07')
      })
      triggers.push(ScrollTrigger.create({ trigger: title, start: 'top 70%', once: true, animation: tl }))
    })
    const suptitle = root.querySelector('c-suptitle')
    if (suptitle) {
      const tl = gsap.timeline()
      tl.add(shuffleIn(suptitle.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
        .add(shuffleIn(suptitle.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
        .add(shuffleIn(suptitle.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
      triggers.push(ScrollTrigger.create({ trigger: suptitle, start: 'top 80%', once: true, animation: tl }))
    }
    const tag = root.querySelector('.identity-tag')
    if (tag) {
      const tl = shuffleIn(tag, { stagger: 0.01 })
      triggers.push(ScrollTrigger.create({ trigger: tag, start: 'top 80%', once: true, animation: tl }))
    }
    return () => triggers.forEach(t => t.kill())
  }, [])

  useEffect(() => {
    const el = roomRef.current
    if (!el) return
    let destroy = null
    let io = null
    const boot = () => {
      if (destroy) return
      try {
        const d = mountIdentityRoom(el.querySelector('.t-stage'), {
          base: asset(ID.base),
          v: ID.v,
        })
        if (d) destroy = d
        else el.querySelector('.t-stage')?.classList.add('is-fallback')
      } catch {
        el.querySelector('.t-stage')?.classList.add('is-fallback')
      }
    }
    io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        io.disconnect()
        boot()
      }
    }, { rootMargin: '1000px 0px' })
    io.observe(el)
    const idleBoot = !matchMedia('(pointer: coarse)').matches
    let timer = 0
    if (idleBoot) {
      timer = setTimeout(() => {
        io.disconnect()
        boot()
      }, 700)
    }
    return () => {
      clearTimeout(timer)
      io.disconnect()
      destroy?.()
    }
  }, [])

  return (
    <section id="identity" className="identity my-80 md:my-100" ref={rootRef}>
      <div className="mb-80 md:mb-100">
        <c-suptitle className="suptitle relative flex justify-between px-margin">
          <div data-from="end" data-square="true" className="shuffle suptitle-left flex gap-x-10 items-center">
            <span className="square w-6 h-6 bg-white -mt-2" />
            <span>{splitToChars(ID.left)}</span>
          </div>
          <div data-from="center" className="shuffle suptitle-middle md:absolute-center">{splitToChars(ID.index)}</div>
          <div data-from="start" data-square="true" className="shuffle suptitle-right max-md:hidden">{splitToChars(ID.right)}</div>
        </c-suptitle>
      </div>
      <div className="w-full px-margin">
        <c-title className="about-title heading-s md:heading-m lg:heading-l xl:heading-xxl">
          <div className="line-w">
            <span className="line">
              <span>
                <span className="lg:mr-70 xl:mr-117">{ID.titleLines[0][0]}</span>
                <span>{ID.titleLines[0][1]}</span>
              </span>
              <span>{ID.titleLines[1][0]}</span>
            </span>
          </div>
        </c-title>
        <div className="grid grid-cols-12 gap-x-gutter items-end">
          <c-title className="col-span-full md:col-span-9 lg:col-span-10 heading-s md:heading-m lg:heading-l xl:heading-xxl">
            <div className="line-w">
              <span className="line">{'developer'}</span>
            </div>
          </c-title>
          <c-shuffle className="identity-tag col-span-full md:col-span-3 lg:col-span-2 flex md:justify-end max-md:mt-10 md:mb-2 lg:mb-8">
            <div>{splitToChars(ID.tag)}</div>
          </c-shuffle>
        </div>
      </div>

      <c-identity-room
        ref={roomRef}
        className="relative block w-full px-margin mt-20 md:mt-10"
        data-base={asset(ID.base)}
        data-v={ID.v}
      >
        <div className="relative w-full h-0 pt-[100%] md:pt-[56.25%]">
          <div className="t-stage">
            <picture className="t-poster">
              <source media="(max-width: 767px)" srcSet={asset(ID.poster1x1)} width="1080" height="1080" />
              <img src={asset(ID.poster16x9)} width="1920" height="1080" alt={ID.alt} loading="lazy" decoding="async" />
            </picture>
            <canvas className="t-net" aria-hidden="true" />
            <div className="t-credit" aria-live="polite" />
          </div>
        </div>
      </c-identity-room>
    </section>
  )
}
