# @caielum/react

Caielum React components.

```tsx
import '@caielum/react/styles.css';
import { Button, IconButton } from '@caielum/react';

<Button intent="secondary" onClick={save}>Save for later</Button>
<IconButton icon={<HeartIcon />} aria-label="Add to favourites" />
```

Import `styles.css` once at the root of your app. Components are marked `'use client'`. See the documentation site for each component's props, behaviour and accessibility notes.
