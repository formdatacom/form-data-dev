<script setup>
import { site } from '~/utils/data.js';
const nav = [['/rules/', 'Rules'], ['/agents/', 'Coding agents'], ['/tools/', 'Tools'], ['/docs/', 'Docs']];
const route = useRoute();
const files = [['/api/manifest.json', 'API manifest'], ['/api/catalog.json', 'Rule catalog'], ['/api/conformance.json', 'Test cases'], ['/agents/form-design-review/SKILL.md', 'Review skill'], ['/llms.txt', 'llms.txt']];
</script>
<template>
  <div class="site">
    <NuxtRouteAnnouncer />
    <a class="skip" href="#main">Skip to content</a>
    <header class="top">
      <NuxtLink class="brand" to="/"><PixelIcon name="better" />{{ site.name }}</NuxtLink>
      <nav aria-label="Main">
        <NuxtLink v-for="[to, label] in nav" :key="to" :to="to" :aria-current="route.path === to ? 'page' : route.path.startsWith(to) ? 'true' : undefined">{{ label }}</NuxtLink>
        <a v-if="site.repositoryUrl" :href="site.repositoryUrl">GitHub</a>
      </nav>
    </header>
    <main id="main" tabindex="-1"><NuxtPage /></main>
    <footer class="foot">
      <div>
        <p class="brand"><PixelIcon name="better" />{{ site.name }}</p>
        <p>An open standard for web form design. This is always the latest version.</p>
        <p>Brought to you by <a href="https://form-data.com">form-data.com</a> and <a href="https://dropoff.watch">dropoff.watch</a>.</p>
        <p>Rules and code are MIT. Artwork and editorial design are CC BY 4.0. <NuxtLink to="/docs/licence/">Reuse and credit</NuxtLink></p>
      </div>
      <nav aria-label="Documentation">
        <h2>Documentation</h2>
        <ul><li v-for="d in site.docs" :key="d.slug"><NuxtLink :to="`/docs/${d.slug}/`">{{ d.title }}</NuxtLink></li></ul>
      </nav>
      <nav aria-label="Files for tools">
        <h2>Files for tools</h2>
        <ul>
          <li v-for="[href, label] in files" :key="href"><a :href="href">{{ label }}</a></li>
          <li v-if="site.repositoryUrl"><a :href="site.repositoryUrl">GitHub</a></li>
        </ul>
      </nav>
    </footer>
  </div>
</template>
