# @lism-css/plugin

Build integrations for [Lism CSS](https://lism-css.com/en/). It applies your `lism.config.js` to the CSS, the components and the generated types, and can remove unused Lism CSS classes from production builds.

You do not need this package if you use the default `lism-css/main.css` as is and do not need to remove unused CSS.

## Requirements

- Node.js `^20.19.0` or `>=22.12.0`
- `lism-css`
- One of: Vite 6–8, Astro 6–7, Next.js 16 or later

## Installation

```bash
npm i lism-css
npm i -D @lism-css/plugin
```

## Usage

Import the CSS as usual (`import 'lism-css/main.css'`) and add the integration for your framework.

### Vite

```js
// vite.config.js
import { defineConfig } from 'vite';
import { lismCss } from '@lism-css/plugin/vite';

export default defineConfig({
  plugins: [lismCss()],
});
```

### Astro

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { lismCss } from '@lism-css/plugin/astro';

export default defineConfig({
  integrations: [lismCss()],
});
```

### Next.js

```js
// next.config.mjs
import { withLism } from '@lism-css/plugin/next';

const nextConfig = {};

export default withLism(nextConfig);
```

To use `lism-css/full.css` with your config applied, pass `{ full: true }` as the second argument.

## Removing unused CSS

Available for Vite and Astro. Pass `purge: true`:

```js
lismCss({ purge: true });
```

Class names generated from props on the client side are not detected. Read the [CSS Purge guide](https://lism-css.com/en/docs/customize/purge/) before enabling it.

## Without a supported framework

The `lism-css` command rebuilds the CSS inside the installed `lism-css` package using your `lism.config.js`. Run it again after every update of `lism-css`.

```bash
npx lism-css build         # main.css and others
npx lism-css build --full  # also full.css / full_no_layer.css
```

## Documentation

- [Installation](https://lism-css.com/en/docs/installation/)
- [lism.config.js](https://lism-css.com/en/docs/customize/config/)
- [CSS Purge](https://lism-css.com/en/docs/customize/purge/)

## License

MIT
