import React, { useState } from 'react'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'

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

function Bullets({ bullets }) {
  return (
    <div className="about-services-subservices flex flex-col gap-y-5">
      {bullets.map((b, j) => (
        <div key={j} className="about-services-subservice flex gap-x-10 items-center">
          <div className="w-14 h-14 flex-center">
            <BulletIcon />
          </div>
          <div>{b}</div>
        </div>
      ))}
    </div>
  )
}

export default function AboutServices() {
  const S = ABOUT.services
  const [active, setActive] = useState(0)

  return (
    <c-about-services className="relative block my-80 md:my-100 z-1">
      <div className="mb-80 md:mb-100">
        <Suptitle left={S.left} index={S.index} right={S.right} />
      </div>
      <div className="grid-w gap-y-margin">
        <div className="col-span-full">
          <h2 className="heading-s lg:heading-m">{S.title}</h2>
        </div>
        <div className="about-services-mobile col-span-full md:hidden">
          {S.items.map((item, i) => (
            <div key={item.title}>
              <h3
                className={`about-services-title heading-xxxs px-10 py-5 text-white/52 cursor-pointer${
                  i === active ? ' a' : ''
                }`}
                onClick={() => setActive(i)}
              >
                {item.title}
              </h3>
              <div className="mt-20">
                <Bullets bullets={item.bullets} />
              </div>
            </div>
          ))}
        </div>
        <div className="about-services-titles col-span-full max-md:hidden">
          {S.items.map((item, i) => (
            <h3
              key={item.title}
              className={`about-services-title heading-xxxs lg:heading-xxs px-10 py-5 text-white/52 cursor-pointer${
                i === active ? ' a' : ''
              }`}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              {item.title}
            </h3>
          ))}
        </div>
        <div className="about-services-bullets col-span-full max-md:hidden">
          <Bullets bullets={S.items[active].bullets} />
        </div>
      </div>
    </c-about-services>
  )
}
