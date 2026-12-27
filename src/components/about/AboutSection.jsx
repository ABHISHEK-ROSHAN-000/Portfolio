import React from 'react'
import { ABOUT } from '../../data/about.js'

export default function AboutSection() {
  const A = ABOUT.about
  return (
    <c-about className="relative grid-w gap-y-0 mt-60 mb-80 md:mt-40 md:mb-100 z-1">
      <div className="relative col-span-full flex justify-center">
        <c-title data-start="85%" data-mode="medium" className="about-statement block">
          <h2 className="heading-xxs text-center">{A.statement}</h2>
        </c-title>
      </div>
    </c-about>
  )
}
