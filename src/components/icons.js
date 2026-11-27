import { GiWeightLiftingUp, GiTyre, GiBodyBalance, GiRopeCoil, GiCycling, GiBoxingGlove, GiLightningFrequency } from 'react-icons/gi'
import { MdTimer, MdMusicNote } from 'react-icons/md'

/** Íconos disponibles para los servicios (clave usada en siteContent.services.items[].icon) */
export const serviceIcons = {
  machine: GiWeightLiftingUp,
  crossfit: GiTyre,
  functional: GiBodyBalance,
  trx: GiRopeCoil,
  spinning: GiCycling,
  boxing: GiBoxingGlove,
  hiit: GiLightningFrequency,
  tabata: MdTimer,
  zumba: MdMusicNote,
}
