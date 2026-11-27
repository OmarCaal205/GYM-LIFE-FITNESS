/**
 * ============================================================
 *  CONTENIDO CENTRAL DEL SITIO — LIFE FITNESS
 * ============================================================
 *  Todo lo que se ve en la página (textos, colores, botones,
 *  precios, horarios, fotos) sale de este archivo.
 *
 *  👉 En la fase 2, el PANEL ADMINISTRATIVO editará este mismo
 *     objeto y lo guardará (localStorage / base de datos).
 *     Los componentes NO tienen textos "quemados".
 * ============================================================
 */

const siteContent = {
  /* ---------- Colores del tema (se convierten en variables CSS) ---------- */
  theme: {
    primary: '#1E9B26', // verde de la marca
    accent: '#B6F23A', // verde neón (flyers)
    background: '#070908',
    surface: '#101412',
    text: '#F2F5F3',
    textMuted: '#9AA5A0',
  },

  /* ---------- Datos generales ---------- */
  brand: {
    name: 'Life Fitness',
    tagline: 'Entrenamiento Total',
    logo: '/logo.svg',
  },

  contact: {
    whatsapp: '50233492923', 
    whatsappDisplay: '3349 2923',
    whatsappMessage: '¡Hola Life Fitness! 👋 Quiero información para inscribirme.',
    address: 'Barrio El Recreo, Zona 3',
    mapsUrl: 'https://maps.app.goo.gl/1pXJEbcUA2aftYiS9',            // link de "Compartir" en Google Maps
    mapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3845.2829940871547!2d-90.36871661403858!3d15.469202805810506!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x858a41da26ef1727%3A0x22c16b7edbfd51da!2slife%20fitness%20gym!5e0!3m2!1ses!2sgt!4v1795750436441!5m2!1ses!2sgt', 
    city: 'Cobán, Alta Verapaz',
    mapsQuery: 'Barrio El Recreo Zona 3 Cobán Alta Verapaz Guatemala',
    social: {
      facebook: '',
      instagram: '',
      tiktok: '',
    },
  },

  /* ---------- Menú ---------- */
  nav: [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Planes', href: '#planes' },
    { label: 'Horarios', href: '#horarios' },
    { label: 'Galería', href: '#galeria' },
    { label: 'Ubicación', href: '#ubicacion' },
  ],
  navCta: { label: 'Inscríbete', action: 'whatsapp' },

  /* ---------- Portada ---------- */
  hero: {
    eyebrow: 'Gimnasio multideportivo · Cobán, Zona 3',
    titleLines: ['Entrena', 'sin', 'límites'],
    subtitle:
      'Máquinas, CrossFit, funcional, spinning, TRX, boxeo y más, en un solo lugar. Cuida tu cuerpo, mejora tu vida.',
    image: '/images/funcional.webp',
    primaryButton: { label: 'Inscríbete gratis', action: 'whatsapp' },
    secondaryButton: { label: 'Ver planes', href: '#planes' },
    badge: { top: 'Mensualidad', price: 'Q250', bottom: 'Inscripción GRATIS' },
  },

  /* ---------- Cinta animada ---------- */
  marquee: ['HIIT', 'CrossFit', 'Tabata', 'Máquinas', 'Spinning', 'Functional Training', 'TRX', 'Boxeo', 'Zumba'],

  /* ---------- Cifras ---------- */
  stats: [
    { value: '9+', label: 'Disciplinas' },
    { value: '16 h', label: 'Abierto de lunes a viernes' },
    { value: 'Q0', label: 'Inscripción' },
    { value: '6', label: 'Días a la semana' },
  ],

  /* ---------- Servicios ---------- */
  services: {
    eyebrow: 'Nuestros servicios',
    title: 'Todo tu entrenamiento en un solo lugar',
    items: [
      { name: 'Máquinas', icon: 'machine', image: '/images/zona-maquinas.webp', text: 'Zona completa de pesas y máquinas para trabajar fuerza e hipertrofia.', featured: true },
      { name: 'CrossFit', icon: 'crossfit', image: '/images/llanta.webp', text: 'Entrenamientos de alta intensidad con llantas, cajones, barras y kettlebells.' },
      { name: 'Functional Training', icon: 'functional', image: '/images/sentadilla.webp', text: 'Movimientos naturales para ganar fuerza, equilibrio y resistencia.' },
      { name: 'TRX', icon: 'trx', image: '/images/trx.webp', text: 'Entrenamiento en suspensión con tu propio peso corporal.' },
      { name: 'Spinning', icon: 'spinning', text: 'Clases de ciclismo indoor con música para quemar calorías.' },
      { name: 'Boxeo', icon: 'boxing', text: 'Técnica, cardio y descarga de estrés en el ring.' },
      { name: 'HIIT', icon: 'hiit', text: 'Intervalos de alta intensidad: máximo resultado en poco tiempo.' },
      { name: 'Tabata', icon: 'tabata', text: '20 segundos a tope, 10 de descanso. Puro poder.' },
      { name: 'Zumba', icon: 'zumba', text: 'Baila, diviértete y entrena sin darte cuenta.' },
    ],
    moreCard: { title: 'Y mucho más', text: 'Somos un gimnasio multideportivo. Ven a conocernos.', button: { label: 'Ver planes', href: '#planes' } },
  },

  /* ---------- Planes ---------- */
  plans: {
    eyebrow: 'Planes y precios',
    title: 'Elige tu plan',
    subtitle: 'Sin contratos y con inscripción gratis. Paga solo lo que vas a usar.',
    note: 'Inscripción GRATIS en todos los planes',
    items: [
      { id: 'mes', name: 'Mes', price: 250, period: 'al mes', highlight: true, badge: 'Más popular', perks: ['Acceso ilimitado', 'Todas las áreas', 'Clases grupales', 'Menos de Q8.50 al día'] },
      { id: '3dias', name: '3 días x semana', price: 200, period: 'al mes', perks: ['3 días a la semana', 'Todas las áreas', 'Ideal si tienes poco tiempo'] },
      { id: '2semanas', name: '2 semanas', price: 150, period: '15 días', perks: ['Acceso ilimitado', 'Todas las áreas'] },
      { id: '1semana', name: '1 semana', price: 100, period: '7 días', perks: ['Acceso ilimitado', 'Ideal si estás de visita'] },
      { id: 'sesion', name: '1 sesión', price: 20, period: 'por día', perks: ['Ven a probar', 'Acceso por un día'] },
    ],
    buttonLabel: 'Lo quiero',
    finder: {
      title: '¿No sabes cuál elegir?',
      subtitle: 'Responde 2 preguntas y te recomendamos un plan.',
      q1: { label: '¿Por cuánto tiempo quieres entrenar?', options: [
        { label: 'Solo quiero probar', value: 'try' },
        { label: '1 semana', value: 'week' },
        { label: '2 semanas', value: 'twoweeks' },
        { label: 'Un mes o más', value: 'month' },
      ] },
      q2: { label: '¿Cuántos días por semana?', options: [
        { label: '3 o menos', value: 'few' },
        { label: '4 o más', value: 'many' },
      ] },
    },
  },

  /* ---------- Horarios ---------- */
  schedule: {
    eyebrow: 'Horarios',
    title: 'Te esperamos',
    timezone: 'America/Guatemala',
    // day: 0 = domingo ... 6 = sábado. Horas en formato 24 h.
    days: [
      { day: 1, label: 'Lunes', open: '05:00', close: '21:00' },
      { day: 2, label: 'Martes', open: '05:00', close: '21:00' },
      { day: 3, label: 'Miércoles', open: '05:00', close: '21:00' },
      { day: 4, label: 'Jueves', open: '05:00', close: '21:00' },
      { day: 5, label: 'Viernes', open: '05:00', close: '21:00' },
      { day: 6, label: 'Sábado', open: '07:00', close: '12:00' },
      { day: 0, label: 'Domingo', open: null, close: null },
    ],
    image: '/images/fachada.webp',
  },

  /* ---------- Coach / Motivación ---------- */
  coach: {
    eyebrow: 'Mentalidad',
    batteryWords: ['No', 'puedes', 'estar', 'al', '100%', 'todos', 'los', 'días', 'y', 'está', 'bien'],
    signature: 'Elías Coach GT',
    text: 'Entrenadores que te acompañan en cada repetición. Aquí no se trata de ser perfecto, se trata de no rendirse.',
    image: '/images/entrenador-personal.webp',
  },

  /* ---------- Galería ---------- */
  gallery: {
    eyebrow: 'Galería',
    title: 'Así se vive Life Fitness',
    images: [
      { src: '/images/comunidad.webp', alt: 'Grupo de alumnos celebrando después de entrenar', wide: true },
      { src: '/images/trx.webp', alt: 'Clase de TRX en el área funcional', tall: true },
      { src: '/images/fuerza.webp', alt: 'Atleta preparándose en la barra', tall: true },
      { src: '/images/coach-entreno.webp', alt: 'Coach guiando un entrenamiento', tall: true },
      { src: '/images/funcional.webp', alt: 'Área funcional con grama sintética' },
      { src: '/images/atletas.webp', alt: 'Atletas de Life Fitness posando en la zona de pesas', tall: true },
      { src: '/images/zona-maquinas.webp', alt: 'Zona de máquinas' },
      { src: '/images/llanta.webp', alt: 'Volteo de llanta en CrossFit' },
      { src: '/images/sentadilla.webp', alt: 'Sentadilla con mancuerna' },
      { src: '/images/fachada.webp', alt: 'Fachada del gimnasio Life Fitness en Cobán', wide: true },
    ],
  },

  /* ---------- Llamado a la acción ---------- */
  cta: {
    small: 'Prohibido',
    big: 'Rendirse',
    text: 'Respira hondo y sigue adelante. Tu primera clase te está esperando.',
    image: '/images/comunidad.webp',
    button: { label: 'Escríbenos por WhatsApp', action: 'whatsapp' },
  },

  /* ---------- Ubicación ---------- */
  location: {
    eyebrow: 'Ubicación',
    title: 'Visítanos en Cobán',
  },

  footer: {
    phrase: '¡Entrena, logra tus metas!',
  },
}

export default siteContent
