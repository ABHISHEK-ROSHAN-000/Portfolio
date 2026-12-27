import React from 'react'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'
import { asset } from '../../lib/asset.js'

export default function AboutSection() {
  const A = ABOUT.about
  return (
    <c-about className="relative grid-w gap-y-0 mt-60 mb-80 md:my-100 z-1">
      <div className="relative col-span-full">
        <div className="about-section-suptitle-wrap md:absolute md:top-margin md:left-0 md:w-full max-md:mb-80 max-md:-mx-margin z-1">
          <Suptitle left={A.left} index={A.index} right={A.right} />
        </div>
        <c-image-trail className="relative block w-full h-0 pt-[56.25%]">
          <div className="absolute-full overflow-hidden pointer-events-none max-xl:hidden" />
          <div className="absolute-full">
            <div className="media relative w-full h-full">
              <div
                className="plane w-full h-full"
                data-mode="0"
                data-name="about-section-media"
                data-video={asset(A.video)}
              />
              <video
                src={asset(A.video)}
                type="video"
                muted
                loop
                playsInline
                autoPlay
                className="lazy absolute-full object-cover xl:hidden"
              />
            </div>
          </div>
        </c-image-trail>
        <div className="max-md:col-span-full md:absolute md:bottom-margin md:left-0 md:grid-w max-md:mt-40">
          <div className="md:col-start-5 ld:c xl:col-start-8 col-end-13">
            <c-title data-start="85%" data-mode="medium" className="block">
              <h2 className="heading-xxs">{A.statement}</h2>
            </c-title>
          </div>
        </div>
      </div>
    </c-about>
  )
}
