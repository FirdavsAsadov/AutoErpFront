<script setup>
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js'
import { useThemeStore } from '@/store/theme'
import { formatNumber } from '@/utils/format'

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps({
  title: { type: String, required: true },
  labels: { type: Array, required: true },
  // { label, values, color } – color is a CSS custom property name.
  series: { type: Array, required: true },
  horizontal: Boolean,
  stacked: Boolean,
})

const theme = useThemeStore()

const colors = computed(() => {
  void theme.dark
  const style = getComputedStyle(document.documentElement)
  return (name) => style.getPropertyValue(name).trim()
})

const data = computed(() => ({
  labels: props.labels,
  datasets: props.series.map((series) => ({
    label: series.label,
    data: series.values,
    backgroundColor: colors.value(series.color),
    borderRadius: 4,
    maxBarThickness: 22,
  })),
}))

const options = computed(() => {
  const muted = colors.value('--muted')
  const font = { family: 'Barlow', size: 13 }
  const category = { stacked: props.stacked, grid: { display: false }, border: { display: false }, ticks: { color: muted, font, maxRotation: 0, autoSkipPadding: 12 } }
  const value = {
    stacked: props.stacked,
    border: { display: false },
    grid: { color: colors.value('--line') },
    ticks: { color: muted, font, maxTicksLimit: 6, callback: (tick) => formatNumber(Math.abs(tick)) },
  }
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: props.horizontal ? 'y' : 'x',
    interaction: { mode: 'index', intersect: false, axis: props.horizontal ? 'y' : 'x' },
    scales: props.horizontal ? { x: value, y: category } : { x: category, y: value },
    plugins: {
      tooltip: {
        backgroundColor: colors.value('--ink'),
        titleColor: colors.value('--panel'),
        bodyColor: colors.value('--panel'),
        titleFont: font,
        bodyFont: font,
        callbacks: { label: (item) => ` ${item.dataset.label}: ${formatNumber(Math.abs(item.raw))}` },
      },
    },
  }
})
</script>

<template>
  <figure class="relative">
    <ul v-if="series.length > 1" class="mb-3 flex gap-4 text-sm text-muted" aria-hidden="true">
      <li v-for="item in series" :key="item.label" class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm" :style="{ background: `var(${item.color})` }" />{{ item.label }}
      </li>
    </ul>
    <div class="relative h-60"><Bar :data="data" :options="options" aria-hidden="true" /></div>
    <table class="sr-only">
      <caption>{{ title }}</caption>
      <thead><tr><th /><th v-for="item in series" :key="item.label">{{ item.label }}</th></tr></thead>
      <tbody>
        <tr v-for="(label, i) in labels" :key="label">
          <th>{{ label }}</th>
          <td v-for="item in series" :key="item.label">{{ formatNumber(Math.abs(item.values[i])) }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>
