import React from 'react'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'
import Shuffle from '../Shuffle.jsx'
import ShuffleChars from '../ShuffleChars.jsx'

export default function AboutContact() {
  const C = ABOUT.contact
  return (
    <section className="contact relative">
      <div className="mb-80 md:mb-100">
        <Suptitle left={C.left} index={C.index} right={C.right} />
      </div>
      <h3 className="heading-s md:heading-m lg:heading-l xl:heading-xxl mb-margin px-margin">
        <c-title className="about-title w-full">
          <span>{C.title[0][0]}</span>{' '}
          <span className="max-md:flex flex-wrap max-md:justify-between max-md:w-full">
            <span>{C.title[1][0]}</span>{' '}
            <span>{C.title[1][1]}</span>
          </span>
        </c-title>
      </h3>
      <div className="w-full px-margin">
        <a href={`mailto:${C.email}`} className="relative block w-full body-14 md:body-12 text-center py-5 bg-grey xl:hover:bg-blue z-over-scanline">
          <ShuffleChars text="> Contact us" />
        </a>
      </div>
    </section>
  )
}
