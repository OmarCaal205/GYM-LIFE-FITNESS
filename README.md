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

## Panel administrativo

Con el sitio corriendo (`npm run dev`), abre [http://localhost:5173/admin](http://localhost:5173/admin).

La primera vez creas una contraseña (queda en `data/admin-auth.json`, fuera de git).
Desde el panel se edita todo el contenido: textos, colores, precios, horarios, redes y fotos.
**Publicar** escribe `public/content.json`, que el sitio carga encima de `src/data/siteContent.js`.
La vista previa muestra el borrador al instante. `⌘S` también publica.

En **Asistencia** se crea una encuesta de una clase (Functional Training u otra), con fecha y hora.
El panel da un enlace para mandar por WhatsApp. Quien lo abre deja su nombre, su número y si va.
La lista y el conteo quedan en el panel y se guardan en `data/attendance.json` (fuera de git).
Ese enlace funciona mientras el sitio corre con `npm run dev` o `npm run preview`, y en los celulares hay que abrirlo con la IP de la red, no con `localhost`.

## Pendientes por confirmar con el cliente

- Horario del sábado: un flyer dice 6:00 am y el más reciente 7:00 am (se usó 7:00 am – 12:00 pm).
- Enlaces de Facebook, Instagram y TikTok (`contact.social`): aparecen solos al llenarlos.
