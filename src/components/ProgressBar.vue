<script setup>
defineProps({ value: { type: Number, default: 0 }, label: { type: String, default: 'Прогресс' } })
</script>
<template>
  <div class="progress-block">
    <div class="progress-caption">
      <span>{{ label }}</span><strong>{{ Math.round(value) }}%</strong>
    </div>
    <div
      class="progress-track"
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="Math.round(value)"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"></span>
    </div>
  </div>
</template>
