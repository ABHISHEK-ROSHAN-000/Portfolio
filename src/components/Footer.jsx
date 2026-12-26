import React, { useEffect } from 'react'
import { HOME } from '../data/home.js'
import { WORDMARK_PATH } from '../data/svg.js'
import { Z } from '../lib/gl/context.js'
import ShuffleChars from './ShuffleChars.jsx'
import '../effects/artefakt-footer-logo.js'

const F = HOME.footer

export default function Footer() {
  useEffect(() => {
    window.dispatchEvent(new Event('resize'))
  }, [])

  const backToTop = () => {
    const lenis = Z.smoothScroll || window.lenis
    if (lenis) lenis.scrollTo(0, { duration: 1.4 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="footer relative flex items-end pb-margin max-xl:min-h-screen-mobile xl:h-screen">
      <c-ascii-logo className="fl" aria-hidden="true">
        <span className="fl-box">
          <canvas className="fl-cvs" />
          <svg className="fl-flat" viewBox="0 0 166 24" xmlns="http://www.w3.org/2000/svg">
            <path fill="#fff" d={WORDMARK_PATH} />
          </svg>
        </span>
      </c-ascii-logo>
      <div className="grid-w w-full">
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
          <div className="flex flex-col gap-y-5">
            <span className="w-6 h-6 bg-white" />
            <div className="flex flex-col items-start">
              <div>Get in touch</div>
              <a href={`mailto:${F.email}`} className="link-highlight">
                <ShuffleChars text={F.email} />
              </a>
            </div>
          </div>
        </div>
        <div className="col-span-full md:col-start-8 lg:col-start-9 xl:col-start-10 md:col-end-13 flex md:justify-end max-md:mt-10">
          <div className="max-md:w-full flex md:flex-col max-md:items-center max-md:gap-x-10 md:gap-y-5">
            <span className="w-6 h-6 bg-white" />
            <div className="flex md:flex-col max-md:flex-row-reverse max-md:justify-between items-start flex-1">
              <a href={F.legals} className="link-highlight">
                <ShuffleChars text="Legals" />
              </a>
              <div className="footer-credits">
                <span>Website by</span>
                <a href={F.credits[2]} target="_blank" rel="noopener" className="link-highlight">
                  <ShuffleChars text={F.credits[1]} />
                </a>
                <span>&amp;</span>
                <a href={F.credits[5]} target="_blank" rel="noopener" className="link-highlight">
                  <ShuffleChars text={F.credits[4]} />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="col-span-full mt-10">
          <c-back-to-top
            className="back-to-top relative block w-full body-14 md:body-12 text-center py-5 bg-grey xl:hover:bg-blue cursor-pointer z-over-scanline"
            onClick={backToTop}
          >
            <ShuffleChars text={F.backToTop} />
          </c-back-to-top>
        </div>
      </div>
    </footer>
  )
}
