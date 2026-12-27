import React, { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, Z } from '../lib/gl/context.js'

const CHARS = 'abcdefghijklmnopqrstuvwxyz!@#$%^&*-_+=;:<>,'

export function shuffleIn(el, { stagger = 0.02, square = false, delay = 0, duration = 0.03 } = {}) {
  if (!el) return gsap.timeline()
  const chars = [...el.querySelectorAll('.char')]
  const squareEl = el.querySelector('.square')
  const tl = gsap.timeline({ delay })
  if (squareEl) gsap.set(squareEl, { opacity: 0 })
  const distribute = gsap.utils.distribute({ amount: stagger * chars.length, from: 'start' })
  chars.forEach((char, i) => {
    const original = char.dataset.char
    let rep = 0
    tl.to(
      char,
      {
        duration,
        repeat: 3,
        repeatDelay: 0.025,
        repeatRefresh: true,
        onStart: () => {
          if (square) gsap.set(char, { '--opa': 1 })
        },
        onComplete: () => {
          gsap.set(char, { innerHTML: original, delay: 0.03 })
        },
        onRepeat: () => {
          if (++rep === 1 && square) gsap.set(char, { '--opa': 0 })
        },
        innerText: () => CHARS[Math.floor(Math.random() * CHARS.length)],
        opacity: 1,
      },
      distribute(i, char, chars),
    )
  })
  tl.addLabel('shuffle-end', '>')
  if (squareEl) {
    tl.fromTo(squareEl, { scaleY: 3 }, { scaleY: 1, ease: 'gl.fastInOut', duration: 0.6 }, '-=0.05')
      .set(squareEl, { opacity: 1 }, '<20%')
      .set(squareEl, { opacity: 0 }, '<+=0.3')
      .set(squareEl, { opacity: 1 }, '<+=0.1')
      .set(squareEl, { opacity: 0 }, '<+=0.1')
      .set(squareEl, { opacity: 1 }, '<+=0.1')
  }
  return tl
}

export default function Shuffle({
  text,
  className = '',
  as: Tag = 'div',
  square = false,
  stagger = 0.012,
  trigger = false,
  start = 'top 80%',
  delay = 0,
  value,
  children,
}) {
  const ref = useRef(null)
  const display = value !== undefined ? value : text
  const first = useRef(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (trigger) {
      const tl = shuffleIn(el, { stagger, square, delay })
      const st = ScrollTrigger.create({ trigger: el, start, once: true, animation: tl })
      return () => {
        st.kill()
        tl.kill()
      }
    }
    if (first.current) {
      first.current = false
      if (!Z.isMobile) shuffleIn(el, { stagger, square, delay })
    } else {
      shuffleIn(el, { stagger: 0.01, square: false, delay: 0 })
    }
  }, [display, trigger, stagger, square, delay, start])

  return (
    <Tag ref={ref} className={className}>
      {children}
      {[...String(display)].map((ch, i) =>
        ch === ' ' ? (
          <span key={i}>&nbsp;</span>
        ) : (
          <span className="char" data-char={ch} key={i}>{ch}</span>
        ),
      )}
    </Tag>
  )
}
