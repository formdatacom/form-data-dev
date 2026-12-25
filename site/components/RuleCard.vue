<script setup>
defineProps({ rule: { type: Object, required: true }, level: { type: String, default: 'h2' } });
</script>
<template>
  <article class="card">
    <FormPair :html="rule.pair" />
    <div class="card-text">
      <p class="card-meta"><span class="mono">{{ rule.id }}</span><span>{{ rule.topic }}</span></p>
      <component :is="level" class="card-title"><NuxtLink :to="`/rules/${rule.slug}/`">{{ rule.title }}</NuxtLink></component>
      <p>{{ rule.summary }}</p>
    </div>
  </article>
</template>
