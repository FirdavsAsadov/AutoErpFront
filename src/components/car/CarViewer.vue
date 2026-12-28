<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  AmbientLight, CircleGeometry, Color, DirectionalLight, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera,
  Raycaster, Scene, ShadowMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Car, Cog, RotateCcw } from '@lucide/vue'
import { CAR_PARTS, PART_BY_KEY } from '@/config/carParts'
import { buildCar } from './buildCar'

const props = defineProps({
  selectedPart: { type: String, default: null },
  lowParts: { type: Array, default: () => [] },
  caption: { type: String, default: '' },
  decorative: Boolean,
})
const emit = defineEmits(['select'])

const SIGNAL = new Color(0xf6b90a)
const LOW = new Color(0xe0561b)
const HOME = { camera: new Vector3(4.1, 2.3, 4.6), target: new Vector3(0, 0.6, 0) }
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

const host = ref(null)
const canvas = ref(null)
const pin = ref(null)
const failed = ref(false)
const seeThrough = ref(!props.decorative)
const hovered = ref(null)

const pinText = computed(() => {
  if (hovered.value && hovered.value !== props.selectedPart) return PART_BY_KEY[hovered.value].label
  if (!props.selectedPart) return ''
  return props.caption || PART_BY_KEY[props.selectedPart].label
})
const pinPart = computed(() => hovered.value ?? props.selectedPart)

let renderer, scene, camera, controls, meshes, observer
let frame = 0
let flight = null
let pressedAt = null
const raycaster = new Raycaster()
const pointer = new Vector2()

function invalidate() {
  if (!frame && renderer) frame = requestAnimationFrame(render)
}

function render() {
  frame = 0
  if (flight) {
    camera.position.lerp(flight.camera, reducedMotion ? 1 : 0.09)
    controls.target.lerp(flight.target, reducedMotion ? 1 : 0.09)
    if (camera.position.distanceTo(flight.camera) < 0.01) flight = null
  }
  controls.update()
  renderer.render(scene, camera)
  placePin()
  if (flight || controls.autoRotate) invalidate()
}

function placePin() {
  if (!pin.value || !pinPart.value) return
  const { x, y, z } = PART_BY_KEY[pinPart.value].position
  const point = new Vector3(x, y, z).project(camera)
  const { clientWidth, clientHeight } = host.value
  const half = pin.value.offsetWidth / 2 + 8
  const left = Math.min(Math.max((point.x + 1) * 0.5 * clientWidth, half), clientWidth - half)
  const top = Math.max((1 - point.y) * 0.5 * clientHeight, pin.value.offsetHeight + 24)
  pin.value.style.transform = `translate(${left}px, ${top}px) translate(-50%, calc(-100% - 16px))`
}

function paint() {
  if (!meshes) return
  for (const { material, userData } of meshes) {
    const selected = userData.part === props.selectedPart
    const low = props.lowParts.includes(userData.part)
    const tint = selected ? SIGNAL : low ? LOW : null
    if (tint) material.color.copy(tint)
    else material.color.setHex(userData.color)
    material.emissive.copy(tint ?? material.color)
    material.emissiveIntensity = userData.part === hovered.value ? 0.4 : tint ? 0.22 : 0
    const ghost = seeThrough.value && userData.shell && !selected
    const solidGlass = !seeThrough.value && userData.part === 'windows' && !tint
    if (solidGlass) material.color.setHex(0x24343c)
    material.opacity = solidGlass ? 0.92 : ghost ? Math.min(userData.opacity, low ? 0.4 : 0.15) : selected ? 1 : userData.opacity
    const transparent = material.opacity < 1
    if (material.transparent !== transparent) {
      material.transparent = transparent
      material.needsUpdate = true
    }
    material.depthWrite = !transparent
  }
  invalidate()
}

function flyTo(partKey) {
  if (!controls) return
  if (!partKey) {
    flight = { camera: HOME.camera.clone(), target: HOME.target.clone() }
  } else {
    const { x, z } = PART_BY_KEY[partKey].position
    const direction = new Vector3(x * 0.9, 1.15, z < 0 ? -2 : 2).normalize()
    const target = new Vector3(x * 0.5, 0.6, z * 0.3)
    flight = { camera: target.clone().add(direction.multiplyScalar(5.8)), target }
  }
  invalidate()
}

function pick(event) {
  const box = canvas.value.getBoundingClientRect()
  pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1)
  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(meshes, false)
  const inner = seeThrough.value && hits.find((hit) => !hit.object.userData.shell)
  return (inner || hits[0])?.object.userData.part ?? null
}

