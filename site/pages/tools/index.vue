<script setup>
import tools from '#fd/tools.json';
import { site, usePage } from '~/utils/data.js';
usePage({ title: 'Tools', description: 'Tools that check forms against the form-data.dev rules, with their declared coverage, and how to list a scanner.', path: '/tools/' });
const LEVEL = { conformant: 'Conformant', compatible: 'Compatible', references: 'References' };
const CHECKED = { 'self-declared': 'Self-declared', verified: 'Independently verified' };
const list = site.repositoryUrl && `${site.repositoryUrl}/issues/new?template=list-scanner.yml`;
</script>
<template>
  <div class="narrow">
    <header class="lesson-head">
      <h1>Tools</h1>
      <p class="lead">Use the rules with a coding agent, a command line or another scanner.</p>
    </header>

    <section class="block" aria-labelledby="agent">
      <h2 id="agent">Coding agents</h2>
      <p>A prompt and installable skills that review the forms in your project. <NuxtLink to="/agents/">Set up your agent</NuxtLink>.</p>
    </section>

    <section class="block" aria-labelledby="listed">
      <h2 id="listed">Listed scanners</h2>
      <p>Listing is free, in name order, and nobody is ranked. Coverage is what each tool declares.</p>
      <ul class="tool-list">
        <li v-for="t in tools" :key="t.id">
          <h3><a :href="t.url">{{ t.name }}</a></h3>
          <p>{{ t.description }}</p>
          <dl class="defs">
            <dt>Level</dt><dd>{{ LEVEL[t.integration] }} ({{ CHECKED[t.verification].toLowerCase() }})</dd>
            <dt>Coverage</dt><dd>{{ t.rules.length }} of {{ site.ruleCount }} rules</dd>
            <dt>Price</dt><dd>{{ t.pricing }}, {{ t.license }}</dd>
            <dt v-if="t.availability">Get it</dt><dd v-if="t.availability">{{ t.availability }}</dd>
            <dt v-if="t.evidence">Evidence</dt><dd v-if="t.evidence"><a :href="t.evidence.url">{{ t.evidence.note }}</a></dd>
          </dl>
        </li>
      </ul>
    </section>

    <section class="block" aria-labelledby="other">
      <h2 id="other">Related</h2>
      <p><strong>Browser extension.</strong> Planned. There is nothing to install yet.</p>
      <p><strong><a href="https://dropoff.watch">Dropoff Watch</a>.</strong> A separate product for monitoring forms. It has no scanner listing here.</p>
      <p><strong><NuxtLink to="/playground/">Linter playground</NuxtLink>.</strong> Try the reference detectors on a piece of HTML. It is a development aid, not a form audit.</p>
    </section>

    <section class="block" aria-labelledby="list">
      <h2 id="list">List a scanner</h2>
      <p>Commercial and open-source tools are welcome. A listed tool implements the rules, maps its findings to rule IDs or links its findings to rule pages, in real results that people can see.</p>
      <dl class="defs">
        <dt>Conformant</dt><dd>Passes the published conformance cases for the rules it lists.</dd>
        <dt>Compatible</dt><dd>Reports findings with form-data.dev rule IDs.</dd>
        <dt>References</dt><dd>Links its findings to rule pages.</dd>
      </dl>
      <p class="actions"><NuxtLink class="button" to="/docs/list-a-scanner/">How to list a scanner</NuxtLink><a v-if="list" class="button is-line" :href="list">Open a listing request</a></p>
    </section>
  </div>
</template>
