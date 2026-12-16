---
"@kiui/react": minor
---

Add `observeTracking` (`@kiui/react/tracking`), which hands what tracked components do to any analytics tool, in one event shape. A Button, Link or ClickableText with a `trackingId` reports `click`, a field reports `change` once it loses focus, and a Form reports `submit`. Containers such as Card and Stack keep `trackingId` as an attribute but report nothing. `announce` reports an app's own elements, with its own actions such as `open`. It has no dependencies, and never reads input values
