<script setup>
import { loadDoc, site, usePage } from '~/utils/data.js';
const { slug } = useRoute().params;
const doc = await loadDoc(slug);
if (!doc) throw createError({ statusCode: 404, fatal: true });
usePage({ title: doc.title, description: doc.description, path: `/docs/${slug}/`, type: 'article' });
</script>
<template>
  <div class="docs">
    <nav aria-label="Documentation pages"><ul><li v-for="d in site.docs" :key="d.slug"><NuxtLink :to="`/docs/${d.slug}/`" :aria-current="d.slug === slug ? 'page' : undefined">{{ d.title }}</NuxtLink></li></ul></nav>
    <article>
      <h1>{{ doc.title }}</h1>
      <p class="lead">{{ doc.description }}</p>
      <details v-if="doc.headings.length > 3" class="toc"><summary>On this page</summary><ul><li v-for="h in doc.headings" :key="h.id"><a :href="`#${h.id}`">{{ h.text }}</a></li></ul></details>
      <div class="prose" v-html="doc.html" />
    </article>
  </div>
</template>
