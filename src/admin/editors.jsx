import { serviceIcons } from '../components/icons'
import { AreaField, ColorField, ImageField, ItemFrame, TagsField, TextField, Toggle, moveItem } from './fields'

const ICON_OPTIONS = Object.keys(serviceIcons)

function Grid({ children }) {
  return <div className="form-grid">{children}</div>
}

export function Resumen({ draft }) {
  const openDays = draft.schedule.days.filter((day) => day.open).length
  const cards = [
    ['Servicios', draft.services.items.length],
    ['Planes', draft.plans.items.length],
    ['Fotos', draft.gallery.images.length],
    ['Días abiertos', `${openDays}/7`],
  ]
  return (
    <div className="stack">
      <section className="hero-card">
        <p className="eyebrow">Life Fitness</p>
        <h2>Todo el sitio sale de este panel.</h2>
        <p>
          Cambia textos, precios, horarios, colores y fotos. La vista previa se actualiza al momento.
          Publicar guarda el contenido en el proyecto para que el sitio y el siguiente build lo usen.
        </p>
      </section>
      <div className="stat-row">
        {cards.map(([label, value]) => (
          <article key={label} className="stat-pill">
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </div>
      <section className="card">
        <header className="card__head"><h3>Atajos</h3></header>
        <div className="card__body shortcuts">
          <p><kbd>⌘</kbd><kbd>S</kbd> publica los cambios.</p>
          <p>El enlace <strong>Panel</strong> del pie abre este administrador.</p>
          <p>WhatsApp actual: <strong>{draft.contact.whatsappDisplay || draft.contact.whatsapp}</strong></p>
          <p>Plan destacado: <strong>{draft.plans.items.find((plan) => plan.highlight)?.name || 'Ninguno'}</strong></p>
        </div>
      </section>
    </div>
  )
}

export function MarcaEditor({ draft, edit }) {
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Marca</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Nombre" value={draft.brand.name} onChange={(value) => edit((draftItem) => { draftItem.brand.name = value })} />
            <TextField label="Eslogan" value={draft.brand.tagline} onChange={(value) => edit((draftItem) => { draftItem.brand.tagline = value })} />
          </Grid>
          <ImageField label="Logo" value={draft.brand.logo} onChange={(value) => edit((draftItem) => { draftItem.brand.logo = value })} hint="SVG o PNG con fondo transparente." />
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Colores</h3></header>
        <div className="card__body color-grid">
          {[
            ['primary', 'Principal'],
            ['accent', 'Acento'],
            ['background', 'Fondo'],
            ['surface', 'Superficie'],
            ['text', 'Texto'],
            ['textMuted', 'Texto suave'],
          ].map(([key, label]) => (
            <ColorField
              key={key}
              label={label}
              value={draft.theme[key]}
              onChange={(value) => edit((draftItem) => { draftItem.theme[key] = value })}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export function ContactoEditor({ draft, edit }) {
  const set = (key) => (value) => edit((draftItem) => { draftItem.contact[key] = value })
  const setSocial = (key) => (value) => edit((draftItem) => { draftItem.contact.social[key] = value })
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>WhatsApp y dirección</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="WhatsApp (con código de país)" value={draft.contact.whatsapp} onChange={set('whatsapp')} hint="Solo números. Ejemplo: 50233492923" />
            <TextField label="Número visible" value={draft.contact.whatsappDisplay} onChange={set('whatsappDisplay')} />
            <TextField label="Dirección" value={draft.contact.address} onChange={set('address')} />
            <TextField label="Ciudad" value={draft.contact.city} onChange={set('city')} />
          </Grid>
          <AreaField label="Mensaje de WhatsApp" value={draft.contact.whatsappMessage} onChange={set('whatsappMessage')} rows={3} />
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Mapa</h3></header>
        <div className="card__body">
          <TextField label="Link de compartir (Google Maps)" value={draft.contact.mapsUrl} onChange={set('mapsUrl')} />
          <TextField label="Búsqueda del mapa" value={draft.contact.mapsQuery} onChange={set('mapsQuery')} />
          <AreaField label="URL de mapa embebido" value={draft.contact.mapsEmbed} onChange={set('mapsEmbed')} rows={3} hint="En Google Maps: Compartir → Insertar un mapa → copia el src." />
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Redes</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Facebook" value={draft.contact.social.facebook} onChange={setSocial('facebook')} placeholder="https://" />
            <TextField label="Instagram" value={draft.contact.social.instagram} onChange={setSocial('instagram')} placeholder="https://" />
            <TextField label="TikTok" value={draft.contact.social.tiktok} onChange={setSocial('tiktok')} placeholder="https://" />
          </Grid>
        </div>
      </section>
    </div>
  )
}

export function MenuEditor({ draft, edit }) {
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head">
          <h3>Enlaces</h3>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => edit((draftItem) => { draftItem.nav.push({ label: 'Nueva sección', href: '#inicio' }) })}
          >
            Agregar
          </button>
        </header>
        <div className="card__body stack">
          {draft.nav.map((item, index) => (
            <ItemFrame
              key={`${item.href}-${index}`}
              title={item.label || `Enlace ${index + 1}`}
              index={index}
              total={draft.nav.length}
              onMove={(direction) => edit((draftItem) => { draftItem.nav = moveItem(draftItem.nav, index, direction) })}
              onRemove={() => edit((draftItem) => { draftItem.nav.splice(index, 1) })}
            >
              <Grid>
                <TextField label="Texto" value={item.label} onChange={(value) => edit((draftItem) => { draftItem.nav[index].label = value })} />
                <TextField label="Destino" value={item.href} onChange={(value) => edit((draftItem) => { draftItem.nav[index].href = value })} hint="#servicios, #planes…" />
              </Grid>
            </ItemFrame>
          ))}
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Botón del menú</h3></header>
        <div className="card__body">
          <TextField label="Texto" value={draft.navCta.label} onChange={(value) => edit((draftItem) => { draftItem.navCta.label = value })} hint="Abre WhatsApp." />
        </div>
      </section>
    </div>
  )
}

export function HeroEditor({ draft, edit }) {
  const hero = draft.hero
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Portada</h3></header>
        <div className="card__body">
          <TextField label="Antetítulo" value={hero.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.hero.eyebrow = value })} />
          <TagsField
            label="Título, línea por línea"
            values={hero.titleLines}
            onChange={(value) => edit((draftItem) => { draftItem.hero.titleLines = value })}
            placeholder="Nueva línea"
          />
          <AreaField label="Subtítulo" value={hero.subtitle} onChange={(value) => edit((draftItem) => { draftItem.hero.subtitle = value })} />
          <ImageField label="Foto de fondo" value={hero.image} onChange={(value) => edit((draftItem) => { draftItem.hero.image = value })} />
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Botones y sello</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Botón principal" value={hero.primaryButton.label} onChange={(value) => edit((draftItem) => { draftItem.hero.primaryButton.label = value })} />
            <TextField label="Botón secundario" value={hero.secondaryButton.label} onChange={(value) => edit((draftItem) => { draftItem.hero.secondaryButton.label = value })} />
            <TextField label="Destino del secundario" value={hero.secondaryButton.href} onChange={(value) => edit((draftItem) => { draftItem.hero.secondaryButton.href = value })} />
            <TextField label="Sello superior" value={hero.badge.top} onChange={(value) => edit((draftItem) => { draftItem.hero.badge.top = value })} />
            <TextField label="Precio del sello" value={hero.badge.price} onChange={(value) => edit((draftItem) => { draftItem.hero.badge.price = value })} />
            <TextField label="Sello inferior" value={hero.badge.bottom} onChange={(value) => edit((draftItem) => { draftItem.hero.badge.bottom = value })} />
          </Grid>
        </div>
      </section>
    </div>
  )
}

export function MarqueeEditor({ draft, edit }) {
  return (
    <section className="card">
      <header className="card__head"><h3>Cinta de disciplinas</h3></header>
      <div className="card__body">
        <TagsField
          label="Palabras"
          values={draft.marquee}
          placeholder="Nueva disciplina"
          onChange={(value) => edit((draftItem) => { draftItem.marquee = value })}
        />
      </div>
    </section>
  )
}

export function StatsEditor({ draft, edit }) {
  return (
    <section className="card">
      <header className="card__head">
        <h3>Cifras</h3>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => edit((draftItem) => { draftItem.stats.push({ value: '0', label: 'Nueva cifra' }) })}>Agregar</button>
      </header>
      <div className="card__body stack">
        {draft.stats.map((stat, index) => (
          <ItemFrame
            key={`${stat.label}-${index}`}
            title={stat.label || `Cifra ${index + 1}`}
            index={index}
            total={draft.stats.length}
            onMove={(direction) => edit((draftItem) => { draftItem.stats = moveItem(draftItem.stats, index, direction) })}
            onRemove={() => edit((draftItem) => { draftItem.stats.splice(index, 1) })}
          >
            <Grid>
              <TextField label="Valor" value={stat.value} onChange={(value) => edit((draftItem) => { draftItem.stats[index].value = value })} />
              <TextField label="Etiqueta" value={stat.label} onChange={(value) => edit((draftItem) => { draftItem.stats[index].label = value })} />
            </Grid>
          </ItemFrame>
        ))}
      </div>
    </section>
  )
}

