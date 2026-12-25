<script setup>
import { STATUS } from '~/utils/data.js';
defineProps({ status: { type: String, required: true }, label: { type: String, default: '' } });
</script>
<template><span class="status" :class="`is-${status}`"><PixelIcon v-if="STATUS[status].mark" :name="STATUS[status].mark" />{{ label || STATUS[status].label }}</span></template>
