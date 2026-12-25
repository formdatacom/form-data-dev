<script setup>
import { loadRules, site, usePage } from '~/utils/data.js';
// The filters need JavaScript. Without it, the page still lists every rule.
useHead({ noscript: [{ innerHTML: '<style>.filters{display:none}</style>' }] });
usePage({ title: 'Rules for better web forms', description: `Search ${site.ruleCount} visual rules for clearer, more accessible web forms. Each one shows a mistake, a fix and an exception.`, path: '/rules/' });
const rules = await loadRules();
const route = useRoute();
const router = useRouter();
const KEYS = ['q', 'category', 'topic', 'form'];
const blank = () => Object.fromEntries(KEYS.map((k) => [k, '']));
const fromUrl = () => Object.fromEntries(KEYS.map((k) => [k, String(route.query[k] ?? '')]));

// The prerendered page lists every rule. A shared address is applied once hydration is done.
const filters = reactive(useNuxtApp().isHydrating || import.meta.server ? blank() : fromUrl());
const announce = ref('');
onMounted(() => Object.assign(filters, fromUrl()));

const tests = {
  q: (r, v) => v.toLowerCase().split(/\s+/).filter(Boolean).every((word) => r.search.includes(word)),
  category: (r, v) => r.categories.includes(v),
  topic: (r, v) => r.topic === v,
  form: (r, v) => !r.formTypes.length || r.formTypes.includes(v),
};
const matches = (r, except) => KEYS.every((k) => k === except || !filters[k] || tests[k](r, filters[k]));
const shown = computed(() => rules.filter((r) => matches(r)));
const active = computed(() => KEYS.some((k) => filters[k]));
const options = (key, names) => computed(() => names.map((name) => ({ name, count: rules.filter((r) => matches(r, key) && tests[key](r, name)).length })));
const used = (names, has) => names.filter((n) => rules.some((r) => has(r, n)));
const categories = options('category', used(Object.keys(site.categories), tests.category));
const topics = options('topic', [...new Set(rules.map((r) => r.topic))].sort());
const forms = options('form', used(site.formTypes, (r, n) => r.formTypes.includes(n)));
const anyCategory = computed(() => rules.filter((r) => matches(r, 'category')).length);
const count = computed(() => (active.value ? `${shown.value.length} of ${rules.length} rules` : `${rules.length} rules`));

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
watch(() => route.query, () => { if (here()) Object.assign(filters, fromUrl()); });
onBeforeUnmount(() => clearTimeout(timer));
const search = ref();
function clear() {
  Object.assign(filters, blank());
  search.value?.focus();
}
</script>
<template>
  <div>
    <div class="page-head"><h1>Rules</h1><p class="lead">Each rule covers one mistake. See what goes wrong, what works better and when the advice does not apply.</p></div>
    <form class="filters" role="search" aria-label="Rules" @submit.prevent>
      <div class="filter-row">
        <div class="field is-wide"><label for="q">Search</label><input id="q" ref="search" v-model="filters.q" class="input" type="search" name="q" autocomplete="off" aria-describedby="q-help"><p id="q-help" class="help">Try “comments”, “radio” or a rule ID.</p></div>
        <div class="field"><label for="topic">Topic</label><select id="topic" v-model="filters.topic" class="input" name="topic"><option value="">All topics</option><option v-for="t in topics" :key="t.name" :value="t.name">{{ t.name }} ({{ t.count }})</option></select></div>
        <div v-if="forms.length" class="field"><label for="form">Form type</label><select id="form" v-model="filters.form" class="input" name="form" aria-describedby="form-help"><option value="">All forms</option><option v-for="t in forms" :key="t.name" :value="t.name">{{ t.name }} ({{ t.count }})</option></select><p id="form-help" class="help">Includes rules for every form.</p></div>
      </div>
      <fieldset class="chips">
        <legend>Category</legend>
        <label><input v-model="filters.category" type="radio" name="category" value=""><span>All <i>{{ anyCategory }}</i></span></label>
        <label v-for="c in categories" :key="c.name"><input v-model="filters.category" type="radio" name="category" :value="c.name"><span>{{ c.name }} <i>{{ c.count }}</i></span></label>
      </fieldset>
    </form>
    <div class="result-bar"><h2>{{ count }}</h2><button v-if="active" type="button" class="link" @click="clear">Clear filters</button><span class="hidden" role="status">{{ announce }}</span></div>
    <div v-if="shown.length" class="cards"><RuleCard v-for="r in shown" :key="r.id" :rule="r" level="h3" /></div>
    <div v-else class="empty"><h3>No rules match</h3><p>Use fewer words or clear the filters. If a rule is missing, <NuxtLink to="/docs/contributing/">you can propose one</NuxtLink>.</p></div>
  </div>
</template>
