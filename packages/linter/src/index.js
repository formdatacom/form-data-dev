// Environment-neutral entry point. Bring your own document and rules.
export { scan, STATUSES, KINDS } from './engine.js';
export { evidenceTemplate, EvidenceError, NOT_APPLICABLE } from './evidence.js';
export { applyComments, applySuppressions, blocking, ConfigError, rulePolicy } from './policy.js';
export { formatText, formatJson, formatGithub } from './report.js';
export { locator, TARGETS } from './dom.js';
