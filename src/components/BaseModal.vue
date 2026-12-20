<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
defineProps({ title: { type: String, required: true } })
const emit = defineEmits(['close'])
const dialog = ref(null)
let previousFocus
function keyboard(event) {
  if (event.key === 'Escape') emit('close')
  if (event.key !== 'Tab') return
  const elements = [
    ...dialog.value.querySelectorAll('button, input, select, textarea, a[href]'),
  ].filter((el) => !el.disabled)
  const first = elements[0]
  const last = elements.at(-1)
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}
onMounted(() => {
  previousFocus = document.activeElement
  dialog.value.querySelector('input, button')?.focus()
  document.addEventListener('keydown', keyboard)
})
onUnmounted(() => {
  document.removeEventListener('keydown', keyboard)
  previousFocus?.focus()
})
</script>
<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('close')">
      <section ref="dialog" class="modal panel" role="dialog" aria-modal="true" :aria-label="title">
        <div class="section-heading">
          <h2>{{ title }}</h2>
          <button class="icon-button" aria-label="Закрыть окно" @click="emit('close')">×</button>
        </div>
        <slot />
      </section>
    </div>
  </Teleport>
</template>
