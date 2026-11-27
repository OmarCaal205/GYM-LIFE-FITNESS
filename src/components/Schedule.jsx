import { FaClock } from 'react-icons/fa6'
import { useSiteContent } from '../context/SiteContentContext'
import useOpenStatus, { formatHour } from '../hooks/useOpenStatus'
import './Schedule.css'

export default function Schedule() {
  const { content } = useSiteContent()
  const { schedule } = content
  const status = useOpenStatus(schedule)

  return (
    <section id="horarios" className="section schedule">
      <div className="container schedule__grid">
        <div className="schedule__media reveal">
          <img src={schedule.image} alt="Fachada de Life Fitness" loading="lazy" />
          <div className={`schedule__live ${status.open ? 'is-open' : ''}`}>
            <span className="schedule__dot" />
            <div>
              <strong>{status.open ? 'Estamos abiertos' : 'En este momento cerrado'}</strong>
              <span>{status.message}</span>
            </div>
          </div>
        </div>

        <div className="schedule__info">
          <header className="section-head reveal">
            <p className="eyebrow">{schedule.eyebrow}</p>
            <h2 className="section-title">{schedule.title}</h2>
          </header>

          <ul className="schedule__list">
            {schedule.days.map((d, i) => {
              const isToday = d.day === status.today
              return (
                <li
                  key={d.day}
                  className={`schedule__row reveal ${isToday ? 'is-today' : ''} ${!d.open ? 'is-closed' : ''}`}
                  style={{ '--d': `${i * 50}ms` }}
                >
                  <span className="schedule__day">
                    {d.label}
                    {isToday && <em>Hoy</em>}
                  </span>
                  <span className="schedule__hours">
                    {d.open ? (
                      <>
                        <FaClock aria-hidden="true" /> {formatHour(d.open)} – {formatHour(d.close)}
                      </>
                    ) : (
                      'Cerrado'
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
