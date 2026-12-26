<script setup>
import { applyComments, scan } from '@form-data-dev/linter';
import { rules as detectors } from '@form-data-dev/linter/rules';
import { loadRules, STATUS, usePage } from '~/utils/data.js';
usePage({ title: 'Linter playground', description: 'Try the reference detectors on a piece of form HTML. It runs in your browser and nothing is sent anywhere.', path: '/playground/' });
const list = await loadRules();
const current = detectors.filter(({ rule }) => rule.status !== 'deprecated');
const byId = Object.fromEntries(current.map((e) => [e.rule.id, e.rule]));
const route = useRoute();

const html = ref('');
const error = ref('');
const example = ref('');
// A link from a rule opens that rule alone.
const only = ref('');
const field = ref();
const heading = ref();
const doc = shallowRef(null);
const answers = reactive({});
const ready = ref(false);

const report = computed(() => {
  if (!doc.value) return null;
  const evidence = Object.values(answers).filter((a) => a.value).map(({ selector, fact, value }) => ({ selector, facts: { [fact]: value } }));
  const rules = only.value ? current.filter((e) => e.rule.id === only.value) : current;
  const result = scan({ document: doc.value, rules, evidence: evidence.filter((e) => Object.keys(e.facts).some((f) => rules.some((r) => r.rule.check.fact === f))), allowUnbound: true });
  applyComments(result, doc.value, rules);
  return result;
});
// Text with no elements in it is not a form, so there is nothing to report.
const markup = computed(() => !!doc.value?.body.firstElementChild);
const targets = computed(() => {
  const groups = new Map();
  for (const r of report.value?.results ?? []) {
    const rule = byId[r.ruleId];
    const selector = r.target.locator ?? ':document';
    const key = `${selector} ${rule.check.fact}`;
    if (r.status === 'na' && !r.evidence) continue;
    if (!groups.has(selector)) groups.set(selector, { selector, tag: tag(selector), items: [] });
    groups.get(selector).items.push({ ...r, key, rule, ask: !r.suppressed && rule.check.fact && (r.status === 'untested' || r.status === 'review' || r.evidence) });
  }
  return [...groups.values()];
});
// A few questions are shown straight away. A long list starts closed.
const questions = computed(() => targets.value.reduce((n, t) => n + t.items.filter((i) => i.ask).length, 0));
const totals = computed(() => ['fail', 'review', 'untested', 'pass', 'na'].map((s) => [s, report.value.coverage.totals[s]]));
const suppressed = computed(() => report.value.coverage.totals.suppressed);
const summary = computed(() => totals.value.map(([s, n]) => `${STATUS[s].label}: ${n}`).join('. '));

