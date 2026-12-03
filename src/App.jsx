import useReveal from './hooks/useReveal'
import AdminApp from './admin/AdminApp'
import SurveyPage from './survey/SurveyPage'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Stats from './components/Stats'
import Services from './components/Services'
import Plans from './components/Plans'
import Coach from './components/Coach'
import Schedule from './components/Schedule'
import Gallery from './components/Gallery'
import CallToAction from './components/CallToAction'
import Location from './components/Location'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import EnergyBar from './components/EnergyBar'

function sitePath() {
  return window.location.pathname.replace(/\/$/, '') || '/'
}

function isAdminPath() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  return sitePath() === `${base}/admin`
}

function surveyIdFromPath() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const prefix = `${base}/asistencia/`
  const path = sitePath()
  if (!path.startsWith(prefix)) return null
  const id = decodeURIComponent(path.slice(prefix.length))
  return /^[A-Za-z0-9_-]{8,24}$/.test(id) ? id : null
}

export default function App() {
  useReveal()

  const surveyId = surveyIdFromPath()
  if (surveyId) return <SurveyPage id={surveyId} />
  if (isAdminPath()) return <AdminApp />

  return (
    <>
      <EnergyBar />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Stats />
        <Services />
        <Plans />
        <Coach />
        <Schedule />
        <Gallery />
        <CallToAction />
        <Location />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
