import { onBeforeUnmount, onMounted } from 'vue'

export function useDismiss(element, close) {
  const onPointer = (event) => { if (!element.value?.contains(event.target)) close() }
  const onKey = (event) => { if (event.key === 'Escape') close() }
  onMounted(() => {
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointer)
    document.removeEventListener('keydown', onKey)
  })
}
