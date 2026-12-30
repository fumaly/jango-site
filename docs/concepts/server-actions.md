# Server actions

Server actions run only on the server. The browser receives generated stubs that call a protected endpoint; the implementation module never enters the client bundle.

## Defining an action

```ts
// src/actions/user.ts
'use server';

export async function createUser(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  if (name.length < 2) {
    return { error: 'Name must be at least two characters.', field: 'name' };
  }
  const user = await db.users.insert({ name });
  return { success: true, user };
}
```

A module with a `"use server"` directive is discovered during dev and build. Every exported async function becomes an action with a stable id. Non-async exports are rejected.

## Calling an action

Import the action into a page or component and pass it to `<Form>`:

```tsx
// src/pages/users/new.tsx
import { Form, SubmitButton, useActionData } from 'jango-web/router';
import { createUser } from '../../actions/user';

export default function NewUser() {
  const result = useActionData<{ error?: string; success?: boolean }>();
  return (
    <Form action={createUser}>
      <input name="name" />
      {result?.error !== undefined && <p role="alert">{result.error}</p>}
      <SubmitButton pendingLabel="Saving...">Create</SubmitButton>
    </Form>
  );
}
```

The compiler replaces the imported implementation with a client stub that POSTs the serialized arguments to `/_jango/actions/<id>`. The server resolves the id in its own registry, runs the implementation and serializes the result. `<Form>` applies the result to `useActionData()` and revalidates loader data.

Server action forms require JavaScript because the stub lives in the client bundle. For a form that must submit without JavaScript, export a route `action` from the page instead; see [Forms](./forms.md).

In browser code the same stub can be called directly:

```ts
import { createUser } from '../actions/user';
const result = await createUser(formData);
```

## Serialization

- Arguments are serialized with Jango's payload codec: primitives, plain objects, arrays, `Date`, `Map`, `Set` and `FormData` are supported.
- `FormData` is transmitted as multipart form data, so file uploads work.
- Returned values must be serializable. Redirects are handled specially.
- Throwing `redirect()` from an action redirects after the mutation.

## Security

Server actions are security-sensitive. Jango enforces:

- **Server-only code:** action modules are replaced by stubs for the client build; importing Node built-ins or `jango-web/server` from client code fails the build.
- **CSRF:** action requests require a same-origin request (or an allowed `Origin`) and, for browser calls, a double-submit token from the readable `jango_csrf` cookie. Set `security.allowNoOrigin` only for controlled non-browser clients.
- **Body limits:** requests larger than `server.bodyLimit` (default 1 MiB) receive `413` before parsing.
- **Method restrictions:** actions only accept `POST`.
- **Error safety:** internal errors are not sent to the browser in production; use the returned status/error payload for expected failures.
- **Authorization:** Jango does not trust client-provided roles. Read the session server-side inside the action and reject unauthorized calls.

```ts
'use server';
import { getRequestContext, loadSession } from 'jango-web/server';

export async function deletePost(id: string) {
  const { cookies } = getRequestContext();
  const session = loadSession(cookies, { secret: process.env.SESSION_SECRET! });
  if (session.get('role') !== 'admin') {
    throw new Error('Forbidden');
  }
  await db.posts.delete(id);
  return { success: true };
}
```

## Validation hooks

Actions are plain functions, so validation can use any library. Return field errors as data:

```ts
export async function updateProfile(formData: FormData) {
  const errors: Record<string, string> = {};
  const email = String(formData.get('email') ?? '');
  if (!email.includes('@')) errors.email = 'Enter a valid email.';
  if (Object.keys(errors).length > 0) return { errors };
  await db.users.update({ email });
  return { success: true };
}
```

Read the result with `useActionData()` and render field errors next to inputs. See [Forms](./forms.md).

## Related

- [Forms](./forms.md)
- [Middleware](./middleware.md)
- [Security](../deployment/self-hosting.md#security)
