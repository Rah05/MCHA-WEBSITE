import { useState } from 'react'
import '../styles/sections.css'

// Shows an image, or placeholder block if no image/failed to load.
// Always give `alt` for real photos
function MediaFrame({ src, alt = '', label, ratio = '4 / 3', className = '' }) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <div className={`media-frame ${className}`.trim()} style={{ aspectRatio: ratio }}>
      {showImage ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="media-frame__label">{label || alt}</span>
      )}
    </div>
  )
}

export default MediaFrame