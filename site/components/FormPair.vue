<script setup>
// The generated comparison. Each placement gets its own IDs and radio names.
const props = defineProps({ html: { type: String, required: true }, alt: { type: String, default: '' } });
const id = useId();
const scoped = computed(() => props.html.replaceAll('fx0', id));
</script>
<template>
  <div class="fx-pair" :role="alt ? 'img' : undefined" :aria-label="alt || undefined" :aria-hidden="alt ? undefined : 'true'" v-html="scoped" />
</template>
