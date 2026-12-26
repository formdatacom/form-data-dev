export type Status = 'pass' | 'fail' | 'review' | 'untested' | 'na';
export type Confidence = 'high' | 'medium' | 'low';
export type Kind = 'Page' | 'Element' | 'Form' | 'Group' | 'Field' | 'Button';
export type Capability =
  | 'markup' | 'owner-context' | 'source-code' | 'rendered-state'
  | 'keyboard-interaction' | 'browser-interaction' | 'error-state' | 'multi-step-flow';

export interface VisitorContext {
  /** Evidence value supplied for this rule and target, if any. */
  fact?: string;
  form: Element | null;
  group: Element | null;
  /** True when visitGroup runs for same-name choices that have no group element. */
  implicit: boolean;
  text(node: Element | null): string;
  label(node: Element): string;
  plainLabel(node: Element): string;
  autofill(node: Element): string;
  visibleLabel(node: Element): string;
  description(node: Element): string;
  descriptions(node: Element): string[];
  caption(node: Element): string;
  isText(node: Element): boolean;
  isTextEntry(node: Element): boolean;
  language(node: Element): string;
  isEnglish(node: Element): boolean;
  choices(node: Element): HTMLInputElement[];
  radios(node: Element): HTMLInputElement[];
}
export interface Judgement { status: Status; confidence?: Confidence; inferred?: string }
export type Visitor<T = Element> = (node: T, context: VisitorContext) => Status | Judgement;
export interface Detector {
  visitPage?: Visitor<Document>;
  visitElement?: Visitor;
  visitForm?: Visitor<HTMLFormElement>;
  visitGroup?: Visitor;
  visitField?: Visitor<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>;
  visitButton?: Visitor<HTMLButtonElement & HTMLInputElement>;
}
export interface RuleEntry { rule: any; detector?: Detector | null; agent?: string }
export interface Observation { selector: string; facts: Record<string, string | null> }
export interface EvidenceEnvelope {
  snapshot: string;
  observer: { name: string; type?: 'agent' | 'person' | 'browser' | 'source' };
  observedAt: string;
  step?: string;
  locale?: string;
  viewport?: { width: number; height: number };
  observations: Observation[];
}
export interface Result {
  ruleId: string;
  checkId: string;
  status: Status;
  /** markup: certain from HTML. evidence: decided with supplied facts. inference: judged from wording or structure. heuristic: a hint, only ever a review. */
  basis: 'markup' | 'evidence' | 'inference' | 'heuristic';
  confidence: Confidence;
  inferred?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
  level?: 'warn';
  fix?: string;
  target: { kind: Kind; index: number; locator: string | null; line?: number; column?: number };
  reason: { code: string; message: string };
  evidence: { fact: string; value: string; origin: object } | null;
  capabilities: Capability[];
  url: string;
  needs?: { fact: string; observe: string; values: Record<string, string> };
  suppressed?: { source: 'comment' | 'config'; reason?: string; expires?: string };
}
export interface Report {
  input?: string;
  tool: { name: string; version?: string };
  scope: string;
  snapshot: string | null;
  results: Result[];
  coverage: {
    totals: Record<Status | 'suppressed', number>;
    rules: ({ ruleId: string; targets: number } & Record<Status | 'suppressed', number>)[];
    disabled?: string[];
    gaps: { reason: string; index: number; locator: string | null }[];
  };
  diagnostics: { level: 'error' | 'warning'; code: string; message: string; ruleId?: string; locator?: string | null }[];
}
export function scan(options: {
  document: Document;
  rules: RuleEntry[];
  evidence?: EvidenceEnvelope | EvidenceEnvelope[] | Observation[];
  snapshot?: string | null;
  locate?: (node: Element) => { line: number; column: number } | null;
  allowUnbound?: boolean;
}): Report;
export function evidenceTemplate(report: Report): EvidenceEnvelope;
export function applySuppressions(report: Report, document: Document, suppressions?: object[], today?: string, names?: Map<string, string>): Report;
export function rulePolicy(setting: string[] | Record<string, 'error' | 'warn' | 'off'> | undefined, rules: RuleEntry[]): { enabled: RuleEntry[]; disabled: string[]; warnings: Set<string> };
export function blocking(report: Report, failOn?: Status[]): Result[];
export function formatText(reports: Report[]): string;
export function formatJson(reports: Report[]): string;
export function formatGithub(reports: Report[]): string;
export function locator(node: Element): string | null;
export const STATUSES: Status[];
export const KINDS: Kind[];
export const TARGETS: Record<string, string>;
export const NOT_APPLICABLE: 'not-applicable';
export class EvidenceError extends Error { code: string }
export class ConfigError extends Error {}
