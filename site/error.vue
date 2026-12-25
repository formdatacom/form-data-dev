<script setup>
const props = defineProps({ error: { type: Object, required: true } });
const missing = computed(() => props.error.statusCode === 404);
useHead({ title: () => (missing.value ? 'Page not found' : 'Something went wrong'), meta: [{ name: 'robots', content: 'noindex' }] });
</script>
<template>
  <main class="page-head">
    <h1>{{ missing ? 'Page not found' : 'Something went wrong' }}</h1>
    <p class="lead">{{ missing ? 'The address may have changed.' : 'Reload the page to try again.' }} <a href="/rules/">Browse all rules</a></p>
  </main>
</template>
