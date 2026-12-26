<script setup>
import { loadRules, site, usePage } from '~/utils/data.js';
import { AUTHORITY, METHOD } from '~/utils/labels.js';
// The filters need JavaScript. Without it, the page still lists every rule.
useHead({ noscript: [{ innerHTML: '<style>.filters,.result-bar .sort{display:none}</style>' }] });
usePage({ title: 'Rules for better web forms', description: `Search ${site.ruleCount} visual rules for clearer, more accessible web forms. Each one shows a mistake, a fix and an exception.`, path: '/rules/' });
const rules = await loadRules();
const route = useRoute();
const router = useRouter();
const PAGE = 30;
const FILTERS = ['q', 'category', 'topic', 'form', 'authority', 'method'];
const KEYS = [...FILTERS, 'sort', 'page'];
const ADVANCED = ['topic', 'form', 'authority', 'method'];
const blank = () => Object.fromEntries(KEYS.map((k) => [k, '']));
const fromUrl = () => Object.fromEntries(KEYS.map((k) => [k, String(route.query[k] ?? '')]));

// The prerendered page lists every rule. A shared address is applied once hydration is done.
const filters = reactive(useNuxtApp().isHydrating || import.meta.server ? blank() : fromUrl());
const announce = ref('');
const more = ref(false);
const hydrated = ref(false);
const apply = () => {
  Object.assign(filters, fromUrl());
  if (ADVANCED.some((k) => filters[k])) more.value = true;
};
onMounted(() => { hydrated.value = true; apply(); });

const tests = {
  q: (r, v) => v.toLowerCase().split(/\s+/).filter(Boolean).every((word) => r.search.includes(word)),
  category: (r, v) => r.categories.includes(v),
  topic: (r, v) => r.topic === v,
  form: (r, v) => !r.formTypes.length || r.formTypes.includes(v),
  authority: (r, v) => r.authority === v,
  method: (r, v) => r.methods.includes(v),
};
const matches = (r, except) => FILTERS.every((k) => k === except || !filters[k] || tests[k](r, filters[k]));
const RANK = { critical: 0, high: 1, medium: 2, low: 3 };
const ORDER = { '': null, title: (a, b) => a.title.localeCompare(b.title, 'en'), impact: (a, b) => RANK[a.impact] - RANK[b.impact] };
const found = computed(() => {
  const list = rules.filter((r) => matches(r));
  return ORDER[filters.sort] ? list.sort(ORDER[filters.sort]) : list;
});
// Every rule is in the prerendered page. The list is shortened only once scripts run.
const pages = computed(() => Math.max(1, Number.parseInt(filters.page, 10) || 1));
const shown = computed(() => (hydrated.value ? found.value.slice(0, pages.value * PAGE) : found.value));
const active = computed(() => FILTERS.some((k) => filters[k]));
const advanced = computed(() => ADVANCED.filter((k) => filters[k]).length);
const options = (key, names) => computed(() => names.map((name) => ({ name, count: rules.filter((r) => matches(r, key) && tests[key](r, name)).length })));
const used = (names, key) => names.filter((n) => rules.some((r) => tests[key](r, n)));
const categories = options('category', used(Object.keys(site.categories), 'category'));
const topics = options('topic', [...new Set(rules.map((r) => r.topic))].sort());
const forms = options('form', site.formTypes.filter((n) => rules.some((r) => r.formTypes.includes(n))));
const authorities = options('authority', used(Object.keys(AUTHORITY), 'authority'));
const methods = options('method', used(Object.keys(METHOD), 'method'));
const anyCategory = computed(() => rules.filter((r) => matches(r, 'category')).length);
const count = computed(() => (active.value ? `${found.value.length} of ${rules.length} rules` : `${rules.length} rules`));

