import { useState } from 'react'
import { apiAssetUrl } from '../api'

export default function CharacterImage({ character, className = '' }) {
  const [failed, setFailed] = useState(false)
  const imageUrl = character?.imageUrl ?? character?.ImageUrl
  const name = character?.name ?? character?.Name ?? 'Character'

  if (!imageUrl || failed) {
    return (
      <div className={`character-placeholder ${className}`} aria-label={name}>
        {name.slice(0, 1).toUpperCase()}
      </div>
    )
  }

  return (
    <img
      className={className}
      src={apiAssetUrl(imageUrl)}
      alt={name}
      width="94"
      height="105"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
