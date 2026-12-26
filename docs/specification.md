---
title: Specification
description: What a rule contains, how a decision is made and which words have a fixed meaning.
group: Implement
order: 1
---
This is an open standard for web form design, published as a living specification. There are no versions or releases: this site always shows the latest text. No standards body has endorsed it. You can implement it in any language without using the reference linter.

## What a rule is

One rule covers one mistake that someone can act on. Each rule has a permanent ID, a short slug such as `keep-labels-visible`, used in addresses, results, configuration and comments. It also has a contract. The contract says which targets it applies to, what evidence it needs and how to decide.

The written `decision` and the conformance cases are authoritative. The reference linter is one implementation of them. If the decision and a case disagree, that is a defect in the specification. [Report it](/docs/contributing/#correct-a-mistake).

## Contract fields

These fields live under `check` in every rule.

| Field | Meaning |
| --- | --- |
| `target` | The kind of element that receives a result |
| `applies` | Which of those elements are in scope |
| `mode` | How far automation can go |
| `capabilities` | What a scanner must be able to do to collect the evidence |
| `fact` | The name of the one fact the rule needs |
| `values` | Every accepted value of that fact |
| `evidence` | What each value means, with its outcome when the value alone decides |
| `observe` | How to obtain the fact |
| `decision` | The full decision, in words |
| `issue` | The message for a failure |
| `procedure` | How to test by hand or with an agent |
| `fix` | The recommended repair |

The catalog generates `procedure` and `fix` from the rule's agent instructions and guide.

When a value has an `outcome`, a scanner can use it directly. When it has none, the markup matters too, and `decision` explains how to combine them. A target excluded by the markup stays `na` even when evidence is supplied.

## Exceptions

A rule may list `exceptions`: legitimate cases where its advice does not apply, in plain words. Check them before reporting a failure. A target that falls under one is not a failure.

## Behaviour scenarios

A rule about behaviour, such as blocked paste, may carry Gherkin `scenarios`. They describe what to do on a safe copy of the form and what should happen. Run them with any tool, or follow them by hand. Never run them against a live form. If you cannot interact with the form, report `untested`.

## Targets

{{targets}}

Walk elements in document order. Page comes first. For each element, evaluate Element, then Form, Group, Field and Button where they apply. Produce one result per rule, target kind and target.

## Statuses

{{statuses}}

Never count `untested` or a suppressed result as a pass.

## Judgement

A scanner gives its best useful judgement from the available evidence, as a linter does. Uncertainty lowers confidence; it does not stop a judgement. A scanner may fail a target without supplied evidence only when markup or wording makes the intent clear, and it must say what it inferred. It must not invent evidence. When there is not enough to judge, the result is `untested`.

{{confidence}}

## Three separate axes

**Authority** is the basis of the advice (`guidance.type`). **Impact** is the consequence when the rule is broken. **Confidence** is how strongly the evidence shows that one target breaks it. None decides another.

### Authority values

{{guidance}}

### Impact values

{{impact}}

Each rule also suggests a `weight`. No scoring formula is defined yet. A score, when one exists, must be shown with assessment coverage and the catalog revision, and is not a measure of accessibility conformance or conversion.

## Overrides

A person may suppress a finding for an element or form, or turn a rule down or off in project configuration. The portable comment is `fddlint-disable-next <rule-id> -- reason`, applied to the next element and its contents. [FDD Lint](/docs/linter/#suppress-a-finding) documents the syntax. An override hides a finding. It does not change what was observed.

## Verification methods

Each rule says what source, browser and agent methods can establish.

{{support}}

## Automation modes

{{modes}}

## Capabilities

{{capabilities}}

If your scanner lacks a capability, report the affected targets as `untested` and list the capability as unsupported.

## Language

Phrase checks in the current rules are written for English. Apply them only when the nearest `lang` attribute is English or missing. On other pages the phrase tells you nothing, so continue without that signal.

## Categories and form types

Categories help people browse. They never decide whether a rule applies.

{{categories}}

Form types: {{formTypes}}.

## Conformance to standards

Passing a rule does not make a form compliant with any standard.

## How the specification changes

A change is live as soon as its pull request is merged. Rule IDs are permanent and never reused. Everything else can change, including decisions. A scanner should fetch the current catalog, and a report should record the date.

## Coverage

{{coverageSummary}}

{{coverage}}

## Translations

Translations keep the same ID and decision. The path `rules/<slug>/i18n/<locale>/` is reserved for them. There are no translations yet.

## Downloads

{{downloads}}
