import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, FrontSide, Group, Mesh,
  MeshStandardMaterial, Shape, TorusGeometry, TubeGeometry, Vector3,
} from 'three'

const AXLES = [1.35, -1.35]
const SIDES = [1, -1]
const WHEEL_Y = 0.34
const ARCH = 0.43

const COLORS = {
  paint: 0x2f7f98, glass: 0x9cc4d3, rubber: 0x1a1f23, alloy: 0xb9c4ca, iron: 0x6b7880,
  dark: 0x333d44, steel: 0x8d9aa1, seat: 0x7a6a5c, headlight: 0xeaf4f8, taillight: 0xb3262b,
}

function polygon(points) {
  const shape = new Shape()
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  shape.closePath()
  return shape
}

// Extrudes a side-view outline across the car's width, centred on z.
function extrude(shape, width, z = 0, bevel = 0.03) {
  const geometry = new ExtrudeGeometry(shape, {
    depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20,
  })
  geometry.translate(0, 0, z - width / 2 + bevel)
  return geometry
}

// Leans everything above the beltline inwards, like a real cabin.
function taper(geometry, from = 0.98, amount = 0.38) {
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const rise = Math.max(0, position.getY(i) - from)
    position.setZ(i, position.getZ(i) * (1 - rise * amount))
  }
  geometry.computeVertexNormals()
  return geometry
}

function bodyOutline() {
  const shape = new Shape()
  shape.moveTo(-2.08, 0.3)
  shape.lineTo(AXLES[1] - ARCH, 0.26)
  shape.absarc(AXLES[1], WHEEL_Y, ARCH, Math.PI, 0, true)
  shape.lineTo(AXLES[0] - ARCH, 0.26)
  shape.absarc(AXLES[0], WHEEL_Y, ARCH, Math.PI, 0, true)
  shape.lineTo(2.08, 0.3)
  shape.lineTo(2.12, 0.74)
  shape.quadraticCurveTo(1.7, 0.87, 0.98, 0.93)
  shape.lineTo(-1.5, 0.98)
  shape.lineTo(-2.1, 0.94)
  shape.closePath()
  return shape
}

