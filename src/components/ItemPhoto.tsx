import { useState } from 'react'

export function ItemPhoto({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(!src)

  if (broken) {
    return <div className="item-photo placeholder" aria-label={alt} />
  }

  return (
    <img
      className="item-photo"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
    />
  )
}
