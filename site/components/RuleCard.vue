<script setup>
import { IMPACT } from '~/utils/labels.js';
defineProps({ rule: { type: Object, required: true }, level: { type: String, default: 'h2' } });
</script>
<template>
  <article class="card" :data-rule="rule.id">
    <div class="card-text">
      <p class="card-meta"><span>{{ rule.topic }}</span><span>{{ IMPACT[rule.impact] }}</span></p>
      <component :is="level" class="card-title"><NuxtLink :to="`/rules/${rule.id}/`">{{ rule.title }}</NuxtLink></component>
      <p>{{ rule.summary }}</p>
    </div>
    <FormPair :html="rule.pair" />
  </article>
</template>
