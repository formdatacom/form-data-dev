<script setup>
import { loadLesson, site, STATUS, usePage } from '~/utils/data.js';
const { slug } = useRoute().params;
const rule = await loadLesson(slug);
if (!rule) throw createError({ statusCode: 404, fatal: true });
const { check, share } = rule;
usePage({ title: rule.title, description: rule.summary, path: `/rules/${rule.slug}/`, image: share.formats.og.image, alt: rule.alt, type: 'article' });
const [mode, modeText] = site.modes[check.mode];
const base = `/rules/${rule.slug}/`;
const images = Object.values(share.formats).filter((f) => f.image);
const GUIDANCE = { standard: 'Covered by a published standard', 'standard-related': 'Related to a published standard', recommendation: 'Recommendation' };
</script>
<template>
  <article>
    <header class="page-head">
      <p class="crumbs"><NuxtLink to="/rules/">Rules</NuxtLink><span class="mono">{{ rule.id }}</span></p>
      <h1>{{ rule.title }}</h1>
      <p class="lead">{{ rule.summary }}</p>
      <div v-if="rule.status === 'deprecated'" class="notice"><strong>This rule is retired.</strong> Tools no longer check it. <template v-for="r in rule.replacedBy" :key="r.id"><NuxtLink :to="`/rules/${r.slug}/`">Read {{ r.title }}</NuxtLink> </template></div>
    </header>

    <figure class="stage"><FormPair :html="rule.pair" :alt="rule.alt" /><figcaption>{{ rule.alt }}</figcaption></figure>

    <div class="guide"><section v-for="s in rule.guide" :key="s.title"><h2>{{ s.title }}</h2><div class="prose" v-html="s.html" /></section></div>

    <div class="facts">
      <section>
        <h2>Sources</h2>
        <ul><li v-for="s in rule.sources" :key="s.url"><a :href="s.url">{{ s.title }}</a></li></ul>
        <p><strong>{{ GUIDANCE[rule.guidance.type] }}.</strong> {{ rule.guidance.note }}</p>
        <ul v-if="rule.guidance.references.length"><li v-for="r in rule.guidance.references" :key="r.url"><a :href="r.url">{{ r.name }}</a></li></ul>
        <p><a v-if="rule.correctionUrl" :href="rule.correctionUrl">Report a mistake in this rule</a><NuxtLink v-else to="/docs/contributing/#correct-a-mistake">How to correct a mistake</NuxtLink></p>
      </section>
      <section>
        <h2>Share this rule</h2>
        <p class="copies"><CopyButton :text="share.canonical" label="Copy link" /><CopyButton :text="share.caption" label="Copy caption" /></p>
        <p v-if="images.length">Images: <template v-for="(f, i) in images" :key="f.label"><a :href="f.image">{{ f.label }}</a>{{ i < images.length - 1 ? ', ' : '' }}</template></p>
      </section>
    </div>

    <section v-if="rule.related.length" aria-labelledby="related">
      <div class="section-head"><h2 id="related">Related rules</h2></div>
      <ul class="rows"><li v-for="r in rule.related.slice(0, 2)" :key="r.id"><span class="mono">{{ r.id }}</span><h3><NuxtLink :to="`/rules/${r.slug}/`">{{ r.title }}</NuxtLink></h3><p>{{ r.summary }}</p></li></ul>
    </section>

    <section class="tech" aria-labelledby="tech">
      <div class="section-head"><h2 id="tech">Check for this mistake</h2></div>
      <div class="split">
        <div>
          <h3>{{ mode }}</h3>
          <p>{{ modeText }}</p>
          <p>{{ check.observe }}</p>
          <NuxtLink class="button is-line" :to="`/check/?case=${rule.id}/${rule.cases[0].name}`">Try the test form</NuxtLink>
        </div>
        <table v-if="check.fact" class="table">
          <caption>Values for <code>{{ check.fact }}</code></caption>
          <thead><tr><th scope="col">Value</th><th scope="col">Meaning</th></tr></thead>
          <tbody><tr v-for="(v, k) in check.values" :key="k"><th scope="row"><code>{{ k }}</code></th><td>{{ v.means }}</td></tr></tbody>
        </table>
      </div>
    </section>

    <section class="agent" aria-labelledby="agent">
      <div><h2 id="agent">Instructions for coding agents</h2><p>Paste this prompt into your coding agent. It covers the test, the repair and what to leave unchanged.</p><CopyButton dark :text="rule.prompt" label="Copy agent prompt" /></div>
      <div class="agent-text" tabindex="0" role="region" aria-label="Agent instructions" v-html="rule.agentHtml" />
    </section>

    <section class="more" aria-label="Technical details">
      <details>
        <summary>Test cases <span class="mono">{{ rule.cases.length }}</span></summary>
        <div class="scroll" tabindex="0" role="region" aria-label="Test cases">
          <table class="table"><thead><tr><th scope="col">Case</th><th scope="col">Evidence</th><th scope="col">Expected</th></tr></thead>
            <tbody><tr v-for="c in rule.cases" :key="c.caseId"><th scope="row"><NuxtLink :to="`/check/?case=${c.caseId}`">{{ c.name }}</NuxtLink><span v-if="c.note" class="note">{{ c.note }}</span></th><td><code v-for="(v, k) in c.facts" :key="k">{{ k }}: {{ v }}</code><span v-if="!Object.keys(c.facts).length">None</span></td><td><StatusTag :status="c.expected" :label="STATUS[c.expected].label" /></td></tr></tbody>
          </table>
        </div>
      </details>
      <details>
        <summary>Contract</summary>
        <dl class="defs">
          <dt>Target</dt><dd>{{ check.target }}</dd><dt>Applies to</dt><dd>{{ check.applies }}</dd><dt>Decision</dt><dd>{{ check.decision }}</dd><dt>Procedure</dt><dd>{{ check.procedure }}</dd><dt>Message</dt><dd>{{ check.issue }}</dd><dt>Capabilities</dt><dd><code v-for="c in check.capabilities" :key="c">{{ c }}</code></dd>
        </dl>
      </details>
      <details>
        <summary>Files</summary>
        <dl class="defs">
          <dt>Files</dt><dd class="files"><a :href="`${base}rule.json`">rule.json</a><a :href="`${base}conformance.json`">conformance.json</a><a :href="`${base}prompt.md`">prompt.md</a><a :href="`${base}agent.md`">agent.md</a><a v-if="rule.sourceUrl" :href="rule.sourceUrl">Source folder</a></dd>
        </dl>
      </details>
    </section>

    <nav class="pager" aria-label="More rules">
      <NuxtLink v-if="rule.previous" :to="`/rules/${rule.previous.slug}/`"><span>Previous</span>{{ rule.previous.title }}</NuxtLink><span v-else />
      <NuxtLink v-if="rule.next" :to="`/rules/${rule.next.slug}/`"><span>Next</span>{{ rule.next.title }}</NuxtLink>
    </nav>
  </article>
</template>
