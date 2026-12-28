import { useEffect, useState } from 'react'
import { getReturnImage } from '../api/returnApi'

function PrivateImage({ fileName, alt }) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl = ''
    getReturnImage(fileName)
      .then((blob) => {
        if (active) {
          objectUrl = URL.createObjectURL(blob)
          setUrl(objectUrl)
        }
      })
      .catch(() => null)
    return () => {
      active = false
      URL.revokeObjectURL(objectUrl)
    }
  }, [fileName])

  if (!url) {
    return <span className="photo" />
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className="photo">
      <img src={url} alt={alt} />
    </a>
  )
}

export default PrivateImage
