import './styles/global.css' // primero, para que los estilos de cada componente puedan sobrescribirlo
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SiteContentProvider } from './context/SiteContentContext'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SiteContentProvider>
      <App />
    </SiteContentProvider>
  </StrictMode>,
)
