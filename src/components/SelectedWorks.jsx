import React, { useEffect, useRef, useState } from 'react'
import { HOME } from '../data/home.js'
import { asset } from '../lib/asset.js'
import { Z, gsap, ScrollTrigger } from '../lib/gl/context.js'
import { shuffleIn } from './Shuffle.jsx'
import { splitToChars } from './SplitChars.jsx'

const WORKS = HOME.works.selectedWorks
const COMPACT_HEIGHT = 70
const EXPANDED_HEIGHT = 230

export default function SelectedWorks() {
  const rootRef = useRef(null)
  const activeRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(-1)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const rows = [...root.querySelectorAll('.works-row')]

    if (Z.isMobile) {
      const suptitle = root.querySelector('c-suptitle')
      if (!suptitle) return
      const tl = gsap.timeline()
      tl.add(shuffleIn(suptitle.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
        .add(shuffleIn(suptitle.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
        .add(shuffleIn(suptitle.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
      const st = ScrollTrigger.create({ trigger: suptitle, start: 'top 80%', once: true, animation: tl })
      return () => {
        st.kill()
        tl.kill()
      }
    }

    const expand = row => {
      if (activeRef.current === row) return
      if (activeRef.current) collapse(activeRef.current)
      activeRef.current = row
      setActiveIndex(rows.indexOf(row))
      row.classList.add('a')
      const thumb = row.querySelector('.works-row-thumb')
      const title = row.querySelector('.works-row-title')
      const shift = thumb ? thumb.offsetWidth + 11 : 0
      gsap.to(row, { height: EXPANDED_HEIGHT, duration: 0.55, ease: 'expo.out', overwrite: 'auto' })
      gsap.to(title, { x: shift, duration: 0.55, ease: 'expo.out', overwrite: 'auto' })
      gsap.fromTo(
        thumb,
        { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' },
        { autoAlpha: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'expo.out', overwrite: 'auto' },
      )
    }

    const collapse = row => {
      if (!row) return
      row.classList.remove('a')
      const thumb = row.querySelector('.works-row-thumb')
      const title = row.querySelector('.works-row-title')
      gsap.to(row, { height: COMPACT_HEIGHT, duration: 0.45, ease: 'expo.out', overwrite: 'auto' })
      gsap.to(title, { x: 0, duration: 0.45, ease: 'expo.out', overwrite: 'auto' })
      gsap.to(thumb, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)', duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
    }

    const cleanup = rows.map(row => {
      const onEnter = () => expand(row)
      const onLeave = () => {
        if (activeRef.current === row) {
          activeRef.current = null
          setActiveIndex(-1)
          collapse(row)
        }
      }
      row.addEventListener('mouseenter', onEnter)
      row.addEventListener('mouseleave', onLeave)
      row.addEventListener('focusin', onEnter)
      row.addEventListener('focusout', onLeave)
      return () => {
        row.removeEventListener('mouseenter', onEnter)
        row.removeEventListener('mouseleave', onLeave)
        row.removeEventListener('focusin', onEnter)
        row.removeEventListener('focusout', onLeave)
      }
    })

    const suptitle = root.querySelector('c-suptitle')
    let tl = null
    let st = null
    if (suptitle) {
      tl = gsap.timeline()
      tl.add(shuffleIn(suptitle.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
        .add(shuffleIn(suptitle.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
        .add(shuffleIn(suptitle.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
      st = ScrollTrigger.create({ trigger: suptitle, start: 'top 80%', once: true, animation: tl })
    }

    return () => {
      cleanup.forEach(fn => fn())
      st?.kill()
      tl?.kill()
    }
  }, [])

  return (
    <c-works id="works" ref={rootRef} className="works block w-full mt-80 md:mt-100 z-1">
      <c-suptitle className="suptitle relative flex justify-between px-margin">
        <div data-from="end" data-square="true" className="shuffle suptitle-left flex gap-x-10 items-center">
          <span className="square w-6 h-6 bg-white -mt-2" />
          <span>{splitToChars(HOME.works.left)}</span>
        </div>
        <div data-from="center" className="shuffle suptitle-middle md:absolute-center">{splitToChars(HOME.works.index)}</div>
        <div data-from="start" data-square="true" className="shuffle suptitle-right max-md:hidden">{splitToChars(HOME.works.right)}</div>
      </c-suptitle>

      <div className="works-list mt-80 md:mt-100 w-full">
        <div className="works-head grid-w body-14 text-white/52 max-md:hidden">
          <div>Project</div>
          <div>Category</div>
          <div>Framework</div>
        </div>
        {WORKS.map((work, i) => (
          <a
            key={work.url}
            href={work.url}
            aria-label={work.label}
            className={`works-row grid-w relative w-full ${activeIndex === i ? 'a' : ''}`}
          >
            <div className="works-row-thumb">
              <div className="works-row-thumb-box w-full h-full bg-white p-5">
                <img src={asset(work.image)} alt={work.label} className="w-full h-full object-cover block" loading="lazy" />
              </div>
            </div>
            <div className="works-row-title flex items-baseline gap-x-10 heading-xs whitespace-nowrap">
              <span>{work.title}</span>
              <span className="works-row-year body-14">./{work.date}</span>
            </div>
            <div className="works-row-category body-14 max-md:hidden">{work.category}</div>
            <div className="works-row-framework body-14 max-md:hidden">{work.framework}</div>
            <div className="works-row-live body-14 whitespace-nowrap">
              <span className="flex items-center gap-x-5">SEE LIVE ↗</span>
            </div>
          </a>
        ))}
      </div>
    </c-works>
  )
}
