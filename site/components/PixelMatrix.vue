<script setup>
// A field of small squares. The glyph is drawn by making some of them stronger.
import { glyphPath, icons } from '~/utils/glyphs.js';
const props = defineProps({ name: { type: String, required: true }, scale: { type: Number, default: 4 } });
const id = useId();
const rows = icons[props.name];
const w = rows[0].length * props.scale, h = rows.length * props.scale;
</script>
<template>
  <svg class="matrix" :viewBox="`0 0 ${w} ${h}`" aria-hidden="true">
    <defs>
      <pattern :id="`${id}-a`" width="1" height="1" patternUnits="userSpaceOnUse"><rect class="dot" x=".34" y=".34" width=".32" height=".32" /></pattern>
      <pattern :id="`${id}-b`" width="1" height="1" patternUnits="userSpaceOnUse"><rect class="dot is-on" x=".1" y=".1" width=".8" height=".8" /></pattern>
    </defs>
    <rect :x="-w * 3" :y="-h * 3" :width="w * 7" :height="h * 7" :fill="`url(#${id}-a)`" />
    <mask :id="`${id}-m`" maskUnits="userSpaceOnUse" x="0" y="0" :width="w" :height="h"><path :transform="`scale(${scale})`" :d="glyphPath(rows)" fill="#fff" shape-rendering="crispEdges" /></mask>
    <rect :width="w" :height="h" :fill="`url(#${id}-b)`" :mask="`url(#${id}-m)`" />
  </svg>
</template>
