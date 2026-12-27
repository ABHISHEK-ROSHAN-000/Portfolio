import React, { useEffect, useRef } from 'react'
import { HOME } from '../data/home.js'
import { asset } from '../lib/asset.js'
import { gsap, ScrollTrigger } from '../lib/gl/context.js'
import ShuffleChars from './ShuffleChars.jsx'
import { shuffleIn } from './Shuffle.jsx'
import { splitToChars } from './SplitChars.jsx'

const F = HOME.footer

export default function Footer({ index = F.index }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      const suptitle = el.querySelector('c-suptitle')
      if (suptitle) {
        const tl = gsap.timeline()
        tl.add(shuffleIn(suptitle.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
          .add(shuffleIn(suptitle.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
          .add(shuffleIn(suptitle.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
        ScrollTrigger.create({ trigger: suptitle, start: 'top 80%', once: true, animation: tl })
      }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduce) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'top 15%',
            scrub: 1,
          },
        })
        tl.fromTo('.footer-hand-left', { xPercent: -110, yPercent: 18 }, { xPercent: 0, yPercent: 0, ease: 'none' }, 0)
          .fromTo('.footer-hand-right', { xPercent: 110, yPercent: 18 }, { xPercent: 0, yPercent: 0, ease: 'none' }, 0)
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <footer id="contact" ref={root} className="footer relative w-full">
      <c-suptitle className="suptitle relative flex justify-between px-margin">
        <div data-from="end" data-square="true" className="shuffle suptitle-left flex gap-x-10 items-center">
          <span className="square w-6 h-6 bg-white -mt-2" />
          <span>{splitToChars(F.left)}</span>
        </div>
        <div data-from="center" className="shuffle suptitle-middle md:absolute-center">{splitToChars(index)}</div>
        <div data-from="start" data-square="true" className="shuffle suptitle-right max-md:hidden">{splitToChars(F.email.toUpperCase())}</div>
      </c-suptitle>

      <div className="footer-hands" aria-hidden="true">
        <div className="footer-hand footer-hand-left">
          <img src={asset(F.leftHand)} alt="" loading="lazy" />
        </div>
        <div className="footer-hand footer-hand-right">
          <img src={asset(F.rightHand)} alt="" loading="lazy" />
        </div>
      </div>

      <h2 className="footer-headline heading-s xl:heading-xl px-margin">{F.headline}</h2>

      <div className="w-full px-margin mt-40 md:mt-50">
        <a
          href={`mailto:${F.email}`}
          className="relative block w-full body-14 md:body-12 text-center py-5 bg-grey xl:hover:bg-blue z-over-scanline"
        >
          <ShuffleChars text={F.contactCta} />
        </a>
      </div>

      <div className="grid-w w-full pb-margin mt-40 md:mt-50">
        <div className="col-span-3 md:col-span-4 lg:col-span-3 xl:col-span-2 max-md:-mr-10">
          <div className="flex gap-x-10 items-center">
            <span className="w-6 h-6 bg-white -mt-2" />
            <span>{F.company}</span>
          </div>
          <div>
            {F.addresses.map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i < F.addresses.length - 1 ? <br /> : null}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="col-span-3 md:col-start-5 md:col-end-8 lg:col-start-5 lg:col-end-7 flex flex-col max-md:items-end">
          <div className="flex gap-x-10 items-center -mt-2">
            <span className="w-6 h-6 bg-white shrink-0" />
            <div className="flex flex-col items-start">
              <div>Get in touch</div>
              <a href={`mailto:${F.email}`} className="link-highlight">
                <ShuffleChars text={F.email} />
              </a>
            </div>
          </div>
        </div>
        <div className="col-span-full md:col-start-8 lg:col-start-9 xl:col-start-10 md:col-end-13 flex md:justify-end max-md:mt-10">
          <div className="max-md:w-full flex flex-col max-md:items-center">
            <div className="flex gap-x-10 items-center -mt-2">
              <span className="w-6 h-6 bg-white shrink-0" />
              <div className="flex flex-col items-start">
                <a href={F.legals} target="_blank" rel="noopener" className="link-highlight">
                  <ShuffleChars text="GitHub" />
                </a>
                <div className="footer-credits">
                  <span>{F.credits[0]}</span>{' '}
                  <a href={F.credits[2]} target="_blank" rel="noopener" className="link-highlight">
                    <ShuffleChars text={F.credits[1]} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
