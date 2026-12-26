<script setup>
import { site, usePage } from '~/utils/data.js';
usePage({ title: 'Form design rules for coding agents', description: 'Give your coding agent better form design rules. Find, fix and verify form mistakes in your codebase with a prompt or an installable skill.', path: '/agents/' });
const skill = (name) => `mkdir -p .claude/skills/${name}\ncurl -fsSL ${site.siteUrl}/agents/${name}/SKILL.md -o .claude/skills/${name}/SKILL.md`;
const review = skill('form-design-review');
const contribute = skill('form-rule-contributor');
</script>
<template>
  <div class="narrow">
    <header class="lesson-head">
      <h1>Give your coding agent better form design rules.</h1>
      <p class="lead">Find, fix and verify form design mistakes directly in your codebase.</p>
    </header>

    <section class="block" aria-labelledby="prompt">
      <h2 id="prompt">Use a prompt</h2>
      <p>Paste it into any coding agent that can read your project and fetch a page. Nothing to install.</p>
      <pre class="code" tabindex="0" role="region" aria-label="Project prompt">{{ site.projectPrompt }}</pre>
      <p><CopyButton :text="site.projectPrompt" label="Copy agent prompt" /></p>
    </section>

    <section class="block" aria-labelledby="install">
      <h2 id="install">Install the skill</h2>
      <p>The review skill goes through every form in a project. Run this in the project’s root folder for Claude Code.</p>
      <pre class="code" tabindex="0" role="region" aria-label="Install commands">{{ review }}</pre>
      <p><CopyButton :text="review" label="Copy install commands" /></p>
      <p>Then ask: “Review the forms in this project.” For another agent, save <a href="/agents/form-design-review/SKILL.md">the skill file</a> where it reads skills or instructions. Read it first, as you would any instructions from outside your project.</p>
    </section>

    <section class="block" aria-labelledby="one">
      <h2 id="one">Fix one mistake</h2>
      <p>Every rule page has a <strong>Copy fix prompt</strong> button with its test, repair and verification steps. <NuxtLink to="/rules/">Explore the rules</NuxtLink>.</p>
    </section>

    <section class="block" aria-labelledby="add">
      <h2 id="add">Contribute a rule with your agent</h2>
      <p>A second skill walks an agent through adding a rule with its example and tests.</p>
      <pre class="code" tabindex="0" role="region" aria-label="Contributor skill install commands">{{ contribute }}</pre>
      <p><CopyButton :text="contribute" label="Copy install commands" /></p>
    </section>

    <section class="block" aria-labelledby="data">
      <h2 id="data">For tool makers</h2>
      <p>Rules are published as JSON. See <NuxtLink to="/docs/api/">the public API</NuxtLink> and <NuxtLink to="/docs/agents/">working with agents</NuxtLink>.</p>
    </section>
  </div>
</template>
