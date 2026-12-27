import React, { useState } from 'react'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'

export default function Team() {
  const T = ABOUT.team
  const [active, setActive] = useState(0)

  const onEnter = i => {
    if (i === active) return
    setActive(i)
  }

  return (
    <c-team className="relative block mt-80 md:mt-100 min-h-screen md:pt-50 pb-80 md:pb-200 z-1">
      <Suptitle left={T.left} index={T.index} right={T.right} />
      <div className="flex flex-col gap-y-40 lg:gap-y-10 mt-80 md:mt-100">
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
