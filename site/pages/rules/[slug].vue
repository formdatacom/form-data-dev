<script setup>
import { loadLesson, site, STATUS, usePage } from '~/utils/data.js';
import { AUTHORITY, IMPACT, METHOD, SUPPORT } from '~/utils/labels.js';
const { slug } = useRoute().params;
const rule = await loadLesson(slug);
if (!rule) throw createError({ statusCode: 404, fatal: true });
const { check, share } = rule;
usePage({ title: rule.title, description: rule.summary, path: `/rules/${rule.id}/`, image: share.formats.og.image, alt: rule.alt, type: 'article' });
const [mode, modeText] = site.modes[check.mode];
const base = `/rules/${rule.id}/`;
const images = Object.values(share.formats).filter((f) => f.image);
const override = `<!-- fddlint-disable-next ${rule.id} -- reason -->`;
</script>
<template>
  <article class="lesson">
    <header class="lesson-head">
      <p class="crumbs"><NuxtLink to="/rules/">Rules</NuxtLink><span class="mono">{{ rule.id }}</span></p>
      <h1>{{ rule.title }}</h1>
      <p class="lead">{{ rule.summary }}</p>
      <ul class="tags"><li>{{ IMPACT[rule.impact] }}</li><li><a href="#evidence">{{ AUTHORITY[rule.guidance.type] }}</a></li></ul>
      <p class="actions"><CopyButton :text="rule.prompt" label="Copy fix prompt" /><span class="help">For your coding agent: find this mistake, repair it and verify the fix.</span></p>
      <div v-if="rule.status === 'deprecated'" class="notice"><strong>This rule is retired.</strong> Tools no longer check it. <template v-for="r in rule.replacedBy" :key="r.id"><NuxtLink :to="`/rules/${r.id}/`">Read {{ r.title }}</NuxtLink> </template></div>
    </header>

    <figure class="stage"><FormPair :html="rule.pair" :alt="rule.alt" /><figcaption>{{ rule.alt }}</figcaption></figure>

    <div class="guide"><section v-for="s in rule.guide" :key="s.title"><h2>{{ s.title }}</h2><div class="prose" v-html="s.html" /></section></div>

    <section class="block" aria-labelledby="evidence">
      <h2 id="evidence">Sources</h2>
      <p><strong>{{ AUTHORITY[rule.guidance.type] }}.</strong> {{ rule.guidance.note }}</p>
      <ul class="links"><li v-for="s in [...rule.sources.map((x) => [x.url, x.title]), ...rule.guidance.references.map((x) => [x.url, x.name])]" :key="s[0]"><a :href="s[0]">{{ s[1] }}</a></li></ul>
    </section>

    <section class="block" aria-labelledby="check">
      <h2 id="check">How it can be checked</h2>
      <p>{{ modeText }} {{ check.observe }}</p>
      <div class="scroll" tabindex="0" role="region" aria-label="Verification methods">
        <table class="table"><thead><tr><th scope="col">Method</th><th scope="col">Support</th><th scope="col">Limits</th></tr></thead>
          <tbody><tr v-for="(label, k) in METHOD" :key="k"><th scope="row">{{ label }}</th><td>{{ SUPPORT[rule.verification[k].support] }}</td><td>{{ rule.verification[k].note }}</td></tr></tbody>
        </table>
      </div>
      <h3 id="checked-by" class="sub">Tools that check it</h3>
      <ul v-if="rule.tools.length" class="links"><li v-for="t in rule.tools" :key="t.name"><a :href="t.url">{{ t.name }}</a>: {{ SUPPORT[t.support].toLowerCase() }} support, {{ t.integration }}, {{ t.verification }}</li></ul>
      <p v-else>No listed scanner checks this rule yet.</p>
      <p>A coding agent can also follow this rule’s instructions, with the <NuxtLink to="/agents/">review skill</NuxtLink> or the fix prompt. <NuxtLink to="/tools/">About the listed tools</NuxtLink>.</p>
      <p>If the rule does not fit one place, put this comment before it. The finding is then listed as suppressed, not as passing.</p>
      <p class="snippet"><code>{{ override }}</code><CopyButton :text="override" label="Copy comment" /></p>
    </section>

    <section class="more" aria-label="Agent instructions and technical details">
      <details>
        <summary>Full agent instructions</summary>
        <div class="agent-text" v-html="rule.agentHtml" />
      </details>
      <details v-if="rule.scenarios">
        <summary>Behaviour scenarios</summary>
        <pre class="scroll" tabindex="0" role="region" aria-label="Behaviour scenarios"><code>{{ rule.scenarios }}</code></pre>
      </details>
      <details>
        <summary>Technical specification</summary>
        <dl class="defs">
          <dt>Target</dt><dd>{{ check.target }}</dd><dt>Applies to</dt><dd>{{ check.applies }}</dd><dt>Decision</dt><dd>{{ check.decision }}</dd><dt>Procedure</dt><dd>{{ check.procedure }}</dd><dt>Message</dt><dd>{{ check.issue }}</dd><dt>Mode</dt><dd>{{ mode }}</dd><dt>Capabilities</dt><dd><code v-for="c in check.capabilities" :key="c">{{ c }}</code></dd>
          <template v-if="check.fact"><dt>Values for <code>{{ check.fact }}</code></dt><dd><p v-for="(v, k) in check.values" :key="k"><code>{{ k }}</code> {{ v.means }}</p></dd></template>
        </dl>
      </details>
      <details>
        <summary>Test cases <span class="mono">{{ rule.cases.length }}</span></summary>
        <div class="scroll" tabindex="0" role="region" aria-label="Test cases">
          <table class="table"><thead><tr><th scope="col">Case</th><th scope="col">Evidence</th><th scope="col">Expected</th></tr></thead>
            <tbody><tr v-for="c in rule.cases" :key="c.caseId"><th scope="row"><NuxtLink :to="`/playground/?case=${c.caseId}`">{{ c.name }}</NuxtLink><span v-if="c.note" class="note">{{ c.note }}</span></th><td><code v-for="(v, k) in c.facts" :key="k">{{ k }}: {{ v }}</code><span v-if="!Object.keys(c.facts).length">None</span></td><td><StatusTag :status="c.expected" :label="STATUS[c.expected].label" /></td></tr></tbody>
          </table>
        </div>
      </details>
      <details>
        <summary>Files and playground</summary>
        <dl class="defs">
          <dt>Files</dt><dd class="files"><a :href="`${base}rule.json`">rule.json</a><a :href="`${base}conformance.json`">conformance.json</a><a :href="`${base}prompt.md`">prompt.md</a><a :href="`${base}agent.md`">agent.md</a><a v-if="rule.sourceUrl" :href="rule.sourceUrl">Source folder</a></dd>
          <dt>Playground</dt><dd><NuxtLink :to="`/playground/?case=${rule.id}/${rule.cases[0].name}`">Open this rule’s test form</NuxtLink></dd>
        </dl>
      </details>
    </section>

    <section class="block is-split">
      <p><a v-if="rule.correctionUrl" :href="rule.correctionUrl">Report a mistake in this rule</a><NuxtLink v-else to="/docs/contributing/#correct-a-mistake">How to correct a mistake</NuxtLink></p>
      <p class="copies"><CopyButton :text="share.canonical" label="Copy link" /><CopyButton :text="share.caption" label="Copy caption" /></p>
      <p v-if="images.length">Images: <template v-for="(f, i) in images" :key="f.label"><a :href="f.image">{{ f.label }}</a>{{ i < images.length - 1 ? ', ' : '' }}</template></p>
    </section>

    <section v-if="rule.related.length" class="block" aria-labelledby="related">
      <h2 id="related">Related rules</h2>
      <ul class="rows"><li v-for="r in rule.related.slice(0, 2)" :key="r.id"><h3><NuxtLink :to="`/rules/${r.id}/`">{{ r.title }}</NuxtLink></h3><p>{{ r.summary }}</p></li></ul>
    </section>

    <nav class="pager" aria-label="More rules">
      <NuxtLink v-if="rule.previous" :to="`/rules/${rule.previous.id}/`"><span>Previous</span>{{ rule.previous.title }}</NuxtLink><span v-else />
      <NuxtLink v-if="rule.next" :to="`/rules/${rule.next.id}/`"><span>Next</span>{{ rule.next.title }}</NuxtLink>
    </nav>
  </article>
</template>
