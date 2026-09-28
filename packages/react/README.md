# @sanketux/react

Caielum React components.

```tsx
import '@sanketux/react/styles.css';
import { Button, IconButton } from '@sanketux/react';

<Button intent="secondary" onClick={save}>Save for later</Button>
<IconButton icon={<HeartIcon />} aria-label="Add to favourites" />
```

Import `styles.css` once at the root of your app. Components are marked `'use client'`. See the documentation site for each component's props, behaviour and accessibility notes.

Proprietary: for Caielum's own products. Published privately to GitHub Packages; see the documentation site's Installation page for access.