export function ServicesEditor({ draft, edit }) {
  const services = draft.services
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Encabezado</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Antetítulo" value={services.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.services.eyebrow = value })} />
            <TextField label="Título" value={services.title} onChange={(value) => edit((draftItem) => { draftItem.services.title = value })} />
          </Grid>
        </div>
      </section>
      <section className="card">
        <header className="card__head">
          <h3>Servicios</h3>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => edit((draftItem) => {
              draftItem.services.items.push({ name: 'Nuevo servicio', icon: 'functional', text: 'Describe el servicio.', image: '' })
            })}
          >
            Agregar
          </button>
        </header>
        <div className="card__body stack">
          {services.items.map((item, index) => (
            <ItemFrame
              key={`${item.name}-${index}`}
              title={item.name || `Servicio ${index + 1}`}
              index={index}
              total={services.items.length}
              onMove={(direction) => edit((draftItem) => { draftItem.services.items = moveItem(draftItem.services.items, index, direction) })}
              onRemove={() => edit((draftItem) => { draftItem.services.items.splice(index, 1) })}
            >
              <Grid>
                <TextField label="Nombre" value={item.name} onChange={(value) => edit((draftItem) => { draftItem.services.items[index].name = value })} />
                <FieldSelect
                  label="Ícono"
                  value={item.icon}
                  options={ICON_OPTIONS}
                  onChange={(value) => edit((draftItem) => { draftItem.services.items[index].icon = value })}
                />
              </Grid>
              <AreaField label="Texto" value={item.text} onChange={(value) => edit((draftItem) => { draftItem.services.items[index].text = value })} rows={3} />
              <ImageField label="Foto (opcional)" value={item.image || ''} onChange={(value) => edit((draftItem) => { draftItem.services.items[index].image = value })} />
              <Toggle label="Tarjeta destacada" checked={Boolean(item.featured)} onChange={(value) => edit((draftItem) => { draftItem.services.items[index].featured = value })} />
            </ItemFrame>
          ))}
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Tarjeta final</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Título" value={services.moreCard.title} onChange={(value) => edit((draftItem) => { draftItem.services.moreCard.title = value })} />
            <TextField label="Texto" value={services.moreCard.text} onChange={(value) => edit((draftItem) => { draftItem.services.moreCard.text = value })} />
            <TextField label="Botón" value={services.moreCard.button.label} onChange={(value) => edit((draftItem) => { draftItem.services.moreCard.button.label = value })} />
            <TextField label="Destino" value={services.moreCard.button.href} onChange={(value) => edit((draftItem) => { draftItem.services.moreCard.button.href = value })} />
          </Grid>
        </div>
      </section>
    </div>
  )
}

