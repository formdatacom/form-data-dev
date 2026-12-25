import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
export const vocabulary = readJson(join(ROOT, 'spec/vocabulary.json'));

/** Project settings from project.json, overridden by the environment. */
export function loadProject(env = process.env) {
  const file = join(ROOT, '.env');
  if (env === process.env && existsSync(file)) process.loadEnvFile(file);
  const project = readJson(join(ROOT, 'project.json'));
  const trim = (url) => url?.replace(/\/+$/, '') || null;
  return {
    ...project,
    siteUrl: trim(env.SITE_URL || project.siteUrl),
    repositoryUrl: trim(env.REPOSITORY_URL || project.repositoryUrl),
    snap: {
      base: trim(env.JOLLY_SNAP_URL) || 'https://snap.jolly.tools',
      account: env.JOLLY_SNAP_ACCOUNT || null,
      key: env.JOLLY_SNAP_KEY || null,
    },
  };
}
