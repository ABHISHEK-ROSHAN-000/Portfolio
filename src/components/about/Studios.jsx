import React from 'react'
import { ABOUT } from '../../data/about.js'
import Suptitle from './Suptitle.jsx'
import { asset } from '../../lib/asset.js'
import '../../effects/studios.js'

function Slot({ data, cls }) {
  return (
    <div className={`st-slot ${cls}`} data-dx={data.dx} data-dy={data.dy}>
      <span className="st-marks" aria-hidden="true"><i /><i /><i /><i /></span>
      <figure className="st-frame">
        <span className="st-img">
          <img
            src={asset(data.src)}
            alt={data.caption}
            style={{ objectPosition: data.pos }}
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </span>
        <figcaption className="st-cap">{data.caption}</figcaption>
      </figure>
    </div>
  )
}

function City({ city }) {
  return (
    <div className={`st-city st-${city.key}`}>
      <h3 className="st-name">{city.name}</h3>
      <div className="st-info st-addr">
        <div className="st-k">Address</div>
        <div>
          {city.address.map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < city.address.length - 1 ? <br /> : null}
            </React.Fragment>
          ))}
        </div>
        {city.maps && (
          <a className="link-highlight st-maps" href={city.maps} target="_blank" rel="noopener" data-taxi-ignore>
            ↳ Open in maps
          </a>
        )}
      </div>
      <div className="st-info st-time">
        <div className="st-k">Local time</div>
        <div className="st-clock" data-tz={city.timeZone}>--:--:--</div>
      </div>
      <Slot data={city.large} cls="st-large" />
      <div className="st-side">
        {city.side.map((s, i) => (
          <Slot key={i} data={s} cls={`st-${i === 0 ? 'a' : 'b'}`} />
        ))}
      </div>
    </div>
  )
}

export default function Studios() {
  const S = ABOUT.studios
  return (
    <c-studios
      className="studios relative block my-80 md:my-100"
      data-from={S.route.from}
      data-to={S.route.to}
      data-km={S.route.km}
    >
      <div className="mb-80 md:mb-100">
        <Suptitle left={S.left} index={S.index} right={S.right} />
      </div>
      {S.cities.map((city, i) => (
        <React.Fragment key={city.key}>
          {i > 0 && (
            <div className="st-route px-margin" aria-hidden="true">
              <span className="st-route-line" />
            </div>
          )}
          <City city={city} />
        </React.Fragment>
      ))}
    </c-studios>
  )
}
