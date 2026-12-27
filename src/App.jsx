import React, { useEffect, useRef, useState } from 'react'
import { Euler, Vector3 } from 'three'
import { HOME } from './data/home.js'
import { asset } from './lib/asset.js'
import { Z, gsap, ScrollTrigger, setViewportVars, initSmoothScroll } from './lib/gl/context.js'
import { GL } from './lib/gl/GL.js'
import { MediaPlane } from './lib/gl/MediaPlane.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import SelectedWorks from './components/SelectedWorks.jsx'
import Identity from './components/Identity.jsx'
import Expertise from './components/Expertise.jsx'
import Footer from './components/Footer.jsx'
import About from './components/about/About.jsx'
import './effects/gl-video-posters.js'

const PAGE = document.body.dataset.page || (location.pathname.startsWith('/about') ? 'about' : 'home')

export default function App() {
  const [loaderHidden, setLoaderHidden] = useState(false)

  useEffect(() => {
    setViewportVars()
    initSmoothScroll()
    history.scrollRestoration = 'manual'

    const onMouseMove = e => Z.emitter.emit('mousemove', e)
    window.addEventListener('mousemove', onMouseMove)

    let resizeTimer = 0
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        setViewportVars()
        Z.GL?.resize()
        ScrollTrigger.refresh()
      }, 100)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)

    let disposed = false
    let heroTigger = null
    const boot = async () => {
      const gl = new GL()
      try {
        await gl.loadResources()
        if (disposed) return
      } catch (err) {
        console.warn('[gl] resources:', err)
      }
      if (disposed) return
      Z.isLoaded = true
      window.__cloneState = { glLoaded: true, at: Date.now(), page: PAGE }

      if (PAGE === 'about') {
        if (gl.artefakt) {
          try {
            const names = ['a', 'a-low-poly', 'face-lowpoly', 'jan', 'daniel', 'manuel', 'lukas', 'julian', 'serhii', 'aleksei', 'linyou', 'inna']
            const loaded = await Promise.all(
              names.map(n => gl.gltfLoader.loadAsync(`/about/models/${n}.glb`)),
            )
            if (disposed) return
            const src = Object.fromEntries(names.map((n, i) => [n, loaded[i]]))
            gl.artefakt.registerObject('a', {
              name: 'a',
              model: src.a.scene.children[0],
              detectionModel: src['a-low-poly'].scene.children[0],
              config: {
                scale: Z.isMobile ? 0.4 * Z.w.w : 0.2 * Z.w.w,
                rotation: new Euler(0, -0.15 * Math.PI, 0),
              },
              uniforms: {
                uLightDir: { value: new Vector3(-0.36, 0.27, 0.98).normalize() },
                uSize: { value: 4 },
                uMouseStrength: { value: 0.04 },
                uFlowFieldInfluence: { value: 0.43 },
                uFlowFieldStrength: { value: 1.09 },
                uFlowFieldFrequency: { value: 0.53 },
              },
            })
            const faceNames = ['jan', 'daniel', 'manuel', 'lukas', 'julian', 'serhii', 'aleksei', 'linyou', 'inna']
            faceNames.forEach(n => {
              gl.artefakt.registerFace({
                name: n,
                model: src[n].scene.children[0],
                detectionModel: src['face-lowpoly'].scene.children[0],
                config: {
                  scale: Z.isMobile ? 0.2 * Z.w.w : 0.085 * Z.w.w,
                  rotation: new Euler(0, Z.isMobile ? 0 : -0.1 * Math.PI, 0),
                },
                uniforms: {
                  uFlowFieldInfluence: { value: 0 },
                  uFlowFieldStrength: { value: 0 },
                  uFlowFieldFrequency: { value: 0 },
                  uMouseStrength: { value: 0.1 },
                  uSize: { value: 6 },
                },
              })
            })
          } catch (err) {
            console.warn('[gl] about models:', err)
          }
        }
        const dom = document.querySelector('.plane[data-name="about-section-media"]')
        if (!Z.isMobile && dom) {
          gl.aboutSectionPlane = new MediaPlane({ dom, ascii: gl.ascii, gl })
        }
      } else if (gl.artefakt) {
        const showHero = () => gl.artefakt.appear()
        const hideHero = () => gl.artefakt.setVisible(false)
        gl.artefakt.setVisible(false)
        heroTigger = ScrollTrigger.create({
          trigger: 'c-hero',
          start: 'top bottom',
          end: 'bottom top',
          onToggle: self => (self.isActive ? showHero() : hideHero()),
        })
        showHero()
      }
      window.dispatchEvent(new Event('gl:ready'))
      ScrollTrigger.refresh()
    }
    boot()

    let loaderTimer = 0
    const hideLoader = () => {
      if (disposed) return
      gsap.to('.loader', { autoAlpha: 0, duration: 0.5, onComplete: () => setLoaderHidden(true) })
    }
    document.fonts?.ready.then(() => {
      loaderTimer = setTimeout(hideLoader, 800)
    })
    loaderTimer = setTimeout(hideLoader, 3000)

    return () => {
      disposed = true
      clearTimeout(resizeTimer)
      clearTimeout(loaderTimer)
      heroTigger?.kill()
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      Z.GL?.stop?.()
    }
  }, [])

  return (
    <>
      <div
        className="loader fixed top-0 left-0 w-screen h-screen bg-black pointer-events-none z-loader"
        style={loaderHidden ? { visibility: 'hidden', opacity: 0 } : undefined}
      />
      <div className="fade fixed top-0 left-0 w-full h-screen bg-black z-transition opacity-0 invisible" />
      <Header />
      <c-grid className="fixed top-0 left-0 block w-full h-screen-mobile xl:h-screen pointer-events-none">
        {PAGE === 'home' && (
          <div className="absolute-center w-[30vw] md:w-[20vw]">
            {HOME.works.gridWorks.map(w => (
              <div
                key={w.slug}
                className="grid-work absolute top-0 left-1/2 w-full h-0 pt-[56.25%] -translate-x-1/2 -translate-y-1/2"
                data-slug={w.slug}
                data-loop={asset(w.loop)}
                data-image={asset(w.image)}
              />
            ))}
          </div>
        )}
      </c-grid>
      <main id="main" className="main" data-taxi>
        <div data-taxi-view>
          {PAGE === 'about' ? (
            <>
              <About />
              <Footer />
            </>
          ) : (
            <div className="home">
              <Hero />
              <SelectedWorks />
              <Identity />
              <Expertise />
              <Footer />
            </div>
          )}
        </div>
      </main>
      <div className="scanline" />
    </>
  )
}
