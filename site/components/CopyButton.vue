<script setup>
const props = defineProps({ text: { type: String, required: true }, label: { type: String, default: 'Copy' }, dark: Boolean });
const state = ref('');
let timer;
async function copy() {
  try {
    await navigator.clipboard.writeText(props.text);
    state.value = 'Copied';
  } catch {
    state.value = 'Copying was blocked. Select the text instead.';
  }
  clearTimeout(timer);
  timer = setTimeout(() => (state.value = ''), 4000);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>
<template>
  <span class="copy">
    <button type="button" class="button" :class="dark ? 'is-light' : 'is-line'" @click="copy">{{ label }}</button>
    <span role="status">{{ state }}</span>
  </span>
</template>
