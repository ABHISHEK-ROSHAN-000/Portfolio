import React, { useEffect, useRef, useState } from 'react'
import { HOME } from '../data/home.js'
import { asset } from '../lib/asset.js'
import { Z, gsap, ScrollTrigger } from '../lib/gl/context.js'
import Shuffle, { shuffleIn } from './Shuffle.jsx'
import ShuffleChars from './ShuffleChars.jsx'

const WORKS = HOME.works.selectedWorks

export default function SelectedWorks() {
  const rootRef = useRef(null)
  const titleRef = useRef(null)
  const [infoIndex, setInfoIndex] = useState(0)
  const infoRef = useRef(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const cards = [...root.querySelectorAll('.works-card')].map((dom, i) => ({
      dom,
      inner: dom.querySelector('.works-card-inner'),
      overlay: dom.querySelector('.works-card-overlay'),
      video: dom.querySelector('.works-card-video'),
      image: asset(dom.dataset.image),
      videoUrl: asset(dom.dataset.video),
      poster: asset(dom.querySelector('video')?.dataset.poster),
      data: {
        index: String(i + 1).padStart(2, '0'),
        title: dom.dataset.title,
        type: dom.dataset.type,
        client: dom.dataset.client,
        date: dom.dataset.date,
        url: dom.href,
      },
    }))
    const triggers = []
    let disposed = false

    const updateInfo = index => {
      if (index === infoRef.current || index < 0 || index >= cards.length) return
      infoRef.current = index
      setInfoIndex(index)
      const data = cards[index].data
      const plane = Z.GL?.worksPlane
      if (plane) {
        plane.dom.href = data.url
        const t = titleRef.current
        if (t) {
          gsap.killTweensOf(t)
          gsap.set(t, { opacity: 0 })
          t.innerText = data.title
          gsap
            .timeline()
            .fromTo(t, { scaleY: 7, yPercent: 150, transformOrigin: 'top' }, { scaleY: 1, yPercent: 0, ease: 'expo.out', duration: 0.6 })
            .set(t, { opacity: 1 }, '<')
            .set(t, { opacity: 0 }, '<0.1')
            .set(t, { opacity: 1 }, '<0.1')
        }
      }
    }

    const setup = () => {
      if (disposed) return
      const plane = Z.GL?.worksPlane
      if (!plane && !Z.isMobile) {
        requestAnimationFrame(setup)
        return
      }

      if (!Z.isMobile && plane) {
        const applyTextures = (oldIdx, curIdx) => {
          plane.currentTextureIndex = curIdx
          const from = plane.textures[oldIdx]
          const to = plane.textures[curIdx]
          for (let i = 0; i < cards.length; i++) {
            if (i !== curIdx && plane.textures[i]?.dom && !plane.textures[i].dom.paused) {
              plane.textures[i].dom.pause()
            }
          }
          if (from) {
            plane.material.uniforms.uTexture.value = from.tex
            plane.material.uniforms.uImageSize.value.set(from.size.w, from.size.h)
          }
          if (to) {
            plane.material.uniforms.uTexture2.value = to.tex
            plane.material.uniforms.uImageSize2.value.set(to.size.w, to.size.h)
          }
          plane.ensureVideo(curIdx, cards[curIdx], true)
          if (cards[curIdx + 1]) plane.ensureVideo(curIdx + 1, cards[curIdx + 1], false)
        }
        cards.forEach((card, i) => plane.addTexture({ image: card.image }, i))
        plane.ensureVideo(0, cards[0], true)
        cards.forEach((card, s) => {
          if (s === 0) return
          const tl = gsap.timeline({ defaults: { ease: 'none' } })
          tl.fromTo(plane.material.uniforms.uProgress, { value: 0 }, { value: 1 })
          const st = ScrollTrigger.create({
            trigger: card.dom,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            onEnter: () => {
              const oldIdx = s - 1
              const curIdx = s
              applyTextures(oldIdx, curIdx)
            },
            onEnterBack: () => {
              applyTextures(s, s - 1)
              if (s > 0) updateInfo(s - 1)
            },
            onUpdate: e => {
              updateInfo(e.progress < 0.5 ? s - 1 : s)
            },
            animation: tl,
          })
          triggers.push(st)
        })
      }

      if (Z.isMobile) {
        cards.forEach((card, s) => {
          const tl = gsap.timeline({ defaults: { ease: 'none' } })
          tl.fromTo(card.inner, { yPercent: 0 }, { yPercent: s === cards.length - 1 ? 20 : -40 }, 0)
          if (s !== cards.length - 1) tl.to(card.overlay, { opacity: 1 }, 0)
          let flipped = false
          triggers.push(
            ScrollTrigger.create({
              trigger: card.dom,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              animation: tl,
              onUpdate: e => {
                if (e.progress >= 0.5 && !flipped) {
                  flipped = true
                  updateInfo(Math.min(s + 1, cards.length - 1))
                } else if (e.progress < 0.5 && flipped) {
                  flipped = false
                  updateInfo(s)
                }
              },
            }),
            ScrollTrigger.create({
              trigger: card.video,
              start: 'top bottom',
              end: 'top top',
              onEnter: () => card.video.play().catch(() => {}),
              onEnterBack: () => s > 0 && cards[s - 1].video.play().catch(() => {}),
              onLeave: () => s > 0 && cards[s - 1].video.pause(),
              onLeaveBack: () => card.video.pause(),
            }),
          )
        })
        // prime posters and videos on mobile
        cards.forEach(card => {
          if (card.poster && !card.video.getAttribute('poster')) card.video.setAttribute('poster', card.poster)
          card.video.preload = 'auto'
          card.video.src = card.videoUrl
        })
      }
      ScrollTrigger.refresh()
    }
    setup()

    return () => {
      disposed = true
      triggers.forEach(t => t.kill())
    }
  }, [])

  const info = WORKS[infoIndex]
  const indexStr = String(infoIndex + 1).padStart(2, '0')

  return (
    <c-works id="works" ref={rootRef} className="works block w-full z-1" style={{ '--height-multiplier': WORKS.length }}>
      <div className="block w-full h-[calc(var(--height-multiplier)_*_var(--vh))] xl:h-[calc(var(--height-multiplier)_*_150vh)]">
        <div className="sticky top-0 w-full h-screen-mobile xl:h-screen uppercase pointer-events-none z-1">
          <div className="sticky top-[calc(var(--vh)_*_0.5)] -mt-[calc(var(--vh)_*_0.5)] mb-[calc(var(--vh)_*_0.5)]">
            <div className="absolute-center flex justify-between w-full px-margin pt-40">
              <c-shuffle
                cid="works-index"
                data-from="center"
                data-square="false"
                className="absolute top-40 max-md:right-[11.5rem] md:left-1/2 md:-translate-x-1/2"
              >
                <Shuffle text={indexStr} trigger start="top 80%" delay={0.1} />
              </c-shuffle>
              <c-shuffle data-from="end" data-square="true" className="flex gap-x-10 items-center">
                <div className="square w-6 h-6 bg-white -mt-2" />
                <div>Selected works</div>
              </c-shuffle>
              <c-shuffle className="flex gap-x-5">
                <span>/</span>
                <span>{HOME.works.total}</span>
              </c-shuffle>
            </div>
          </div>
          <div className="absolute-full flex items-end pb-margin">
            <div className="sticky bottom-margin left-0 w-full grid-w items-end pt-[calc(var(--vh)_*_0.3)]">
              <div ref={titleRef} className="works-title col-span-7 heading-xs">{info.title}</div>
              <div className="col-span-2 flex flex-col gap-y-5 max-md:hidden">
                <div className="text-white/52">Clients</div>
                <div className="works-client shuffle">
                  <Shuffle text={info.client} />
                </div>
              </div>
              <div className="col-span-2 flex flex-col gap-y-5 max-md:hidden">
                <div className="text-white/52">Type</div>
                <div className="works-type shuffle">
                  <Shuffle text={info.type} />
                </div>
              </div>
              <div className="col-span-1 flex justify-end max-md:hidden">
                <div className="flex flex-col items-start gap-y-5">
                  <div className="text-white/52">Date</div>
                  <div className="works-date shuffle">
                    <Shuffle text={info.date} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <a
            href={WORKS[0].url}
            aria-label={WORKS[0].title}
            className="plane block absolute top-0 left-0 w-full h-screen max-xl:hidden pointer-events-auto"
            data-sticky="true"
            data-name="works"
            data-mode="1"
            data-video={asset(HOME.works.plane.video)}
            data-image={asset(HOME.works.plane.image)}
          />
        </div>
        <div className="relative -mt-[var(--vh)] xl:opacity-0 xl:invisible">
          {WORKS.map(work => (
            <a
              key={work.url}
              href={work.url}
              aria-label={work.label}
              data-title={work.title}
              data-type={work.type}
              data-client={work.client}
              data-date={work.date}
              className="works-card sticky top-0 block w-full max-xl:h-screen-mobile xl:h-[150vh] overflow-hidden"
              data-video={asset(work.video)}
              data-image={asset(work.image)}
            >
              <div className="works-card-inner absolute-full">
                <video
                  data-src={asset(work.src)}
                  data-poster={asset(work.poster)}
                  type="video"
                  className="works-card-video lazy w-full h-full object-cover"
                  muted
                  loop
                  playsInline
                />
                <div className="works-card-overlay absolute-full bg-black opacity-0 pointer-events-none z-1" />
              </div>
            </a>
          ))}
        </div>
      </div>
      <div className="w-full pt-margin px-margin">
        <a
          href={HOME.works.worksUrl}
          className="relative block w-full body-14 md:body-12 text-center py-5 bg-grey xl:hover:bg-blue z-over-scanline"
        >
          <ShuffleChars text={HOME.works.seeAll} />
        </a>
      </div>
    </c-works>
  )
}
