## Test

Review the authorized local authentication, mutation handler and CSRF middleware or unit tests. Verify that the documented cross-site defense protects the relevant mutation; do not exercise production endpoints.

## Repair

Apply a suitable CSRF defense for the architecture, such as framework-provided request verification or a documented equivalent.

## Preserve

Nonmutating requests or architectures without ambient browser credentials may be outside this specific CSRF scope. Preserve unrelated valid answers, semantics and intended actions.

## Verify

Repeat the test on the repaired local form and verify a documented exception. Record the actual outcome and any remaining inaccessible evidence.

## Escalate

If required product context, source or safe access is unavailable, record insufficient evidence. Do not guess, collect private answers, or submit a live request.
