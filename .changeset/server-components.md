---
"@kiui/react": minor
---

Components work in server components, such as Next.js pages. The ones that need the browser are marked `'use client'`, and variant functions such as `buttonVariants` can still be called on the server. `FormField` takes a function as its child, so use it in a client file
