import { Marked } from 'marked';

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const slugify = (value) => value.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

/** Markdown to HTML. Raw HTML is escaped, so contributed prose cannot inject markup. */
export function renderMarkdown(source, { headingIds = false } = {}) {
  const headings = [];
  let section = 'Table';
  const marked = new Marked({
    renderer: {
      html: ({ text }) => escapeHtml(text),
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const id = slugify(inner);
        section = inner.replace(/<[^>]+>/g, '');
        if (headingIds) headings.push({ depth, id, text: inner.replace(/<[^>]+>/g, '') });
        return headingIds
          ? `<h${depth} id="${id}"><a href="#${id}">${inner}</a></h${depth}>\n`
          : `<h${depth}>${inner}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        if (!/^(https:|\/|#|mailto:)/.test(href)) throw new Error(`Unsupported link ${href}`);
        return `<a href="${escapeHtml(href)}">${this.parser.parseInline(tokens)}</a>`;
      },
      image: () => '',
      code: ({ text }) => `<pre tabindex="0"><code>${escapeHtml(text)}</code></pre>\n`,
      table(token) {
        const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
        return `<div class="scroll" tabindex="0" role="region" aria-label="${section}"><table><thead>${row(token.header, 'th')}</thead><tbody>${token.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
      },
    },
  });
  return { html: marked.parse(source), headings };
}

/** Split a document on its level-two headings. */
export function sections(source) {
  const out = {};
  for (const part of source.split(/^## /m).slice(1)) {
    const [title, ...rest] = part.split('\n');
    out[title.trim()] = rest.join('\n').trim();
  }
  return out;
}

export function frontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return { data: {}, body: source };
  const data = Object.fromEntries(match[1].split('\n').map((line) => [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1).trim()]));
  return { data, body: source.slice(match[0].length) };
}
