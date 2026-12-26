// Pure DOM helpers. They run on any standards-compliant document: a browser page,
// DOMParser output or jsdom. No filesystem, network or automation dependency.

const GROUP = 'fieldset,[role=group],[role=radiogroup]';
const CHOICE = 'input[type=checkbox],input[type=radio]';

/** CSS selectors that define each target kind. Page is the document itself. */
export const TARGETS = {
  Element: '*',
  Form: 'form',
  Group: GROUP,
  Field: 'input:not([type=hidden],[type=button],[type=submit],[type=reset],[type=image]),textarea,select',
  Button: 'button,input[type=button],input[type=submit],input[type=reset],input[type=image]',
};

const TEXT_ENTRY = new Set(['text', 'email', 'tel', 'url', 'search', 'password', 'number']);
const collapse = (value) => (value || '').trim().replace(/\s+/g, ' ');

/** Visible-text candidate: skips control values, scripts and styles so user data never leaks in. */
export function text(node) {
  if (!node) return '';
  let out = '';
  const walk = (n) => {
    if (n.nodeType === 3) out += n.data;
    else if (n.nodeType === 1 && !/^(textarea|select|script|style|template)$/.test(n.localName)) {
      if (n.localName === 'br') out += ' ';
      n.childNodes.forEach(walk);
    }
  };
  node.childNodes.forEach(walk);
  return collapse(out);
}

const byId = (n, id) => n.getRootNode().getElementById?.(id) ?? n.ownerDocument.getElementById(id);
const referenced = (n, attribute) =>
  (n.getAttribute(attribute) || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => text(byId(n, id)))
    .filter(Boolean);

/** Accessible-name candidate from markup. Not a full accessible-name computation. */
export const label = (n) =>
  referenced(n, 'aria-labelledby').join(' ') ||
  collapse(n.getAttribute('aria-label')) ||
  [...(n.labels || [])].map(text).filter(Boolean).join(' ') ||
  text([...n.children].find((c) => c.localName === 'legend'));

/** Label text a sighted person could see. An aria-label does not count. Visibility is not verified. */
export const visibleLabel = (n) =>
  referenced(n, 'aria-labelledby').join(' ') || [...(n.labels || [])].map(text).filter(Boolean).join(' ');

/** The label without a required marker or a closing colon, for matching what a field is called. */
export const plainLabel = (n) => label(n).replace(/(\s*(\*|\(required\)|:))+$/i, '');

/** The field named by autocomplete, without section, shipping or contact prefixes. Empty when there is none. */
export const autofill = (n) =>
  (n.getAttribute('autocomplete') || '').toLowerCase().split(/\s+/).filter((t) => t && t !== 'webauthn').at(-1) ?? '';

/** Linked messages, one entry per referenced element. aria-errormessage wins when present. */
export function descriptions(n) {
  const errors = referenced(n, 'aria-errormessage');
  return errors.length ? errors : referenced(n, 'aria-describedby');
}
export const description = (n) => descriptions(n).join(' ');

/** Written caption of a button. Icon-only buttons return an empty string. */
export const caption = (n) =>
  n.localName === 'input'
    ? collapse(n.getAttribute(n.type === 'image' ? 'alt' : 'value'))
    : text(n);

/** One-line or multi-line free text. */
export const isText = (n) => n.localName === 'textarea' || (n.localName === 'input' && n.type === 'text');
/** Any control a person types into, including email, tel and password. */
export const isTextEntry = (n) =>
  n.localName === 'textarea' || (n.localName === 'input' && TEXT_ENTRY.has(n.type));

export const form = (n) => n.form ?? n.closest?.('form') ?? null;
export const group = (n) => n.closest?.(GROUP) ?? null;

/** Declared language, or an empty string when the document does not say. */
export const language = (n) => n.closest?.('[lang]')?.getAttribute('lang')?.toLowerCase() || '';
/** English phrase checks may run only when the content is English or undeclared. */
export const isEnglish = (n) => {
  const lang = language(n);
  return !lang || lang === 'en' || lang.startsWith('en-');
};

/** Same-name choices with one form owner that sit outside any group element. */
export function implicitGroups(doc) {
  const sets = new Map();
  for (const n of doc.querySelectorAll(CHOICE)) {
    if (!n.name || group(n)) continue;
    const owner = form(n) || doc;
    if (!sets.has(owner)) sets.set(owner, new Map());
    const names = sets.get(owner);
    const key = n.type + ':' + n.name;
    names.set(key, [...(names.get(key) || []), n]);
  }
  const first = new Map();
  for (const names of sets.values())
    for (const members of names.values()) if (members.length > 1) first.set(members[0], members);
  return first;
}

/** Choices that belong directly to a group, ignoring those in nested groups. */
export const choicesIn = (n) => [...n.querySelectorAll(CHOICE)].filter((x) => group(x) === n);

/**
 * A selector that matches exactly this element in this snapshot. Self-contained on purpose:
 * browser adapters serialize it into the page.
 */
export function locator(node) {
  if (!node || node.nodeType !== 1) return null;
  const doc = node.ownerDocument;
  const quoted = (id) => '[id="' + id.replace(/["\\]/g, '\\$&').replace(/\n/g, '\\a ') + '"]';
  const steps = [];
  for (let n = node; n && n.nodeType === 1; n = n.parentElement) {
    if (n.id && doc.querySelectorAll(quoted(n.id)).length === 1) {
      steps.unshift(quoted(n.id));
      break;
    }
    const twins = n.parentElement
      ? [...n.parentElement.children].filter((x) => x.localName === n.localName)
      : [n];
    steps.unshift(n.localName + (twins.length > 1 ? ':nth-of-type(' + (twins.indexOf(n) + 1) + ')' : ''));
  }
  return steps.join(' > ');
}

/** Content the light-DOM walk cannot see into. Reported, never silently skipped. */
export function gapReason(n) {
  if (/^(iframe|frame|object|embed)$/.test(n.localName)) return 'frame';
  if (n.shadowRoot || (n.localName === 'template' && n.hasAttribute('shadowrootmode'))) return 'shadow-root';
  if (n.localName.includes('-')) return 'custom-element';
  if (
    n.matches('[contenteditable]:not([contenteditable=false]),[role=textbox],[role=combobox],[role=checkbox],[role=radio],[role=switch],[role=listbox],[role=spinbutton]') &&
    !n.matches('input,select,textarea')
  )
    return 'custom-control';
  return null;
}

export const helpers = {
  text, label, plainLabel, autofill, visibleLabel, description, descriptions, caption, isText, isTextEntry, language, isEnglish,
};
