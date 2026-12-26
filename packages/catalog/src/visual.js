// Turns one visual fragment into inert, namespaced markup. The same output is used on
// cards, lesson pages and share templates, so there is one comparison to maintain.
import { JSDOM } from 'jsdom';

const TAGS = new Set('form fieldset legend label div input button textarea b p br small strong span select option'.split(' '));
const ATTRIBUTES = /^(type|id|class|for|name|value|checked|selected|disabled|rows|placeholder|min|max|minlength|maxlength|autocomplete|aria-[a-z-]+)$/;
/** ring draws a focus indicator. silent marks a focused control without one. end shows the end of a long value. */
const CLASSES = new Set(['ring', 'silent', 'end']);
const TYPES = /^(text|email|tel|url|search|password|number|date|checkbox|radio|submit|button)$/;

/** Replaced with a unique value each time a comparison is placed on a page. */
export const SCOPE = 'fx0';

export function visualProblems(html) {
  const problems = [];
  // Each window is closed, or a few hundred rules exhaust the memory of a build.
  const { window } = new JSDOM(html);
  const { document } = window;
  if (/<!--/.test(html)) problems.push('Remove comments.');
  for (const n of document.querySelectorAll('head *, body *')) {
    if (!TAGS.has(n.localName)) problems.push(`<${n.localName}> is not allowed in a visual.`);
    for (const a of n.attributes)
      if (!ATTRIBUTES.test(a.name)) problems.push(`Attribute ${a.name} is not allowed on <${n.localName}>.`);
    for (const c of n.classList) if (!CLASSES.has(c)) problems.push(`Class ${c} is unknown. Use ${[...CLASSES].join(', ')}.`);
    if (n.localName === 'input' && !TYPES.test(n.type)) problems.push(`Input type ${n.type} is not allowed in a visual.`);
  }
  if (!document.querySelector('input,textarea,select,button')) problems.push('The visual shows no form control.');
  window.close();
  return problems;
}

export function renderVisual(html, variant) {
  const { window } = new JSDOM(html);
  const { document } = window;
  const prefix = `${SCOPE}-${variant}-`;
  for (const n of document.body.querySelectorAll('*')) {
    for (const key of ['id', 'name', 'for'])
      if (n.hasAttribute(key)) n.setAttribute(key, prefix + n.getAttribute(key));
    for (const key of ['aria-describedby', 'aria-labelledby', 'aria-errormessage'])
      if (n.hasAttribute(key)) n.setAttribute(key, n.getAttribute(key).split(/\s+/).map((id) => prefix + id).join(' '));
    if (n.localName === 'input' && n.matches('[type=email],[type=tel],[type=password],:not([type])')) n.setAttribute('autocomplete', 'off');
    if (n.localName === 'button') n.setAttribute('type', 'button');
  }
  // A static stand-in for a field scrolled to its end. It needs no script to look right.
  for (const n of document.querySelectorAll('input.end')) {
    const shell = document.createElement('span');
    shell.className = 'fx-input fx-end';
    const value = document.createElement('span');
    value.textContent = n.value;
    shell.append(value);
    n.replaceWith(shell);
  }
  // A real form element would add landmarks and could submit.
  for (const n of document.querySelectorAll('form')) {
    const box = document.createElement('div');
    box.className = 'fx-form';
    box.append(...n.childNodes);
    n.replaceWith(box);
  }
  const out = `<div class="fx" inert>${document.body.innerHTML.trim()}</div>`;
  window.close();
  return out;
}
