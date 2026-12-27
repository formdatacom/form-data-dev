## Why

Long synchronous tasks can block the browser from updating typed characters and processing the next interaction. The impact depends on actual hardware and work, not a universal per-field timing number.

## How to fix it

Keep input handlers short; defer, split or move expensive nonessential computation while preserving relevant validation and correctness.

## Quick test

Use synthetic repeated typing on a representative local device. Collect interaction timing or a performance trace and establish whether input-handler work materially delays the next paint or input response.
