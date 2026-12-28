export const CAR_PARTS = [
  { key: 'engine', label: 'Engine', position: { x: 1.35, y: 0.66, z: 0 }, keywords: ['engine', 'motor', 'piston', 'spark', 'oil', 'belt', 'gasket', 'turbo', 'filter', 'injector', 'pump'] },
  { key: 'radiator', label: 'Cooling', position: { x: 1.93, y: 0.58, z: 0 }, keywords: ['radiator', 'coolant', 'cooling', 'thermostat', 'fan'] },
  { key: 'battery', label: 'Battery', position: { x: 0.98, y: 0.72, z: 0.52 }, keywords: ['battery', 'alternator', 'starter'] },
  { key: 'transmission', label: 'Transmission', position: { x: 0.55, y: 0.42, z: 0 }, keywords: ['transmission', 'gearbox', 'clutch', 'gear', 'driveshaft', 'axle'] },
  { key: 'exhaust', label: 'Exhaust', position: { x: -1.6, y: 0.28, z: -0.4 }, keywords: ['exhaust', 'muffler', 'catalytic', 'silencer'] },
  { key: 'suspension', label: 'Suspension', position: { x: 1.35, y: 0.66, z: 0.6 }, keywords: ['suspension', 'shock', 'strut', 'spring', 'absorber', 'control arm'] },
  { key: 'brakes', label: 'Brakes', position: { x: 1.35, y: 0.34, z: 0.72 }, keywords: ['brake', 'caliper', 'rotor', 'disc'] },
  { key: 'wheels', label: 'Wheels', position: { x: 1.35, y: 0.34, z: 0.9 }, keywords: ['wheel', 'tire', 'tyre', 'rim', 'hub'] },
  { key: 'interior', label: 'Interior', position: { x: -0.1, y: 0.8, z: 0.35 }, keywords: ['seat', 'interior', 'steering', 'dashboard', 'carpet', 'mat'] },
  { key: 'hood', label: 'Hood', position: { x: 1.5, y: 0.93, z: 0 }, keywords: ['hood', 'bonnet'] },
  { key: 'windows', label: 'Windows', position: { x: 0.62, y: 1.22, z: 0 }, keywords: ['window', 'windshield', 'windscreen', 'glass', 'wiper'] },
  { key: 'roof', label: 'Roof', position: { x: -0.3, y: 1.47, z: 0 }, keywords: ['roof', 'sunroof', 'antenna'] },
  { key: 'doors', label: 'Doors', position: { x: 0.1, y: 0.66, z: 0.92 }, keywords: ['door', 'handle', 'lock'] },
  { key: 'mirrors', label: 'Mirrors', position: { x: 0.72, y: 1.06, z: 1 }, keywords: ['mirror'] },
  { key: 'trunk', label: 'Trunk', position: { x: -1.85, y: 1.04, z: 0 }, keywords: ['trunk', 'boot', 'tailgate'] },
  { key: 'front-bumper', label: 'Front bumper', position: { x: 2.2, y: 0.45, z: 0 }, keywords: ['front bumper', 'grille', 'bumper'] },
  { key: 'rear-bumper', label: 'Rear bumper', position: { x: -2.2, y: 0.45, z: 0 }, keywords: ['rear bumper'] },
  { key: 'headlights', label: 'Headlights', position: { x: 2.13, y: 0.72, z: 0.62 }, keywords: ['headlight', 'headlamp', 'fog', 'bulb', 'lamp'] },
  { key: 'taillights', label: 'Tail lights', position: { x: -2.18, y: 0.8, z: 0.62 }, keywords: ['tail light', 'taillight', 'rear light', 'rear lamp'] },
  { key: 'body', label: 'Body panels', position: { x: -1.35, y: 0.9, z: 0.88 }, keywords: ['fender', 'body', 'panel', 'paint'] },
]

export const PART_BY_KEY = Object.fromEntries(CAR_PARTS.map((part) => [part.key, part]))

// The longest matching keyword wins, so "rear bumper" beats "bumper" and "brake disc" beats "disc".
export function guessPart(text) {
  const haystack = ` ${text.toLowerCase()}`
  let best = null
  for (const part of CAR_PARTS) {
    for (const keyword of part.keywords) {
      if (haystack.includes(` ${keyword}`) && keyword.length > (best?.length ?? 0)) best = { key: part.key, length: keyword.length }
    }
  }
  return best?.key ?? null
}
