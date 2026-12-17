---
"@kiui/react": minor
---

**Breaking:** each Gallery image's test ID is `<testId>__image-<id>` when the image has an `id`, and `<testId>__image-<index>` otherwise, such as `photos__image-0`. It used to include the image's `src`
