import React, { useEffect, useRef } from 'react'
import { HOME } from '../data/home.js'
import { asset } from '../lib/asset.js'
import { gsap, ScrollTrigger } from '../lib/gl/context.js'
import { mount as mountExpertiseGlobe } from '../effects/expertiseGlobe.js'
import { shuffleIn } from './Shuffle.jsx'
import { splitToChars } from './SplitChars.jsx'

const EX = HOME.expertise

export default function Expertise() {
  const rootRef = useRef(null)
  const globeRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const triggers = []
    const suptitle = root.querySelector('c-suptitle')
    if (suptitle) {
      const tl = gsap.timeline()
      tl.add(shuffleIn(suptitle.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
        .add(shuffleIn(suptitle.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
        .add(shuffleIn(suptitle.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
      triggers.push(ScrollTrigger.create({ trigger: suptitle, start: 'top 80%', once: true, animation: tl }))
    }
    const medium = root.querySelector('c-title[data-mode="medium"]')
    if (medium) {
      const words = [...medium.querySelectorAll('.word')]
      gsap.set(words, { opacity: 0 })
      const tl = gsap.timeline()
      tl.set(words, { opacity: 1, stagger: 0.03 }, 0.01)
      triggers.push(ScrollTrigger.create({ trigger: medium, start: 'top 70%', once: true, animation: tl }))
    }
    const wrapper = root.querySelector('.services-wrapper')
    if (wrapper) {
      const tl = gsap.timeline()
      const titles = [...wrapper.querySelectorAll('.services-title')]
      const contents = [...wrapper.querySelectorAll('.services-content')]
      titles.forEach((title, i) => {
        tl.add(shuffleIn(title, { stagger: 0.01, square: true }), 0.3 * i)
        tl.add(shuffleIn(contents[i], { stagger: 0.005 }), '<+=0.2')
      })
      triggers.push(ScrollTrigger.create({ trigger: wrapper, start: 'top 80%', once: true, animation: tl }))
    }
    return () => triggers.forEach(t => t.kill())
  }, [])

  useEffect(() => {
    const el = globeRef.current
    if (!el) return
    let cancelled = false
    let destroy = null
    let io = null
    const boot = async () => {
      if (cancelled || destroy) return
      try {
        const d = await mountExpertiseGlobe(el, {
          base: '/ref/wp-content/themes/gl/public/expertise-globe/',
          v: EX.globe.v,
          works: EX.globe.works,
        })
        if (cancelled) d?.()
        else destroy = d
      } catch (e) {
        console.warn('expertise globe:', e)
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
        io?.disconnect()
        boot()
      }, 4500)
    }
    return () => {
      cancelled = true
      clearTimeout(timer)
      io?.disconnect()
      destroy?.()
    }
  }, [])

  return (
    <c-services className="services block mt-80 md:mt-100" ref={rootRef}>
      <c-suptitle className="suptitle relative flex justify-between px-margin">
        <div data-from="end" data-square="true" className="shuffle suptitle-left flex gap-x-10 items-center">
          <span className="square w-6 h-6 bg-white -mt-2" />
          <span>{splitToChars(EX.left)}</span>
        </div>
        <div data-from="center" className="shuffle suptitle-middle md:absolute-center">{splitToChars(EX.index)}</div>
        <div data-from="start" data-square="true" className="shuffle suptitle-right max-md:hidden">{splitToChars(EX.right)}</div>
      </c-suptitle>
      <c-title data-mode="medium">
        <h2 className="medium-title heading-xs md:heading-s xl:heading-m mt-80 md:mt-100 px-margin">
          {EX.title.split(' ').map((word, i) => (
            <React.Fragment key={i}>
              <span className="word">{word}</span>{i < EX.title.split(' ').length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </h2>
      </c-title>
      <div className="grid-w content-start mt-40 md:mt-100">
        <div className="services-wrapper col-span-full md:col-span-8 xl:col-span-5 flex flex-col gap-y-30 md:gap-y-50">
          {EX.services.map(service => (
            <div key={service.index} className="w-full grid grid-cols-8 xl:grid-cols-5 gap-x-gutter gap-y-15">
              <div className="services-title shuffle col-span-full md:col-span-3 xl:col-span-2 max-md:flex max-md:justify-between">
                <div>{splitToChars(service.title)}</div>
                <div>{service.index}</div>
              </div>
              <div className="services-content col-span-full md:col-span-5 xl:col-span-3 text-white/52">
                {service.content.map((line, i) => (
                  <React.Fragment key={i}>
                    {splitToChars(line)}{i < service.content.length - 1 ? <br /> : null}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="col-span-full md:col-start-10 md:col-end-13 max-md:mb-30 max-md:order-first flex items-end">
          <div className="relative w-full h-0 pt-[100%] md:pt-[113%]">
            <c-expertise-globe
              ref={globeRef}
              className="absolute-full"
              data-base={asset(EX.globe.base)}
              data-v={EX.globe.v}
              data-works={EX.globe.works}
            >
              <div className="eg-fallback absolute-full">
                <div className="media relative w-full h-full">
                  <video
                    data-src={asset(EX.globe.fallbackVideo)}
                    src={asset(EX.globe.fallbackVideo)}
                    poster={asset(EX.globe.fallbackPoster)}
                    data-poster={asset(EX.globe.fallbackPoster)}
                    preload="metadata"
                    type="video"
                    muted
                    loop
                    playsInline
                    autoPlay
                    className="lazy absolute-full object-cover"
                  />
                </div>
              </div>
            </c-expertise-globe>
          </div>
        </div>
      </div>
    </c-services>
  )
}
