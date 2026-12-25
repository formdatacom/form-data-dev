<script setup>
import { site, usePage } from '~/utils/data.js';
usePage({ title: 'Documentation', description: 'Use the linter, work with coding agents, implement the specification or contribute a rule.', path: '/docs/' });
const groups = Object.groupBy(site.docs, (d) => d.group);
const order = ['Use', 'Implement', 'Contribute'];
const names = Object.keys(groups).sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);
</script>
<template>
  <div>
    <div class="page-head"><h1>Documentation</h1><p class="lead">Use the rules in your work, build them into a tool or add one of your own.</p></div>
    <section v-for="g in names" :key="g" class="doc-group"><h2>{{ g }}</h2>
      <ul class="rows"><li v-for="d in groups[g]" :key="d.slug"><h3><NuxtLink :to="`/docs/${d.slug}/`">{{ d.title }}</NuxtLink></h3><p>{{ d.description }}</p></li></ul>
    </section>
  </div>
</template>
