import React from 'react'

export function splitToChars(text) {
  return String(text).split(' ').map((word, wi, arr) => (
    <React.Fragment key={wi}>
      <span className="word">
        {[...word].map((ch, ci) => (
          <span className="char" data-char={ch} key={ci}>{ch}</span>
        ))}
      </span>
      {wi < arr.length - 1 ? ' ' : null}
    </React.Fragment>
  ))
}

export default function SplitChars({ text, className = '', as: Tag = 'div', children }) {
  return <Tag className={className}>{children || splitToChars(text)}</Tag>
}
