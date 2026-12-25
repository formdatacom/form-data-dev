<script setup>
import { usePage } from '~/utils/data.js';
usePage({ title: 'Page not found', description: 'This page does not exist.', path: '/', noindex: true });
</script>
<template>
  <div class="page-head">
    <h1>Page not found</h1>
    <p class="lead">The address may have changed. <a href="/rules/">Browse all rules</a> or go to the <a href="/">home page</a>.</p>
  </div>
</template>
