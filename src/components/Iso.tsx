import { Fragment } from 'react'

/** Dimensions like 50×50×100 or 4×25 must keep their order inside right-to-left Arabic text. */
const DIM = /(\d+(?:\.\d+)?(?:\s?[×x]\s?\d+(?:\.\d+)?)+)/g

export function Iso({ children }: { children: string }) {
  return (
    <>
      {children.split(DIM).map((part, i) =>
        i % 2 ? (
          <bdi key={i} dir="ltr">{part}</bdi>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
