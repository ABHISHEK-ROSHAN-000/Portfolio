import React from 'react'
import Shuffle from '../Shuffle.jsx'

export default function Suptitle({ left, index, right }) {
  return (
    <c-suptitle className="suptitle relative flex justify-between px-margin">
      <Shuffle
        as="div"
        text={left}
        className="shuffle suptitle-left flex gap-x-10 items-center"
        square
        trigger
        delay={0.1}
      >
        <span className="square w-6 h-6 bg-white -mt-2" />
      </Shuffle>
      <Shuffle as="div" text={index} className="shuffle suptitle-middle md:absolute-center" trigger />
      <Shuffle
        as="div"
        text={right}
        className="shuffle suptitle-right max-md:hidden"
        square
        trigger
        delay={0.1}
      />
    </c-suptitle>
  )
}