const here = () => /^\/rules\/?$/.test(route.path);
let timer;
watch(filters, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    announce.value = count.value;
    if (!here()) return;
    const query = Object.fromEntries(KEYS.filter((k) => filters[k]).map((k) => [k, filters[k]]));
    if (KEYS.some((k) => (query[k] ?? '') !== String(route.query[k] ?? ''))) router.replace({ path: '/rules/', query });
  }, 250);
});
// A new search starts at the top of the list again.
// A change made here starts at the top of the list again. One that came from the address keeps its page.
const chosen = (from) => FILTERS.concat('sort').map((k) => String(from[k] ?? '')).join('\n');
watch(() => chosen(filters), (now) => { if (now !== chosen(route.query)) filters.page = ''; });
watch(() => route.query, () => { if (here()) apply(); });
onBeforeUnmount(() => clearTimeout(timer));
const search = ref();
function clear() {
  Object.assign(filters, blank());
  search.value?.focus();
}
</script>
<template>
  <div>
    <div class="page-head is-compact"><h1>Rules</h1><p class="lead">Each rule covers one mistake. See what goes wrong, what works better and when the advice does not apply.</p></div>
    <form class="filters" role="search" aria-label="Rules" @submit.prevent>
      <div class="field"><label for="q" class="hidden">Search rules</label><input id="q" ref="search" v-model="filters.q" class="input" type="search" name="q" autocomplete="off" placeholder="Search, e.g. “radio” or “comments”"></div>
      <fieldset class="chips">
        <legend class="hidden">Category</legend>
        <label><input v-model="filters.category" type="radio" name="category" value=""><span>All <i>{{ anyCategory }}</i></span></label>
        <label v-for="c in categories" :key="c.name"><input v-model="filters.category" type="radio" name="category" :value="c.name"><span>{{ c.name }} <i>{{ c.count }}</i></span></label>
      </fieldset>
      <details class="advanced" :open="more" @toggle="more = $event.target.open">
        <summary>More filters<span v-if="advanced"> ({{ advanced }})</span></summary>
        <div class="filter-row">
          <div class="field"><label for="topic">Topic</label><select id="topic" v-model="filters.topic" class="input" name="topic"><option value="">All topics</option><option v-for="t in topics" :key="t.name" :value="t.name">{{ t.name }} ({{ t.count }})</option></select></div>
          <div v-if="forms.length" class="field"><label for="form">Form type</label><select id="form" v-model="filters.form" class="input" name="form" aria-describedby="form-help"><option value="">All forms</option><option v-for="t in forms" :key="t.name" :value="t.name">{{ t.name }} ({{ t.count }})</option></select><p id="form-help" class="help">Includes rules for every form.</p></div>
          <div class="field"><label for="authority">Evidence behind the rule</label><select id="authority" v-model="filters.authority" class="input" name="authority"><option value="">Any</option><option v-for="t in authorities" :key="t.name" :value="t.name">{{ AUTHORITY[t.name] }} ({{ t.count }})</option></select></div>
          <div class="field"><label for="method">Can be checked from</label><select id="method" v-model="filters.method" class="input" name="method"><option value="">Any method</option><option v-for="t in methods" :key="t.name" :value="t.name">{{ METHOD[t.name] }} ({{ t.count }})</option></select></div>
        </div>
      </details>
    </form>
    <div class="result-bar">
      <h2>{{ count }}</h2>
      <button v-if="active" type="button" class="link" @click="clear">Clear filters</button>
      <span class="hidden" role="status">{{ announce }}</span>
      <p class="sort"><label for="sort">Order</label><select id="sort" v-model="filters.sort" class="input" name="sort"><option value="">Recommended</option><option value="impact">Impact</option><option value="title">A to Z</option></select></p>
    </div>
    <div v-if="shown.length" class="cards"><RuleCard v-for="r in shown" :key="r.id" :rule="r" level="h3" /></div>
    <div v-else class="empty"><h3>No rules match</h3><p>Use fewer words or clear the filters. If a rule is missing, <NuxtLink to="/docs/contributing/">you can suggest one</NuxtLink>.</p></div>
    <p v-if="shown.length < found.length" class="load-more"><button type="button" class="button is-line" @click="filters.page = String(pages + 1)">Show more rules ({{ found.length - shown.length }} left)</button></p>
  </div>
</template>
