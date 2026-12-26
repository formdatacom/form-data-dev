## Test

1. List every single-line text input whose label, legend or nearby text invites a description, message or explanation.
2. For each one, find how the answer is used. Look at the validation schema, database column, API type and the place where staff read it.
3. Ask whether a normal answer could run past one line. A limit above roughly 100 characters is a hint, not proof.

## Evidence

Record `answer: long` when the product accepts prose, or `answer: short` for names, codes and subject lines. Cite the file, requirement or person that told you. If nobody can say, leave it unanswered and report the field as untested.

## Repair

Replace the input with a textarea. Set `rows` to fit a typical answer and let people resize it. Move the current value into the element content, because a textarea has no value attribute.

## Preserve

- The `name`, `id`, label association, `required`, `maxlength`, `autocomplete` and event bindings.
- Existing data. Line breaks must survive storage, email and display.
- Enter now adds a line instead of submitting. Check for shortcuts that relied on it.

## Verify

Type two sentences with a line break and submit to a local or test endpoint. Confirm that both sentences stay visible while typing and that the stored value keeps its break. Then confirm that short fields, such as a gate code, are still single-line.

## Escalate

Stop and ask when the backend rejects line breaks, or when the field feeds a system with a fixed width that you cannot change.
