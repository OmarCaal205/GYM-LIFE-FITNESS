# Life Fitness — Sitio web

Sitio web del gimnasio **Life Fitness · Entrenamiento Total** (Cobán, Zona 3).
Hecho con **React 19 + Vite 6**. Funciona en PC, tablet, Android y iOS.

## Cómo correrlo

```bash
npm install
npm run dev        # abre http://localhost:5173 (y en tu celular con la IP que muestra la terminal)
npm run build      # genera la carpeta dist/ lista para subir al hosting
npm run preview    # prueba la versión final
```

## Estructura

```
life-fitness/
├── index.html                 # SEO, fuentes, favicon
├── public/
│   ├── logo.svg               # logo reconstruido en vector
│   ├── favicon.svg
│   └── images/                # fotos optimizadas (.webp)
└── src/
    ├── main.jsx               # punto de entrada
    ├── App.jsx                # orden de las secciones
    ├── data/
    │   └── siteContent.js     # ⭐ TODO el contenido: textos, colores, precios, horarios, fotos
    ├── context/
    │   └── SiteContentContext.jsx  # reparte el contenido y aplica los colores (listo para el panel admin)
    ├── hooks/
    │   ├── useReveal.js       # animaciones al hacer scroll
    │   └── useOpenStatus.js   # "Abierto ahora / Cerrado" en hora de Guatemala
    ├── utils/whatsapp.js      # enlaces de WhatsApp con mensaje prellenado
    ├── styles/global.css      # variables de diseño, botones, tipografía
    └── components/            # una carpeta por sección (JSX + CSS)
        ├── Navbar             ├── Coach (baterías animadas)
        ├── Hero               ├── Schedule (horario en vivo)
        ├── Marquee            ├── Gallery (con visor y swipe)
        ├── Stats              ├── CallToAction
        ├── Services (bento)   ├── Location (mapa + Cómo llegar/Waze)
        ├── Plans (+ recomendador) ├── Footer
        ├── EnergyBar (batería de scroll)
        └── WhatsAppButton
```

## Para editar contenido

Todo está en `src/data/siteContent.js`. Ningún componente tiene textos fijos.
Para cambiar el color principal, por ejemplo, edita `theme.primary`.

## Fase 2: panel administrativo

`SiteContentContext` ya expone `updateContent()` y `resetContent()`.
El panel solo tiene que editar el objeto de contenido y llamar `updateContent(nuevo)`;
hoy se guarda en `localStorage` y luego se puede conectar a una base de datos (Firebase, Supabase, etc.).

## Pendientes por confirmar con el cliente

- Horario del sábado: un flyer dice 6:00 am y el más reciente 7:00 am (se usó 7:00 am – 12:00 pm).
- Enlaces de Facebook, Instagram y TikTok (`contact.social`): aparecen solos al llenarlos.
