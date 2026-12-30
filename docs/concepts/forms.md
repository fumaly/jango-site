# Forms

`<Form>` provides progressive-enhancement submissions: a normal HTML POST works without JavaScript, and the client router intercepts submissions when JavaScript is available.

```tsx
import { Form, SubmitButton, useActionData } from 'jango-web/router';
import { redirect } from 'jango-web/router';

export default function Signup() {
  const result = useActionData<{ errors?: Record<string, string> }>();
  return (
    <Form method="post">
      <label>
        Email
        <input name="email" type="email" />
      </label>
      {result?.errors?.email !== undefined && <p>{result.errors.email}</p>}
      <SubmitButton pendingLabel="Creating...">Create account</SubmitButton>
    </Form>
  );
}

export async function action({ formData }: { formData: FormData }) {
  const email = String(formData.get('email') ?? '');
  if (!email.includes('@')) {
    return { errors: { email: 'Enter a valid email address.' } };
  }
  await db.users.insert({ email });
  return redirect('/welcome');
}
```

## How submissions work

- Without JavaScript, the form posts to its `action` (the current route by default). The server runs the route's `action` export and re-renders with the returned data.
- With JavaScript, the submit is prevented, sent to the same endpoint with an `x-jango-action` header, and the JSON result is applied to the route. The page re-renders without a full reload. A failed submission resets pending state and exposes the error through `useFormError()`.
- If `action` is a server action function, the form calls it through the generated stub, applies its return value to `useActionData()` and revalidates loader data. This path requires JavaScript: a no-JS fallback has no generated client stub to call, so use a route `action` export when progressive enhancement must include mutations. Server actions called directly (outside `<Form>`) work the same way and follow redirects.
- `enhance={false}` opts a specific form out of client enhancement.

## Props

| Prop       | Type                                    | Description                                   |
| ---------- | --------------------------------------- | --------------------------------------------- |
| `action`   | `string \| (formData) => unknown`       | URL or imported server action                 |
| `method`   | `get`, `post`, `put`, `patch`, `delete` | Submission method (default `post`)            |
| `replace`  | `boolean`                               | Replace history instead of pushing            |
| `enhance`  | `boolean`                               | Set `false` to disable client interception    |
| `onSubmit` | `(event) => void`                       | Called before enhancement; can preventDefault |

All other attributes are forwarded to the `<form>` element.

## Pending and error state

`<SubmitButton>` reads the enclosing form's status and disables itself while a submission is pending. `useFormStatus()` returns `{ pending, method, action }`; `useFormError()` returns the thrown error, if any. Pending state is reset even when form serialization or the request fails.

```tsx
function Status() {
  const { pending } = useFormStatus();
  return <p>{pending ? 'Saving...' : 'Ready'}</p>;
}
```

## Validation and field errors

Jango does not require a validation library. Return a plain object from the action or route `action` and read it with `useActionData()`:

```ts
export async function action({ formData }) {
  const title = String(formData.get('title') ?? '').trim();
  if (title.length === 0) {
    return { errors: { title: 'Title is required.' }, values: { title } };
  }
  await db.posts.insert({ title });
  return redirect('/posts');
}
```

Echo values back to keep the form populated after a failed submission.

## Redirect after submit

Return or throw `redirect('/path')` from the action. The server responds with a redirect for no-JS submissions; the client router follows it for enhanced submissions and clears the action data.

## CSRF and progressive enhancement

The server issues a readable `jango_csrf` cookie. Enhanced submissions send its value in the `x-jango-csrf` header (double-submit check) and must be same-origin. No-JS submissions are protected by the `Origin`/`Referer` host check; enable `security.allowNoOrigin` only for controlled non-browser clients. No client-side authorization state is trusted by the server.

## Related

- [Server actions](./server-actions.md)
- [Data loading](./data-loading.md)
- [Routing](./routing.md)
