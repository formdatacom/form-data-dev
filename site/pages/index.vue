<script setup>
import { loadLesson, loadRules, site, usePage } from '~/utils/data.js';
usePage({ description: site.description, path: '/' });
const [rules, featured] = await Promise.all([loadRules(), loadLesson(site.featured)]);
const newest = [...rules].sort((a, b) => b.id.localeCompare(a.id, 'en', { numeric: true })).filter((r) => r.slug !== site.featured).slice(0, 6);
const categories = Object.entries(site.categories)
  .map(([name, text]) => ({ name, text, count: rules.filter((r) => r.categories.includes(name)).length }))
  .filter((c) => c.count);
const id = useId();
const side = (name) => featured.sides[name].replaceAll('fx0', id);
const answers = [
  ['Nothing yet', 'untested', 'Not tested'],
  ['It places the order', 'fail', 'Fails'],
  ['It opens the next step', 'na', 'Not applicable'],
];
const paths = [
  ['/rules/', 'Learn', 'Browse the rules', 'Each one shows a mistake, a better version and when to break the rule.'],
  ['/check/', 'Check', 'Check a form', 'Paste HTML and answer a few questions. Your form stays in your browser.'],
  ['/docs/specification/', 'Build', 'Implement the spec', 'Use the rules in your own scanner and compare it with the portable tests.'],
  ['/docs/contributing/', 'Contribute', 'Add a rule', 'One folder holds the lesson, the check, the tests and the example.'],
];
</script>
<template>
  <div>
    <section class="hero">
      <h1>{{ site.tagline }}</h1>
      <div class="hero-side">
        <p>{{ site.description }}</p>
        <p class="actions"><NuxtLink class="button" to="/rules/">Browse {{ site.ruleCount }} rules</NuxtLink><NuxtLink class="button is-line" to="/check/">Check a form</NuxtLink></p>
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
      <p class="duel-note"><NuxtLink :to="`/rules/${featured.slug}/`">{{ featured.title }}</NuxtLink> <span>{{ featured.summary }}</span></p>
    </section>

    <section aria-labelledby="new">
      <div class="section-head"><h2 id="new">Newest rules</h2><NuxtLink to="/rules/">See all {{ site.ruleCount }}</NuxtLink></div>
      <div class="cards"><RuleCard v-for="r in newest" :key="r.id" :rule="r" level="h3" /></div>
    </section>

    <section aria-labelledby="topics">
      <div class="section-head"><h2 id="topics">Browse by category</h2></div>
      <ul class="tiles">
        <li v-for="c in categories" :key="c.name">
          <PixelIcon :name="c.name" />
          <div><h3><NuxtLink :to="{ path: '/rules/', query: { category: c.name } }">{{ c.name }}</NuxtLink></h3><p>{{ c.text }}</p></div>
          <span class="mono">{{ c.count }}<span class="hidden"> rules</span></span>
        </li>
      </ul>
    </section>

    <section class="proof" aria-labelledby="proof">
      <div>
        <h2 id="proof">The same button can pass or fail</h2>
        <p>HTML shows a button that says “Continue”. It does not show what the button does. The linter asks instead of guessing, and it never counts an untested form as a pass.</p>
        <NuxtLink class="button is-light" to="/check/?case=FD009/bad">Try it with this form</NuxtLink>
      </div>
      <table>
        <caption class="hidden">Results for a button that says Continue</caption>
        <thead><tr><th scope="col">What you know</th><th scope="col">Result</th></tr></thead>
        <tbody><tr v-for="[known, status, label] in answers" :key="status"><td>{{ known }}</td><td><StatusTag :status="status" :label="label" /></td></tr></tbody>
      </table>
    </section>

    <section aria-labelledby="use">
      <div class="section-head"><h2 id="use">Use the rules</h2></div>
      <ul class="paths">
        <li v-for="[to, verb, title, text] in paths" :key="to">
          <span class="path-verb">{{ verb }}</span>
          <h3><NuxtLink :to="to">{{ title }}</NuxtLink></h3>
          <p>{{ text }}</p>
          <PixelIcon name="arrow" />
        </li>
      </ul>
    </section>
  </div>
</template>
