import React, { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../../lib/gl/context.js'
import { shuffleIn } from '../Shuffle.jsx'
import { splitToChars } from '../SplitChars.jsx'

export default function Suptitle({ left, index, right }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const tl = gsap.timeline()
    tl.add(shuffleIn(el.querySelector('.suptitle-left'), { stagger: 0.012 }), 0.1)
      .add(shuffleIn(el.querySelector('.suptitle-middle'), { stagger: 0.012 }), 0)
      .add(shuffleIn(el.querySelector('.suptitle-right'), { stagger: 0.012 }), 0.1)
    const st = ScrollTrigger.create({ trigger: el, start: 'top 80%', once: true, animation: tl })
    return () => {
      st.kill()
      tl.kill()
    }
  }, [])

  return (
    <c-suptitle ref={root} className="suptitle relative flex justify-between px-margin">
      <div data-from="end" data-square="true" className="shuffle suptitle-left flex gap-x-10 items-center">
        <span className="square w-6 h-6 bg-white -mt-2" />
        <span>{splitToChars(left)}</span>
      </div>
      <div data-from="center" className="shuffle suptitle-middle md:absolute-center">{splitToChars(index)}</div>
      <div data-from="start" data-square="true" className="shuffle suptitle-right max-md:hidden">{splitToChars(right)}</div>
    </c-suptitle>
  )
}