function onPointerMove(event) {
  if (props.decorative || event.buttons || event.pointerType === 'touch') return
  hovered.value = pick(event)
}

function onPointerUp(event) {
  if (props.decorative || !pressedAt) return
  const travelled = Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y)
  pressedAt = null
  if (travelled < 5) emit('select', pick(event))
}

function resize() {
  const { clientWidth, clientHeight } = host.value
  if (!clientWidth || !clientHeight) return
  renderer.setSize(clientWidth, clientHeight, false)
  camera.aspect = clientWidth / clientHeight
  camera.fov = camera.aspect < 1.2 ? 48 : 36
  camera.updateProjectionMatrix()
  invalidate()
}

onMounted(() => {
  try {
    renderer = new WebGLRenderer({ canvas: canvas.value, antialias: true, alpha: true })
  } catch {
    failed.value = true
    return
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  scene = new Scene()
  scene.add(new AmbientLight(0xffffff, 0.7), new HemisphereLight(0xffffff, 0x54707c, 1.5))
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(3, 6, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 5
  const rim = new DirectionalLight(0xffffff, 1.4)
  rim.position.set(-4, 3, -5)
  scene.add(key, rim)

  const floor = new Mesh(new CircleGeometry(5, 48), new ShadowMaterial({ opacity: 0.28 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const built = buildCar()
  meshes = built.meshes
  scene.add(built.car)

  camera = new PerspectiveCamera(36, 1, 0.1, 50)
  camera.position.copy(HOME.camera)
  controls = new OrbitControls(camera, canvas.value)
  controls.target.copy(HOME.target)
  controls.enablePan = false
  controls.enableZoom = !props.decorative
  controls.minDistance = 2.5
  controls.maxDistance = 9
  controls.maxPolarAngle = Math.PI * 0.49
  controls.autoRotate = props.decorative && !reducedMotion
  controls.autoRotateSpeed = 0.8
  controls.addEventListener('change', invalidate)
  controls.addEventListener('start', () => { flight = null })

  observer = new ResizeObserver(resize)
  observer.observe(host.value)
  paint()
  if (props.selectedPart) flyTo(props.selectedPart)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  controls?.dispose()
  scene?.traverse((object) => {
    object.geometry?.dispose()
    object.material?.dispose()
  })
  renderer?.dispose()
  renderer = null
})

watch(() => props.selectedPart, flyTo)
watch(() => [props.selectedPart, props.lowParts, seeThrough.value, hovered.value], paint)
watch(pinText, invalidate, { flush: 'post' })
</script>

<template>
  <div ref="host" class="relative overflow-hidden" :aria-hidden="decorative || undefined">
    <canvas
      ref="canvas"
      class="absolute inset-0 size-full touch-none"
      :class="hovered ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'"
      role="img"
      aria-label="3D car. Use the part list to choose a part with the keyboard."
      @pointermove="onPointerMove"
      @pointerleave="hovered = null"
      @pointerdown="pressedAt = { x: $event.clientX, y: $event.clientY }"
      @pointerup="onPointerUp"
    />

    <p v-if="failed && !decorative" class="absolute inset-0 grid place-items-center p-8 text-center text-muted">
      This browser can't show 3D graphics. You can still choose a part from the list.
    </p>

    <div
      v-if="pinText && !failed"
      ref="pin"
      class="pointer-events-none absolute top-0 left-0 max-w-56 truncate rounded bg-ink px-2.5 py-1 text-sm font-medium text-panel"
    >
      {{ pinText }}
    </div>

    <div v-if="!decorative" class="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
      <select
        class="field h-9 w-auto text-sm"
        aria-label="Car part"
        :value="selectedPart ?? ''"
        @change="emit('select', $event.target.value || null)"
      >
        <option value="">Whole car</option>
        <option v-for="part in CAR_PARTS" :key="part.key" :value="part.key">{{ part.label }}</option>
      </select>
      <div v-if="!failed" class="flex gap-1">
        <button
          class="btn btn-quiet h-9 px-3 text-sm"
          :title="seeThrough ? 'Show solid bodywork' : 'See the parts inside'"
          @click="seeThrough = !seeThrough"
        >
          <component :is="seeThrough ? Car : Cog" class="size-4" />
          {{ seeThrough ? 'Show body' : 'See inside' }}
        </button>
        <button class="btn btn-quiet h-9 px-2.5" aria-label="Reset view" title="Reset view" @click="flyTo(null)">
          <RotateCcw class="size-4" />
        </button>
      </div>
    </div>
  </div>
</template>
