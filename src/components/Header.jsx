import React, { useState, useEffect } from 'react'
import { HOME } from '../data/home.js'
import { WORDMARK_PATH } from '../data/svg.js'
import { fadeNavigate } from '../lib/nav.js'
import { basePath } from '../lib/asset.js'

const HOME_HREF = basePath
const WORK_HREF = basePath + '#works'
const ABOUT_HREF = basePath + 'about/'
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
          <a href={HOME_HREF} onClick={e => fadeNavigate(e, HOME_HREF)} aria-label="Home" className="header-logo svg-wrapper flex w-150 md:w-165">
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
            <a className="header-link link-highlight header-item" href={WORK_HREF} onClick={e => fadeNavigate(e, WORK_HREF)}>
              <ShuffleChars text={HOME.header.pages[0]} />
            </a>
            <a className="header-link link-highlight header-item" href={ABOUT_HREF} onClick={e => fadeNavigate(e, ABOUT_HREF)}>
              <ShuffleChars text={HOME.header.pages[1]} />
            </a>
          </div>
        </div>
        <div className="col-span-3 flex flex-col gap-y-5 items-start max-xl:hidden">
          <a className="link-highlight header-item" href={HOME.header.socials[0].href} target="_blank" rel="noopener">
            <ShuffleChars text={HOME.header.socials[0].label} />
          </a>
          <a className="link-highlight header-item" href={HOME.header.socials[1].href}>
            <ShuffleChars text={HOME.header.socials[1].label} />
          </a>
        </div>
        <div className="col-span-2 flex justify-end max-xl:hidden">
          <div className="flex flex-col gap-y-5">
            <div className="header-item">{HOME.header.studio[0]}</div>
            <div className="header-item">{HOME.header.studio[1]}</div>
          </div>
        </div>
      </div>
      <div
        className={`header-menu fixed top-0 left-0 w-full h-screen-mobile bg-black/80 backdrop-blur-[50px] -z-1 opacity-0 invisible xl:hidden ${
          open ? 'a !opacity-100 !visible' : ''
        }`}
      >
        <div className="flex flex-col items-start gap-y-20 absolute left-0 top-1/2 w-full heading-s px-margin -translate-y-1/2">
          <a href={HOME_HREF} onClick={e => { setOpen(false); fadeNavigate(e, HOME_HREF) }}>Home</a>
          <a href={WORK_HREF} onClick={e => { setOpen(false); fadeNavigate(e, WORK_HREF) }}>Work</a>
          <a href={ABOUT_HREF} onClick={e => { setOpen(false); fadeNavigate(e, ABOUT_HREF) }}>About</a>
          <a href={HOME.header.socials[1].href} onClick={() => setOpen(false)}>Contact</a>
        </div>
        <div className="absolute bottom-margin left-0 w-full flex justify-between px-margin">
          <div className="flex flex-col items-start gap-y-5">
            <a className="link-highlight" href={HOME.header.socials[0].href} target="_blank" rel="noopener">GitHub</a>
            <a className="link-highlight" href={HOME.header.socials[1].href}>{HOME.header.socials[1].label}</a>
          </div>
          <a href={HOME.header.socials[1].href} className="flex gap-x-10 items-center px-12 pt-8 pb-7 bg-white/16 backdrop-blur-[20px]">
            <div className="body-14">&gt; Contact us</div>
          </a>
        </div>
      </div>
    </header>
  )
}