export function buildCar() {
  const car = new Group()
  const meshes = []

  function add(part, geometry, color, { at = [0, 0, 0], turn = [0, 0, 0], shell = false, opacity = 1, metalness = 0.25, roughness = 0.5 } = {}) {
    const material = new MeshStandardMaterial({ color, metalness, roughness, opacity, transparent: opacity < 1, side: shell ? DoubleSide : FrontSide })
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...at)
    mesh.rotation.set(...turn)
    mesh.castShadow = opacity === 1
    mesh.userData = { part, shell, color, opacity }
    car.add(mesh)
    meshes.push(mesh)
    return mesh
  }

  const paint = { shell: true, metalness: 0.35, roughness: 0.32 }

  add('body', extrude(bodyOutline(), 1.76, 0, 0.05), COLORS.paint, paint)
  add('hood', extrude(polygon([[2.06, 0.8], [1.6, 0.9], [0.98, 0.96], [0.98, 1], [1.6, 0.945], [2.08, 0.84]]), 1.56, 0, 0.01), COLORS.paint, paint)
  add('trunk', extrude(polygon([[-1.56, 1.01], [-2.12, 0.97], [-2.14, 1.02], [-1.56, 1.06]]), 1.5, 0, 0.01), COLORS.paint, paint)
  add('front-bumper', extrude(polygon([[2.08, 0.26], [2.24, 0.3], [2.27, 0.58], [2.14, 0.62]]), 1.8, 0, 0.03), COLORS.dark, { ...paint, roughness: 0.6 })
  add('rear-bumper', extrude(polygon([[-2.08, 0.26], [-2.22, 0.3], [-2.25, 0.6], [-2.1, 0.64]]), 1.8, 0, 0.03), COLORS.dark, { ...paint, roughness: 0.6 })

  const cabin = polygon([[0.95, 0.96], [0.2, 1.42], [-0.85, 1.43], [-1.52, 1.0]])
  add('windows', taper(extrude(cabin, 1.6, 0, 0.03)), COLORS.glass, { shell: true, opacity: 0.42, roughness: 0.08, metalness: 0.1 })
  add('roof', taper(extrude(polygon([[0.27, 1.42], [-0.92, 1.43], [-0.86, 1.49], [-0.3, 1.505], [0.18, 1.48]]), 1.62, 0, 0.02)), COLORS.paint, paint)

  for (const side of SIDES) {
    const doorZ = side * 0.9
    add('doors', extrude(polygon([[0.88, 0.34], [0.88, 0.92], [0.02, 0.94], [0.02, 0.34]]), 0.05, doorZ, 0.012), COLORS.paint, paint)
    add('doors', extrude(polygon([[-0.02, 0.34], [-0.02, 0.94], [-0.98, 0.955], [-0.86, 0.6], [-0.78, 0.34]]), 0.05, doorZ, 0.012), COLORS.paint, paint)
    add('doors', new BoxGeometry(0.16, 0.025, 0.03), COLORS.alloy, { ...paint, at: [0.16, 0.82, side * 0.935] })
    add('doors', new BoxGeometry(0.16, 0.025, 0.03), COLORS.alloy, { ...paint, at: [-0.76, 0.83, side * 0.935] })
    add('mirrors', new BoxGeometry(0.12, 0.13, 0.2), COLORS.paint, { ...paint, at: [0.72, 1.05, side * 0.97] })
    add('headlights', extrude(polygon([[1.86, 0.71], [2.17, 0.65], [2.16, 0.76], [1.9, 0.81]]), 0.42, side * 0.7, 0.015), COLORS.headlight, { ...paint, roughness: 0.15 })
    add('taillights', extrude(polygon([[-1.95, 0.76], [-2.17, 0.74], [-2.16, 0.89], [-1.95, 0.89]]), 0.4, side * 0.71, 0.015), COLORS.taillight, { ...paint, roughness: 0.2 })
  }

  for (const x of AXLES) {
    for (const side of SIDES) {
      const flat = [Math.PI / 2, 0, 0]
      add('wheels', new TorusGeometry(0.255, 0.085, 14, 36), COLORS.rubber, { at: [x, WHEEL_Y, side * 0.8], roughness: 0.9, metalness: 0 })
      add('wheels', new TorusGeometry(0.255, 0.085, 14, 36), COLORS.rubber, { at: [x, WHEEL_Y, side * 0.73], roughness: 0.9, metalness: 0 })
      add('wheels', new TorusGeometry(0.19, 0.018, 8, 32), COLORS.alloy, { at: [x, WHEEL_Y, side * 0.85], metalness: 0.7 })
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + Math.PI / 2
        add('wheels', new BoxGeometry(0.17, 0.045, 0.03), COLORS.alloy, {
          at: [x + Math.cos(angle) * 0.1, WHEEL_Y + Math.sin(angle) * 0.1, side * 0.85], turn: [0, 0, angle], metalness: 0.7,
        })
      }
      add('brakes', new CylinderGeometry(0.16, 0.16, 0.03, 32), COLORS.iron, { at: [x, WHEEL_Y, side * 0.74], turn: flat, metalness: 0.8, roughness: 0.35 })
      add('brakes', new BoxGeometry(0.1, 0.13, 0.08), COLORS.taillight, { at: [x - 0.13, WHEEL_Y + 0.04, side * 0.72] })
      add('suspension', new CylinderGeometry(0.03, 0.03, 0.44, 12), COLORS.alloy, { at: [x, 0.62, side * 0.56], metalness: 0.7 })
      for (let i = 0; i < 6; i++) {
        add('suspension', new TorusGeometry(0.075, 0.013, 8, 20), COLORS.steel, { at: [x, 0.54 + i * 0.05, side * 0.56], turn: flat })
      }
    }
    add('suspension', new CylinderGeometry(0.03, 0.03, 1.3, 12), COLORS.iron, { at: [x, WHEEL_Y, 0], turn: [Math.PI / 2, 0, 0] })
  }

  add('engine', new BoxGeometry(0.52, 0.3, 0.5), COLORS.iron, { at: [1.35, 0.55, 0], metalness: 0.6 })
  add('engine', new BoxGeometry(0.46, 0.1, 0.34), COLORS.dark, { at: [1.35, 0.75, 0] })
  for (let i = 0; i < 4; i++) {
    add('engine', new CylinderGeometry(0.035, 0.035, 0.05, 16), COLORS.alloy, { at: [1.185 + i * 0.11, 0.82, 0], metalness: 0.7 })
    add('engine', new CylinderGeometry(0.025, 0.025, 0.2, 12), COLORS.steel, { at: [1.185 + i * 0.11, 0.62, 0.32], turn: [Math.PI / 2, 0, 0] })
  }
  add('engine', new CylinderGeometry(0.09, 0.09, 0.04, 24), COLORS.alloy, { at: [1.64, 0.52, 0], turn: [0, 0, Math.PI / 2], metalness: 0.7 })

  add('radiator', new BoxGeometry(0.07, 0.34, 0.95), COLORS.alloy, { at: [1.93, 0.55, 0], metalness: 0.6 })
  for (const z of [-0.23, 0.23]) add('radiator', new CylinderGeometry(0.14, 0.14, 0.03, 24), COLORS.dark, { at: [1.86, 0.55, z], turn: [0, 0, Math.PI / 2] })

  add('battery', new BoxGeometry(0.24, 0.2, 0.2), COLORS.dark, { at: [0.98, 0.68, 0.45] })
  add('battery', new CylinderGeometry(0.022, 0.022, 0.05, 12), COLORS.taillight, { at: [0.92, 0.8, 0.45] })
  add('battery', new CylinderGeometry(0.022, 0.022, 0.05, 12), COLORS.alloy, { at: [1.04, 0.8, 0.45] })

  add('transmission', new CylinderGeometry(0.19, 0.12, 0.55, 20), COLORS.alloy, { at: [0.78, 0.45, 0], turn: [0, 0, -Math.PI / 2], metalness: 0.6 })
  add('transmission', new CylinderGeometry(0.035, 0.035, 1.8, 12), COLORS.iron, { at: [-0.4, 0.38, 0], turn: [0, 0, Math.PI / 2], metalness: 0.6 })
  add('transmission', new CylinderGeometry(0.12, 0.12, 0.2, 20), COLORS.iron, { at: [-1.35, 0.36, 0], turn: [Math.PI / 2, 0, 0] })

  const pipe = new CatmullRomCurve3([[1.3, 0.42, -0.34], [0.8, 0.27, -0.34], [-0.9, 0.27, -0.3], [-1.35, 0.5, -0.32], [-1.75, 0.32, -0.42], [-2.3, 0.3, -0.42]].map((p) => new Vector3(...p)))
  add('exhaust', new TubeGeometry(pipe, 60, 0.032, 10), COLORS.steel, { metalness: 0.6 })
  add('exhaust', new CylinderGeometry(0.1, 0.1, 0.42, 20), COLORS.iron, { at: [-1.86, 0.32, -0.42], turn: [0, 0, Math.PI / 2], metalness: 0.6 })

  for (const [x, z, width] of [[0.05, 0.36, 0.44], [0.05, -0.36, 0.44], [-0.85, 0, 1.15]]) {
    add('interior', new BoxGeometry(0.46, 0.12, width), COLORS.seat, { at: [x, 0.6, z], roughness: 0.9, metalness: 0 })
    add('interior', new BoxGeometry(0.12, 0.52, width), COLORS.seat, { at: [x - 0.25, 0.88, z], turn: [0, 0, 0.2], roughness: 0.9, metalness: 0 })
  }
  add('interior', new BoxGeometry(0.2, 0.14, 1.3), COLORS.dark, { at: [0.72, 0.9, 0], roughness: 0.9 })
  add('interior', new TorusGeometry(0.13, 0.016, 10, 28), COLORS.dark, { at: [0.52, 0.94, 0.36], turn: [0, Math.PI / 2, 0] })

  return { car, meshes }
}