function tag(selector) {
  const node = selector === ':document' ? null : doc.value.querySelector(selector);
  if (!node) return 'Page';
  const open = node.cloneNode(false).outerHTML.replace(/<\/[^>]+>$/, '');
  return open.length > 140 ? `${open.slice(0, 140)}…` : open;
}
function parse(text) {
  for (const k of Object.keys(answers)) delete answers[k];
  doc.value = new DOMParser().parseFromString(text, 'text/html');
}
async function run() {
  error.value = html.value.trim() ? '' : 'Paste the HTML of a form first.';
  if (error.value) return field.value.focus();
  only.value = '';
  parse(html.value);
  await nextTick();
  heading.value?.focus();
}
function answer(item, value) {
  answers[item.key] = { selector: item.target.locator ?? ':document', fact: item.rule.check.fact, value };
}
async function load(id, narrow = false) {
  const [ruleId, name = 'bad'] = id.split('/');
  const rule = list.find((r) => r.id === ruleId);
  if (!rule) return;
  try {
    const cases = await (await fetch(`/rules/${rule.id}/conformance.json`)).json();
    const found = cases.find((c) => c.name === name) ?? cases[0];
    html.value = found.html.trim();
    example.value = ruleId;
    error.value = '';
    only.value = narrow ? ruleId : '';
    parse(html.value);
  } catch {
    error.value = 'The example could not be loaded. Check your connection and choose it again.';
  }
}
onMounted(() => {
  ready.value = true;
  if (route.query.case) load(String(route.query.case), true);
});
</script>
<template>
  <div>
    <div class="page-head"><h1>Linter playground</h1><p class="lead">Try the reference detectors on a piece of HTML. It covers only what markup can show, so it is not a form audit. Your HTML is not sent, saved or executed.</p><p class="lead">To review a real project, <NuxtLink to="/agents/">use a coding agent</NuxtLink>.</p></div>
    <form class="checker" @submit.prevent="run">
      <div class="field">
        <label for="html">Form HTML</label>
        <p id="html-help" class="help">In your browser’s developer tools, copy the outer HTML of the form element.</p>
        <textarea id="html" ref="field" v-model="html" @input="example = ''" class="input is-code" name="html" rows="9" spellcheck="false" autocapitalize="off" autocomplete="off" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? 'html-help html-error' : 'html-help'" />
        <p v-if="error" id="html-error" class="error" role="alert"><PixelIcon name="avoid" />{{ error }}</p>
      </div>
      <div class="checker-row">
        <button class="button" type="submit" :disabled="!ready">Check this HTML</button>
        <div class="field"><label for="example">Or load an example</label><select id="example" v-model="example" class="input" name="example" :disabled="!ready" @change="example && load(example)"><option value="">Choose a rule</option><option v-for="r in list" :key="r.id" :value="r.id">{{ r.title }}</option></select></div>
      </div>
      <noscript><p class="notice">This page needs JavaScript, because the check runs in your browser. You can also <a href="/docs/linter/">run the linter from the command line</a>.</p></noscript>
    </form>

    <section v-if="report" class="report" aria-labelledby="results">
      <div class="section-head"><h2 id="results" ref="heading" tabindex="-1">Results</h2></div>
      <p v-if="only && markup" class="empty">Showing one rule: {{ byId[only].title }}. <button type="button" class="link" @click="only = ''">Check every rule</button></p>
      <p v-if="!markup" class="empty">That is not form HTML. Paste the markup, starting with a tag such as &lt;form&gt;.</p>
      <ul v-if="markup" class="totals"><li v-for="[s, n] in totals" :key="s"><strong>{{ n }}</strong><StatusTag :status="s" /></li></ul>
      <p class="hidden" role="status">{{ markup ? summary : 'That is not form HTML.' }}</p>
      <p v-if="markup && suppressed" class="empty">Suppressed by a comment: {{ suppressed }}. These are not counted as passes.</p>
      <p v-if="markup && !targets.length" class="empty">None of the rules apply to this HTML. Check that you copied the whole form.</p>
      <article v-for="t in targets" :key="t.selector" class="target">
        <h3><code>{{ t.tag }}</code></h3>
        <ul>
          <li v-for="i in t.items" :key="i.checkId" class="finding">
            <StatusTag :status="i.status" />
            <div>
              <p v-if="i.suppressed">Suppressed. {{ i.suppressed.reason }}</p>
              <p><NuxtLink :to="`/rules/${i.rule.id}/`">{{ i.rule.title }}</NuxtLink></p>
              <p v-if="i.status === 'fail'">{{ i.reason.message }}</p>
              <p v-if="i.inferred" class="help">Inferred, {{ i.confidence }} confidence: {{ i.inferred }}</p>
              <details v-if="i.ask" :open="questions <= 3">
                <summary>{{ i.evidence ? 'Change your answer' : 'Answer a question' }}</summary>
                <fieldset class="choices">
                  <legend>{{ i.rule.check.observe }}</legend>
                  <label v-for="(v, k) in i.rule.check.values" :key="k"><input type="radio" :name="i.key" :value="k" :checked="answers[i.key]?.value === k" @change="answer(i, k)">{{ v.means }}</label>
                  <label><input type="radio" :name="i.key" value="not-applicable" :checked="answers[i.key]?.value === 'not-applicable'" @change="answer(i, 'not-applicable')">This rule does not fit this target.</label>
                  <label><input type="radio" :name="i.key" value="" :checked="!answers[i.key]?.value" @change="answer(i, '')">I don’t know.</label>
                </fieldset>
              </details>
            </div>
          </li>
        </ul>
      </article>
      <div v-if="report.coverage.gaps.length" class="notice"><strong>Not inspected</strong><ul><li v-for="g in report.coverage.gaps" :key="g.locator">{{ g.reason }}: <code>{{ g.locator }}</code></li></ul></div>
    </section>
  </div>
</template>
