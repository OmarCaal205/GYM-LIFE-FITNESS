import useReveal from './hooks/useReveal'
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

export default function App() {
  useReveal()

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
