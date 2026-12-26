<script setup>
import { loadLesson, loadRules, site, usePage } from '~/utils/data.js';
usePage({ description: site.description, path: '/' });
const [rules, featured] = await Promise.all([loadRules(), loadLesson(site.featured)]);
// The catalog is already in its curated order.
const common = rules.filter((r) => r.id !== site.featured).slice(0, 6);
const categories = Object.entries(site.categories)
  .map(([name, text]) => ({ name, text, count: rules.filter((r) => r.categories.includes(name)).length }))
  .filter((c) => c.count);
const id = useId();
const side = (name) => featured.sides[name].replaceAll('fx0', id);
</script>
<template>
  <div>
    <section class="hero">
      <h1>{{ site.tagline }}</h1>
      <div class="hero-side">
        <p>{{ site.description }}</p>
        <p class="actions"><NuxtLink class="button" to="/rules/">Explore the rules</NuxtLink><a v-if="site.repositoryUrl" class="button is-line" :href="site.repositoryUrl">GitHub</a></p>
      </div>
    </section>

    <section class="duel" :aria-label="`Example: ${featured.title}`">
      <div class="duel-side is-avoid">
        <PixelMatrix name="avoid" />
        <p class="duel-tag"><PixelIcon name="avoid" />Avoid</p>
        <div class="duel-form" aria-hidden="true" v-html="side('bad')" />
      </div>
      <div class="duel-side is-better">
        <PixelMatrix name="better" :scale="4" />
        <p class="duel-tag"><PixelIcon name="better" />Better</p>
        <div class="duel-form" aria-hidden="true" v-html="side('good')" />
      </div>
      <p class="duel-note"><NuxtLink :to="`/rules/${featured.id}/`">{{ featured.title }}</NuxtLink> <span>{{ featured.summary }}</span></p>
    </section>

    <section class="agent-band" aria-labelledby="agents">
      <div>
        <h2 id="agents">Give your coding agent better form design rules.</h2>
        <p>Find, fix and verify form design mistakes directly in your codebase.</p>
      </div>
      <p class="actions">
        <CopyButton dark :text="site.projectPrompt" label="Copy agent prompt" />
        <NuxtLink class="button is-outline" to="/agents/#install">Install skill</NuxtLink>
      </p>
    </section>

    <section aria-labelledby="common">
      <div class="section-head"><h2 id="common">Common form mistakes</h2><NuxtLink to="/rules/">See all {{ site.ruleCount }} rules</NuxtLink></div>
      <div class="cards"><RuleCard v-for="r in common" :key="r.id" :rule="r" level="h3" /></div>
    </section>

    <section aria-labelledby="topics">
      <div class="section-head"><h2 id="topics">Browse by category</h2></div>
      <ul class="tiles">
        <li v-for="c in categories" :key="c.name">
          <PixelIcon :name="c.name" />
          <div><h3><NuxtLink :to="{ path: '/rules/', query: { category: c.name } }">{{ c.name }}</NuxtLink></h3><p>{{ c.text }}</p></div>
          <span class="mono">{{ c.count }}<span class="hidden"> {{ c.count === 1 ? 'rule' : 'rules' }}</span></span>
        </li>
      </ul>
    </section>
  </div>
</template>
