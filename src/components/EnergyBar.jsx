import { useEffect, useState } from 'react'
import './EnergyBar.css'

/**
 * Indicador de progreso con forma de batería (inspirado en las
 * publicaciones de la marca). Se "carga" mientras bajas por la página.
 */
export default function EnergyBar() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      {/* Escritorio: batería vertical */}
      <div className={`energy ${pct > 3 ? 'is-visible' : ''}`} aria-hidden="true">
        <div className="energy__cap" />
        <div className="energy__body">
          <div className="energy__fill" style={{ height: `${pct}%` }} />
        </div>
        <span className="energy__label">{pct}%</span>
      </div>
      {/* Móvil: barra superior */}
      <div className="energy-line" style={{ transform: `scaleX(${pct / 100})` }} aria-hidden="true" />
    </>
  )
}
