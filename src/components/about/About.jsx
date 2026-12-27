import React from 'react'
import AboutHero from './AboutHero.jsx'
import AboutSection from './AboutSection.jsx'
import AboutServices from './AboutServices.jsx'
import Team from './Team.jsx'
import Studios from './Studios.jsx'
import AboutContact from './AboutContact.jsx'

export default function About() {
  return (
    <div className="template-about">
      <AboutHero />
      <AboutSection />
      <AboutServices />
      <Team />
      <Studios />
      <AboutContact />
    </div>
  )
}
