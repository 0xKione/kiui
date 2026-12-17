---
"@kiui/react": minor
---

Add compositions for building a website, each from its own path and `@kiui/react/compositions`:

- **NavList**, with NavListLink and NavListGroup, a column of links in groups that open and close. **NavTabs**, with NavTab, links in a row of tabs that scrolls, each with an optional `end` beside it, such as a close button. Both mark the link with `aria-current="page"` as the current page
- **CodeBlock**, with an optional `title`, which names it, `actions` and `lineNumbers`, which aren't copied with the code
- **DataTable**, which builds a Table from `rows` and `columns`, with the labels its rows need when they stack. `scroll` makes it scroll sideways instead
- **Gallery**, which lays out images in a grid and crops them to one `ratio`
