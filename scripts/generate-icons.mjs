import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const ACCENT = '#c9f75c'
const BG = '#0a0c10'
const WHITE = '#ffffff'

// Barbell + upward arrow, drawn on a 512x512 canvas.
function artwork(color = ACCENT) {
  return `
    <g fill="${color}">
      <rect x="96" y="238" width="320" height="36" rx="18" />
      <rect x="80" y="178" width="46" height="156" rx="18" />
      <rect x="386" y="178" width="46" height="156" rx="18" />
      <rect x="146" y="206" width="34" height="100" rx="14" />
      <rect x="332" y="206" width="34" height="100" rx="14" />
    </g>
    <path d="M256 108 L300 152 H274 V200 H238 V152 H212 Z" fill="${color}" opacity="0.5" />
  `
}

function svg({ color = ACCENT, background = null, scale = 1, size = 512 }) {
  const offset = (512 - 512 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
    ${background ? `<rect width="512" height="512" fill="${background}" />` : ''}
    <g transform="translate(${offset} ${offset}) scale(${scale})">${artwork(color)}</g>
  </svg>`
}

const targets = [
  // Full app icon.
  ['assets/icon.png', 1024, svg({ background: BG })],
  // Android adaptive icon foreground: transparent, safe-zone scaled.
  ['assets/adaptive-icon.png', 1024, svg({ scale: 0.64 })],
  // Android monochrome icon (the OS tints it).
  ['assets/icon-monochrome.png', 1024, svg({ color: WHITE, scale: 0.64 })],
  // Splash artwork is centered on the dark background by expo-splash-screen.
  ['assets/splash-icon.png', 512, svg({ scale: 0.92 })],
  // Android notification icons must be a white silhouette on transparent.
  ['assets/notification-icon.png', 96, svg({ color: WHITE, scale: 0.9 })],
  // Web favicon (Expo still expects one even though web is not a target).
  ['assets/favicon.png', 196, svg({ background: BG })],
]

await mkdir('assets', { recursive: true })
for (const [file, size, source] of targets) {
  await sharp(Buffer.from(source)).png().resize(size, size).toFile(file)
  console.log(`wrote ${file} (${size}x${size})`)
}