function FieldSelect({ label, value, options, onChange }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__input" value={value || ''} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  )
}

export function PlansEditor({ draft, edit }) {
  const plans = draft.plans
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Sección</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Antetítulo" value={plans.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.plans.eyebrow = value })} />
            <TextField label="Título" value={plans.title} onChange={(value) => edit((draftItem) => { draftItem.plans.title = value })} />
          </Grid>
          <AreaField label="Subtítulo" value={plans.subtitle} onChange={(value) => edit((draftItem) => { draftItem.plans.subtitle = value })} rows={2} />
          <Grid>
            <TextField label="Nota" value={plans.note} onChange={(value) => edit((draftItem) => { draftItem.plans.note = value })} />
            <TextField label="Texto del botón" value={plans.buttonLabel} onChange={(value) => edit((draftItem) => { draftItem.plans.buttonLabel = value })} />
          </Grid>
        </div>
      </section>

      <section className="card">
        <header className="card__head">
          <h3>Planes</h3>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => edit((draftItem) => {
              draftItem.plans.items.push({
                id: `plan-${Date.now()}`,
                name: 'Nuevo plan',
                price: 0,
                period: 'al mes',
                perks: ['Acceso al gimnasio'],
              })
            })}
          >
            Agregar
          </button>
        </header>
        <div className="card__body stack">
          {plans.items.map((plan, index) => (
            <ItemFrame
              key={plan.id || index}
              title={plan.name || `Plan ${index + 1}`}
              index={index}
              total={plans.items.length}
              onMove={(direction) => edit((draftItem) => { draftItem.plans.items = moveItem(draftItem.plans.items, index, direction) })}
              onRemove={() => edit((draftItem) => { draftItem.plans.items.splice(index, 1) })}
              extra={plan.highlight ? <em className="pill">Destacado</em> : null}
            >
              <Grid>
                <TextField label="Nombre" value={plan.name} onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].name = value })} />
                <TextField label="Identificador" value={plan.id} onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].id = value })} hint="Lo usa el recomendador: mes, 3dias, 2semanas, 1semana, sesion." />
                <TextField label="Precio (Q)" type="number" value={plan.price} onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].price = Number(value) })} />
                <TextField label="Periodo" value={plan.period} onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].period = value })} />
                <TextField label="Etiqueta" value={plan.badge || ''} onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].badge = value })} placeholder="Más popular" />
              </Grid>
              <TagsField
                label="Beneficios"
                values={plan.perks || []}
                placeholder="Nuevo beneficio"
                onChange={(value) => edit((draftItem) => { draftItem.plans.items[index].perks = value })}
              />
              <Toggle
                label="Plan destacado"
                checked={Boolean(plan.highlight)}
                onChange={(checked) => edit((draftItem) => {
                  draftItem.plans.items.forEach((item, itemIndex) => { item.highlight = checked && itemIndex === index })
                })}
              />
            </ItemFrame>
          ))}
        </div>
      </section>

      <section className="card">
        <header className="card__head"><h3>Recomendador</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Título" value={plans.finder.title} onChange={(value) => edit((draftItem) => { draftItem.plans.finder.title = value })} />
            <TextField label="Subtítulo" value={plans.finder.subtitle} onChange={(value) => edit((draftItem) => { draftItem.plans.finder.subtitle = value })} />
          </Grid>
          <TextField label="Pregunta 1" value={plans.finder.q1.label} onChange={(value) => edit((draftItem) => { draftItem.plans.finder.q1.label = value })} />
          {plans.finder.q1.options.map((option, index) => (
            <TextField
              key={option.value}
              label={`Opción ${index + 1}`}
              value={option.label}
              onChange={(value) => edit((draftItem) => { draftItem.plans.finder.q1.options[index].label = value })}
            />
          ))}
          <TextField label="Pregunta 2" value={plans.finder.q2.label} onChange={(value) => edit((draftItem) => { draftItem.plans.finder.q2.label = value })} />
          {plans.finder.q2.options.map((option, index) => (
            <TextField
              key={option.value}
              label={`Opción ${index + 1}`}
              value={option.label}
              onChange={(value) => edit((draftItem) => { draftItem.plans.finder.q2.options[index].label = value })}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export function ScheduleEditor({ draft, edit }) {
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Horarios</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Antetítulo" value={draft.schedule.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.schedule.eyebrow = value })} />
            <TextField label="Título" value={draft.schedule.title} onChange={(value) => edit((draftItem) => { draftItem.schedule.title = value })} />
          </Grid>
          <ImageField label="Foto" value={draft.schedule.image} onChange={(value) => edit((draftItem) => { draftItem.schedule.image = value })} />
          <div className="stack">
            {draft.schedule.days.map((day, index) => (
              <article className="hours-row" key={day.day}>
                <TextField label="Día" value={day.label} onChange={(value) => edit((draftItem) => { draftItem.schedule.days[index].label = value })} />
                <Toggle
                  label={day.open ? 'Abierto' : 'Cerrado'}
                  checked={Boolean(day.open)}
                  onChange={(open) => edit((draftItem) => {
                    draftItem.schedule.days[index].open = open ? (day.open || '05:00') : null
                    draftItem.schedule.days[index].close = open ? (day.close || '21:00') : null
                  })}
                />
                <TextField
                  label="Abre"
                  type="time"
                  value={day.open || ''}
                  onChange={(value) => edit((draftItem) => { draftItem.schedule.days[index].open = value || null })}
                />
                <TextField
                  label="Cierra"
                  type="time"
                  value={day.close || ''}
                  onChange={(value) => edit((draftItem) => { draftItem.schedule.days[index].close = value || null })}
                />
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function CoachEditor({ draft, edit }) {
  return (
    <section className="card">
      <header className="card__head"><h3>Coach</h3></header>
      <div className="card__body">
        <Grid>
          <TextField label="Antetítulo" value={draft.coach.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.coach.eyebrow = value })} />
          <TextField label="Firma" value={draft.coach.signature} onChange={(value) => edit((draftItem) => { draftItem.coach.signature = value })} />
        </Grid>
        <TagsField
          label="Palabras de la batería"
          values={draft.coach.batteryWords}
          placeholder="Nueva palabra"
          onChange={(value) => edit((draftItem) => { draftItem.coach.batteryWords = value })}
        />
        <AreaField label="Texto" value={draft.coach.text} onChange={(value) => edit((draftItem) => { draftItem.coach.text = value })} />
        <ImageField label="Foto" value={draft.coach.image} onChange={(value) => edit((draftItem) => { draftItem.coach.image = value })} />
      </div>
    </section>
  )
}

export function GalleryEditor({ draft, edit }) {
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Encabezado</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Antetítulo" value={draft.gallery.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.gallery.eyebrow = value })} />
            <TextField label="Título" value={draft.gallery.title} onChange={(value) => edit((draftItem) => { draftItem.gallery.title = value })} />
          </Grid>
        </div>
      </section>
      <section className="card">
        <header className="card__head">
          <h3>Fotos</h3>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => edit((draftItem) => { draftItem.gallery.images.push({ src: '', alt: 'Nueva foto' }) })}
          >
            Agregar
          </button>
        </header>
        <div className="card__body stack">
          {draft.gallery.images.map((image, index) => (
            <ItemFrame
              key={`${image.src}-${index}`}
              title={image.alt || `Foto ${index + 1}`}
              index={index}
              total={draft.gallery.images.length}
              onMove={(direction) => edit((draftItem) => { draftItem.gallery.images = moveItem(draftItem.gallery.images, index, direction) })}
              onRemove={() => edit((draftItem) => { draftItem.gallery.images.splice(index, 1) })}
            >
              <ImageField label="Imagen" value={image.src} onChange={(value) => edit((draftItem) => { draftItem.gallery.images[index].src = value })} />
              <TextField label="Descripción" value={image.alt} onChange={(value) => edit((draftItem) => { draftItem.gallery.images[index].alt = value })} />
              <div className="toggle-row">
                <Toggle label="Ancha" checked={Boolean(image.wide)} onChange={(value) => edit((draftItem) => { draftItem.gallery.images[index].wide = value })} />
                <Toggle label="Alta" checked={Boolean(image.tall)} onChange={(value) => edit((draftItem) => { draftItem.gallery.images[index].tall = value })} />
              </div>
            </ItemFrame>
          ))}
        </div>
      </section>
    </div>
  )
}

export function CtaEditor({ draft, edit }) {
  return (
    <section className="card">
      <header className="card__head"><h3>Llamado a la acción</h3></header>
      <div className="card__body">
        <Grid>
          <TextField label="Palabra pequeña" value={draft.cta.small} onChange={(value) => edit((draftItem) => { draftItem.cta.small = value })} />
          <TextField label="Palabra grande" value={draft.cta.big} onChange={(value) => edit((draftItem) => { draftItem.cta.big = value })} />
        </Grid>
        <AreaField label="Texto" value={draft.cta.text} onChange={(value) => edit((draftItem) => { draftItem.cta.text = value })} rows={3} />
        <TextField label="Botón" value={draft.cta.button.label} onChange={(value) => edit((draftItem) => { draftItem.cta.button.label = value })} />
        <ImageField label="Foto" value={draft.cta.image} onChange={(value) => edit((draftItem) => { draftItem.cta.image = value })} />
      </div>
    </section>
  )
}

export function LocationEditor({ draft, edit }) {
  return (
    <div className="stack">
      <section className="card">
        <header className="card__head"><h3>Ubicación</h3></header>
        <div className="card__body">
          <Grid>
            <TextField label="Antetítulo" value={draft.location.eyebrow} onChange={(value) => edit((draftItem) => { draftItem.location.eyebrow = value })} />
            <TextField label="Título" value={draft.location.title} onChange={(value) => edit((draftItem) => { draftItem.location.title = value })} />
          </Grid>
          <p className="field__hint">La dirección, el mapa y WhatsApp se editan en Contacto.</p>
        </div>
      </section>
      <section className="card">
        <header className="card__head"><h3>Pie de página</h3></header>
        <div className="card__body">
          <TextField label="Frase grande" value={draft.footer.phrase} onChange={(value) => edit((draftItem) => { draftItem.footer.phrase = value })} />
        </div>
      </section>
    </div>
  )
}
