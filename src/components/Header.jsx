import React, { useState, useEffect } from 'react'
import { HOME } from '../data/home.js'
import { WORDMARK_PATH } from '../data/svg.js'
import ShuffleChars from './ShuffleChars.jsx'

export default function Header() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="header fixed top-margin left-0 w-full text-white z-header xl:mix-blend-difference">
      <div className="grid-w w-full">
        <div className="col-span-3 md:col-span-6 xl:col-span-4 flex items-center">
          <a href="https://artefakt.mov" aria-label="Home" className="header-logo svg-wrapper flex w-150 md:w-165">
            <svg width="166" height="24" viewBox="0 0 166 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d={WORDMARK_PATH} fill="currentColor" />
            </svg>
          </a>
        </div>
        <div className="col-span-3 md:col-span-6 flex justify-end items-center xl:hidden">
          <div
            className="header-toggler flex gap-x-8 px-12 pt-8 pb-7 body-14 bg-white/16 backdrop-blur-[20px] cursor-pointer"
            onClick={() => setOpen(v => !v)}
            role="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span>:/</span>
            <span className="header-toggler-text group">
              <span className={open ? 'hidden' : ''}>Menu</span>
              <span className={open ? '' : 'hidden'}>Close</span>
            </span>
          </div>
        </div>
        <div className="col-span-3 header-pages max-xl:hidden">
          <div className="flex flex-col gap-y-5 items-start">
            <a className="header-link link-highlight header-item" href="https://artefakt.mov/works/">
              <ShuffleChars text="Works" />
            </a>
            <a className="header-link link-highlight header-item" href="https://artefakt.mov/about/">
              <ShuffleChars text="About" />
            </a>
          </div>
        </div>
        <div className="col-span-3 flex flex-col gap-y-5 items-start max-xl:hidden">
          <a className="link-highlight header-item" href="https://instagram.com/artefakt.mov" target="_blank" rel="noopener">
            <ShuffleChars text="Instagram" />
          </a>
          <a className="link-highlight header-item" href="mailto:info@artefakt.mov">
            <ShuffleChars text="info@artefakt.mov" />
          </a>
        </div>
        <div className="col-span-2 flex justify-end max-xl:hidden">
          <div className="flex flex-col gap-y-5">
            <div className="header-item">Production studio</div>
            <div className="header-item">Frankfurt / Berlin</div>
          </div>
        </div>
      </div>
      <div
        className={`header-menu fixed top-0 left-0 w-full h-screen-mobile bg-black/80 backdrop-blur-[50px] -z-1 opacity-0 invisible xl:hidden ${
          open ? 'a !opacity-100 !visible' : ''
        }`}
      >
        <div className="flex flex-col items-start gap-y-20 absolute left-0 top-1/2 w-full heading-s px-margin -translate-y-1/2">
          <a href="https://artefakt.mov" onClick={() => setOpen(false)}>Home</a>
          <a href="https://artefakt.mov/works/" onClick={() => setOpen(false)}>Works</a>
          <a href="https://artefakt.mov/about/" onClick={() => setOpen(false)}>About</a>
        </div>
        <div className="absolute bottom-margin left-0 w-full flex justify-between px-margin">
          <div className="flex flex-col items-start gap-y-5">
            <a className="link-highlight" href="https://instagram.com/artefakt.mov" target="_blank" rel="noopener">Instagram</a>
            <a className="link-highlight" href="mailto:info@artefakt.mov">info@artefakt.mov</a>
          </div>
          <a href="mailto:info@artefakt.mov" className="flex gap-x-10 items-center px-12 pt-8 pb-7 bg-white/16 backdrop-blur-[20px]">
            <div className="body-14">&gt; Contact us</div>
          </a>
        </div>
      </div>
    </header>
  )
}
