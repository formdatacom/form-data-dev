<script setup>
import { glyphPath, icons } from '~/utils/glyphs.js';
const props = defineProps({ name: { type: String, required: true } });
const rows = computed(() => icons[props.name] ?? icons.default);
</script>
<template>
  <svg class="px" :viewBox="`0 0 ${rows[0].length} ${rows.length}`" aria-hidden="true"><path fill="currentColor" :d="glyphPath(rows)" /></svg>
</template>
