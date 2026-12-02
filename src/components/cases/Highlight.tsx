import { Fragment } from 'react'
import { termRegex } from '../../services/keywordSearch'

/** Wraps every matched search term in <mark>. */
export default function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const sources = terms.map((t) => termRegex(t, 'giu').source)
  const re = new RegExp(`(${sources.join('|')})`, 'giu')
  const parts = text.split(re)
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <mark key={i}>{p}</mark> : <Fragment key={i}>{p}</Fragment>))}
    </>
  )
}
