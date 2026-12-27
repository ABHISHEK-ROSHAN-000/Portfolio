import React, { useEffect, useRef, useState } from 'react'
import { gsap, Z } from '../../lib/gl/context.js'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'
import { asset } from '../../lib/asset.js'

const RECTS = [
  [0, 4], [1, 3], [2, 3], [2, 2], [3, 1], [3, 2], [3, 3], [3, 4], [4, 4],
  [5, 4], [6, 4], [7, 4], [8, 4], [9, 3], [9, 2], [9, 1], [9, 0], [3, 5],
  [3, 6], [3, 7], [1, 4], [2, 4], [1, 5], [2, 5], [2, 6],
]

function BulletIcon() {
  return (
    <span className="svg-wrapper w-10 -scale-x-100">
      <svg width="11" height="9" viewBox="0 0 11 9" fill="none" xmlns="http://www.w3.org/2000/svg">
        {RECTS.map(([x, y], i) => (
          <rect key={i} x={x || undefined} y={y || undefined} width="1.1" height="1.1" fill="currentColor" />
        ))}
      </svg>
    </span>
  )
}

export default function AboutServices() {
  const S = ABOUT.services
  const [active, setActive] = useState(0)
  const root = useRef(null)
  const planeRef = useRef(null)
  const subsRef = useRef([])
  const videoRef = useRef(null)

  const isSmall = Z.w.w < 768

  useEffect(() => {
    const applyVisibility = small => {
      subsRef.current.forEach((el, i) => {
        if (el) gsap.set(el, { autoAlpha: small ? 1 : i === active ? 1 : 0 })
      })
    }
    applyVisibility(isSmall)
    const onResize = () => applyVisibility(Z.w.w < 768)
    window.addEventListener('resize', onResize)
    if (!isSmall) {
      const st = Z.scrollTrigger.create({
        trigger: root.current,
        onEnter: () => videoRef.current?.play().catch(() => {}),
        onEnterBack: () => videoRef.current?.play().catch(() => {}),
        onLeave: () => videoRef.current?.pause(),
        onLeaveBack: () => videoRef.current?.pause(),
      })
      return () => {
        window.removeEventListener('resize', onResize)
        st.kill()
      }
    }
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Desktop WebGL plane instance (created after GL boot)
  useEffect(() => {
    if (Z.isMobile) return
    let alive = true
    const attach = () => {
      if (!alive) return false
      const gl = Z.GL
      if (!gl?.planesManager && !gl?.loadResources) return false
      const dom = planeRef.current
      if (!dom) return true
      if (gl.aboutServicesPlane) return true
      // Only attach once GL is booted
      if (!Z.isLoaded) return false
      import('../../lib/gl/MediaPlane.js').then(({ MediaPlane }) => {
        if (!alive || gl.aboutServicesPlane) return
        const plane = new MediaPlane({ dom, ascii: gl.ascii, gl })
        gl.aboutServicesPlane = plane
      })
      return true
    }
    if (!attach()) window.addEventListener('gl:ready', attach)
    return () => {
      alive = false
      window.removeEventListener('gl:ready', attach)
    }
  }, [])

  const onSelect = i => {
    if (i === active) return
    const gl = Z.GL
    const plane = gl?.aboutServicesPlane
    if (!Z.isMobile && plane) {
      plane.swapVideo(S.items[i].video)
    }
    const u = root.current?.querySelectorAll('video')
    if (isSmall && u) {
      u.forEach((v, j) => (j === i ? v.play().catch(() => {}) : v.pause()))
    }
    if (!isSmall) {
      const tl = gsap.timeline()
      subsRef.current.forEach((el, j) => {
        if (el) tl.set(el, { autoAlpha: j === i ? 1 : 0 }, j === i ? 0.1 : 0)
      })
    }
    setActive(i)
  }

  return (
    <c-about-services ref={root} className="relative block my-80 md:my-100 z-1">
      <div className="mb-80 md:mb-100">
        <Suptitle left={S.left} index={S.index} right={S.right} />
      </div>
      <div className="grid-w gap-y-margin">
        <div className="col-span-full">
          <h2 className="heading-s lg:heading-m">{S.title}</h2>
        </div>
        <div className="col-span-full md:col-span-6 flex flex-col gap-y-80 justify-between max-md:order-last">
          <div className="w-full flex flex-col max-md:hidden">
            {S.items.map((item, i) => (
              <h3
                key={item.title}
                className={`about-services-title heading-xxxs lg:heading-xxs px-10 py-5 text-white/52 cursor-pointer [&.a]:bg-white [&.a]:text-black${
                  i === active ? ' a' : ''
                }`}
                onMouseEnter={() => onSelect(i)}
                onClick={() => onSelect(i)}
              >
                {item.title}
              </h3>
            ))}
          </div>
          <div className="relative w-full flex flex-col gap-y-40">
            {S.items.map((item, i) => (
              <div
                key={item.title}
                className={`relative w-full${i > 0 && i !== active ? ' md:absolute md:bottom-0 md:left-0' : ''}`}
              >
                <div className="heading-xxs mb-20 md:hidden">{item.title}</div>
                <div
                  ref={el => (subsRef.current[i] = el)}
                  className="about-services-subservices flex flex-col gap-y-5"
                >
                  {item.bullets.map((b, j) => (
                    <div key={j} className="about-services-subservice flex gap-x-10 items-center">
                      <div className="w-14 h-14 flex-center">
                        <BulletIcon />
                      </div>
                      <div>{b}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-span-full md:col-span-6 max-md:order-2 max-md:my-margin">
          <div className="relative w-full h-0 max-md:pt-[62%] md:h-full xl:h-0 xl:pt-[62%] md:hidden">
            <div className="absolute-full">
              <div className="media relative w-full h-full">
                <video
                  ref={videoRef}
                  src={asset(S.items[0].video)}
                  type="video"
                  muted
                  loop
                  playsInline
                  autoPlay
                  className="lazy absolute-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="relative w-full h-0 max-md:pt-[62%] md:h-full xl:h-0 xl:pt-[62%] max-md:hidden">
            <div
              ref={planeRef}
              className="plane absolute-full max-xl:hidden"
              data-mode="0"
              data-name="about-services-media"
              data-video={asset(S.items[0].video)}
            />
            <div className="absolute-full xl:hidden">
              {S.items.map((item, i) => (
                <div
                  key={item.title}
                  className={`about-services-media absolute-full opacity-0 [&.a]:opacity-100${
                    i === active ? ' a' : ''
                  }`}
                  data-video={asset(item.video)}
                >
                  <div className="media relative w-full h-full">
                    <video
                      src={asset(item.video)}
                      poster={asset(item.poster)}
                      type="video"
                      muted
                      loop
                      playsInline
                      className="lazy absolute-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <c-about-edits hidden />
    </c-about-services>
  )
}
