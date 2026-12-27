import React, { useRef, useState } from 'react'
import { Z } from '../../lib/gl/context.js'
import { ABOUT } from '../../data/about.js'
import { useLogo } from '../../effects/about-logo.js'
import { teamAscii } from '../../effects/about-team-ascii.js'
import Shuffle from '../Shuffle.jsx'

export default function Team() {
  const T = ABOUT.team
  const root = useRef(null)
  const [active, setActive] = useState(0)
  useLogo(root, 'team', 'portrait')

  const onEnter = i => {
    if (i === active) return
    setActive(i)
    const gl = Z.GL
    if (!gl?.artefakt || !gl.artefakt.getModelByName(T.members[i].model)) return
    gl.artefakt.swapObject(T.members[i].model)
    teamAscii(true)
    const u = [
      gl.artefakt.gpgpu.particlesVariable.material.uniforms.uVisibility,
      gl.artefakt.particles.material.uniforms.uVisibility,
    ]
    Z.gsap.fromTo(u, { value: 0 }, { value: 1, duration: 1.2 })
  }

  return (
    <c-team ref={root} className="relative block mt-80 md:mt-100 min-h-screen md:pt-50 pb-80 md:pb-200 z-1">
      <c-logo data-id="team" cid="team" data-model="portrait" className="absolute-full block pointer-events-none" />
      <div className="grid-w max-md:gap-y-60 mb-120 md:mb-150">
        <div className="col-span-full md:col-span-3 flex items-start justify-between">
          <Shuffle
            as="div"
            text={T.left}
            square
            trigger
            className="flex items-center gap-x-10"
          >
            <div className="square w-6 h-6 bg-white -mt-1" />
          </Shuffle>
          <div className="md:hidden">{T.index}</div>
        </div>
        <div className="col-span-full md:col-start-7 md:col-end-13">
          <h2 className="heading-xxs">{T.title}</h2>
        </div>
      </div>
      <div className="flex flex-col gap-y-40 lg:gap-y-10">
        {T.members.map((m, i) => (
          <div
            key={m.index}
            className={`team-item group grid-w items-start gap-y-0 cursor-pointer${i === active ? ' a' : ''}`}
            data-model={m.model}
            onMouseEnter={() => onEnter(i)}
          >
            <div className="col-span-full lg:col-span-6 flex items-start gap-x-margin opacity-32 group-[&.a]:opacity-100">
              <c-title data-mobile="false" data-start="85%" className="block heading-xs md:heading-m xl:heading-xl">{m.first}</c-title>
              <div className="team-item-role mt-7 xl:mt-14 max-lg:hidden">
                {m.role.split('\n').map((line, k, arr) => (
                  <React.Fragment key={k}>
                    {line}
                    {k < arr.length - 1 ? <br /> : null}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div className="col-span-full lg:col-span-5 opacity-32 group-[&.a]:opacity-100">
              <c-title data-mobile="false" data-start="85%" className="block heading-xs md:heading-m xl:heading-xl">{m.last}</c-title>
            </div>
            <div className="no-br col-span-full mt-10 lg:hidden opacity-32 group-[&.a]:opacity-100">
              {m.role.split('\n').map((line, k, arr) => (
                <React.Fragment key={k}>
                  {line}
                  {k < arr.length - 1 ? <br /> : null}
                </React.Fragment>
              ))}
            </div>
            <div className="team-item-index shuffle col-span-1 flex justify-end mt-7 xl:mt-14 max-lg:hidden">{m.index}</div>
          </div>
        ))}
      </div>
    </c-team>
  )
}
