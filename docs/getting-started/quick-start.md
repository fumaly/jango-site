# Quick start

This guide builds a small full-stack app from scratch and exercises every part of the framework.

## 1. Create the project

```bash
npx create-jango-app my-app
cd my-app
npm run dev
```

`npx jango-web create my-app` runs the same generator if the project already depends on the framework.

Open `http://localhost:3000`. You should see the welcome page with a working counter.

The generator installs dependencies itself. If you skipped that with `--no-install`, run
`npm install` first.

## 2. Add a page

Create `src/pages/hello.tsx`:

```tsx
export const metadata = {
  title: 'Hello',
  description: 'A new page.',
};

export default function Hello() {
  return (
    <section>
      <h1>Hello page</h1>
      <p>This route is /hello. No configuration needed.</p>
    </section>
  );
}
```

The browser reloads automatically; open `/hello`. The optional `metadata` export sets the document title and description for the page.

## 3. Use reactive state

Create `src/pages/ticker.tsx`:

```tsx
import { state } from 'jango-web';

export default function Ticker() {
  const count = state(0);

  return <button onClick={() => count.value++}>clicks: {count.value}</button>;
}
```

Open `/ticker` and click. The page is server-rendered (`clicks: 0` in the initial HTML) and then hydrated; clicks update the DOM without a reload.

## 4. Add an API route

Create `src/pages/api/time.ts`:

```ts
export function GET() {
  return Response.json({ now: new Date().toISOString() });
}
```

`/api/time` now returns JSON. API handlers can be async, read the request body, use dynamic params and set any status code. They use the standard web `Request` and `Response` objects.

## 5. Add a dynamic route

Create `src/pages/notes/[id].tsx`:

```tsx
export default function Note({ params }: { params: Record<string, string> }) {
  return <h1>Note {params.id}</h1>;
}
```

`/notes/42` renders "Note 42". Static segments win over dynamic ones (`/notes/new` would prefer `notes/new.tsx` if you create it).

## 6. Load data and submit a form

Add a loader and a server action:

```tsx
// src/pages/notes/[id].tsx
import { Form, SubmitButton, useActionData, useLoaderData } from 'jango-web/router';
import { loadNote, saveNote } from '../../actions/notes';

export async function loader({ params }: { params: Record<string, string> }) {
  return loadNote(params.id);
}

export default function Note() {
  const note = useLoaderData<{ id: string; text: string }>();
  const result = useActionData<{ saved?: boolean }>();
  return (
    <section>
      <h1>Note {note.id}</h1>
      <Form action={saveNote}>
        <input name="text" value={note.text} />
        <SubmitButton pendingLabel="Saving...">Save</SubmitButton>
      </Form>
      {result?.saved === true && <p>Saved.</p>}
    </section>
  );
}
```

```ts
// src/actions/notes.ts
'use server';
import { readFile, writeFile } from 'node:fs/promises';

export async function loadNote(id: string) {
  return { id, text: await readFile(`notes/${id}.txt`, 'utf8').catch(() => '') };
}

export async function saveNote(formData: FormData) {
  await writeFile('notes.txt', String(formData.get('text') ?? ''));
  return { saved: true };
}
```

The loader runs during SSR and client navigation. The action runs only on the server; the browser receives a stub.

## 7. List the routes

```bash
npm run routes
```

```
  Type  Route         File
  ----  ------------  -----------------------------
  page  /             src/pages/index.tsx
  page  /about        src/pages/about.tsx
  page  /hello        src/pages/hello.tsx
  page  /notes/:id    src/pages/notes/[id].tsx
  page  /ticker       src/pages/ticker.tsx
  api   /api/hello    src/pages/api/hello.ts
  api   /api/time     src/pages/api/time.ts
```

## 8. Build and run in production

```bash
npm run build   # writes dist/
npm start       # runs dist/server/entry.js with plain node
```

The production server needs no development dependencies: `dist/server/entry.js` is a self-contained bundle, and client assets are served from `dist/client/` with immutable caching for hashed files.

## Where to go next

- [Project structure](./project-structure.md)
- [Concepts: JSX and components](../concepts/jsx.md)
- [Data loading](../concepts/data-loading.md)
- [Server actions](../concepts/server-actions.md)
