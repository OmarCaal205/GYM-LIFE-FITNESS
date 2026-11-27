import { useCallback, useEffect, useRef, useState } from 'react'
import { FaChevronLeft, FaChevronRight, FaXmark, FaExpand } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import './Gallery.css'

export default function Gallery() {
  const { content } = useSiteContent()
  const { gallery } = content
  const images = gallery.images
  const [index, setIndex] = useState(null)
  const touchX = useRef(null)

  const close = useCallback(() => setIndex(null), [])
  const go = useCallback(
    (dir) => setIndex((i) => (i === null ? i : (i + dir + images.length) % images.length)),
    [images.length],
  )

  useEffect(() => {
    if (index === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [index, close, go])

  return (
    <section id="galeria" className="section">
      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">{gallery.eyebrow}</p>
          <h2 className="section-title">{gallery.title}</h2>
        </header>

        <div className="gallery">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              className={`gallery__item reveal ${img.wide ? 'is-wide' : ''} ${img.tall ? 'is-tall' : ''}`}
              style={{ '--d': `${(i % 4) * 60}ms` }}
              onClick={() => setIndex(i)}
              aria-label={`Ver foto: ${img.alt}`}
            >
              <img src={img.src} alt={img.alt} loading="lazy" />
              <span className="gallery__zoom" aria-hidden="true"><FaExpand /></span>
            </button>
          ))}
        </div>
      </div>

      {index !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={images[index].alt}
          onClick={close}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
        >
          <button className="lightbox__btn lightbox__close" onClick={close} aria-label="Cerrar">
            <FaXmark />
          </button>
          <button className="lightbox__btn lightbox__prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Anterior">
            <FaChevronLeft />
          </button>
          <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
            <img key={images[index].src} src={images[index].src} alt={images[index].alt} />
            <figcaption>{images[index].alt} · {index + 1}/{images.length}</figcaption>
          </figure>
          <button className="lightbox__btn lightbox__next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Siguiente">
            <FaChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}
