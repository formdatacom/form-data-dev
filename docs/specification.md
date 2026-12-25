---
title: Specification
description: What a rule contains, how a decision is made and which words have a fixed meaning.
group: Implement
order: 1
---
This is a living specification. There are no versions or releases: this site always shows the latest text. No standards body has endorsed it. You can implement it in any language without using the reference linter.

## What a rule is

One rule covers one mistake that someone can act on. Each rule has a permanent ID such as FD001, a slug for its web address, and a contract. The contract says which targets it applies to, what evidence it needs and how to decide.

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
| `issue` | The message for a confirmed failure |

When a value has an `outcome`, a scanner can use it directly. When it has none, the markup matters too, and `decision` explains how to combine them. A target excluded by the markup stays `na` even when evidence is supplied.

## Targets

{{targets}}

Walk elements in document order. Page comes first. For each element, evaluate Element, then Form, Group, Field and Button where they apply. Produce one result per rule, target kind and target.

## Statuses

{{statuses}}

Never count `untested` as a pass. Never report `fail` on a rule that needs a fact when that fact is missing. A signal such as a word in a label can only produce `review`.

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

## Guidance types

{{guidance}}

Passing a rule does not make a form compliant with any standard.

## How the specification changes

A change is live as soon as its pull request is merged. Rule IDs are permanent and never reused, and old addresses redirect. Everything else can change, including decisions. A scanner should fetch the current catalog, and a report should record the date.

## Coverage

{{coverageSummary}}

{{coverage}}

## Translations

Translations keep the same ID, slug and decision. The path `rules/<slug>/i18n/<locale>/` is reserved for them. There are no translations yet.

## Downloads

{{downloads}}
