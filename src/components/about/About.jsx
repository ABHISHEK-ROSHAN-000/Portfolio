import React from 'react'
import AboutHero from './AboutHero.jsx'
import AboutSection from './AboutSection.jsx'
import AboutServices from './AboutServices.jsx'
import Team from './Team.jsx'

export default function About() {
  return (
    <div className="template-about">
      <AboutHero />
      <AboutSection />
      <AboutServices />
      <Team />
    </div>
  )
}
