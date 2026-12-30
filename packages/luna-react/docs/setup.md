# Setup

How a form is configured and rendered. The pages under `fields/`,
`validation/` and `events/` describe the JSON; this one describes the code
around it.

## Installing

```bash
pnpm add react-luna-form
```

The package carries no dependencies of its own: everything it needs is a peer
dependency, so your application resolves one copy of React, Zod and the rest.

| Peer                 | Version   | Used for                                    |
| -------------------- | --------- | ------------------------------------------- |
| `react`, `react-dom` | `^19.2.0` | rendering, and `useActionState` on submit   |
| `zod`                | `^4.0.6`  | the schema derived from `sections`          |
| `jotai`              | `^3.1.0`  | the value, error and source stores          |
| `swr`                | `^2.0.0`  | fetching a field's remote `source`          |
| `date-fns`           | `^4.0.0`  | date and time formatting, `duration` filter |
| `fast-equals`        | `^6.0.0`  | change detection in the stores              |
| `tailwind-merge`     | `^3.7.0`  | merging the classes the components render   |

None of them is optional, and none is bundled. A package manager that installs
peers automatically (npm 7+, or pnpm with `auto-install-peers=true`) brings
them in for you; anywhere else, install them alongside the library. A missing
peer surfaces as a module resolution error at import time, not as a form that
renders badly.

React has to be 19.2 or later and jotai 3.1 or later. A field that keeps its
value through a hide is put away with React's `Activity` rather than unmounted
(see [Keeping a value through a hide](./events/change.md#keeping-a-value-through-a-hide)),
which 19.2 introduced; and jotai before 3.1 could leave such a field showing a
value from before it was put away when the value it holds went back to the one
it first rendered.

Zod has to be 4.0.6 or later. An earlier 4.0 reports a value that an optional
text or email field holds back as `Invalid input`, instead of with the field's
own message.

## Styling

The components render Tailwind utility classes and **the build ships no CSS**.
With [Tailwind CSS v4](https://tailwindcss.com) installed, point it at the
package so the classes inside the published bundle are generated:

```css
@import 'tailwindcss';

@source '../node_modules/react-luna-form';
```

Without that `@source` line every class the library renders is scanned out as
unused: the markup is correct, the labels and inputs are all there, and none of
the layout is — which reads as a broken build rather than a missing line of
CSS.

Every element also carries a `data-slot` attribute — `field`, `field-label`,
`field-control`, `field-set`, `field-set-content`, `field-content`,
`field-group`, `field-separator`, `collapsible-content`, `column`,
`list-item-card` — so a design system can restyle the structure without
patching the library. The components you register yourself are yours to style;
these slots cover the scaffolding around them.

## Entry points

| Import                   | Contains                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `react-luna-form`        | `Form` (client), `withDeclaredFields`, and the `Sections`, `Source` and `ZodSchema` types |
| `react-luna-form/server` | `Form` (server) and `Fallback`, usable under the `react-server` condition                 |
| `react-luna-form/config` | `defineConfig` and the `define*` registration helpers                                     |
| `react-luna-form/schema` | `buildFormSchema`, `buildToolSchema`, `checkDefinition` and `collectIssues`               |

The client bundle is published carrying a `'use client'` directive, so an App
Router project imports `Form` straight from a Server Component and needs no
wrapper module of its own to say it. The server bundle carries none and
resolves under the `react-server` condition, which is what lets a Server
Component render the form itself.

## Configuring

`defineConfig` is called once, usually in a `luna.config.ts` at the root of the
application, and its result is passed to every `Form`.

```ts
import { defineConfig, defineInput, defineSelect } from 'react-luna-form/config'

export default defineConfig({
  inputs: [defineInput(Input), defineSelect(Select)],
})
```

### `inputs` (required)

The components that render each field type. Registration is by exact type
string; a type nothing registers renders nothing at all. The helpers cover the
types this library ships:

| Helper              | Registers                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `defineInput`       | `input`, `input/date`, `input/email`, `input/number`, `input/password`, `input/tel`, `input/text`, `input/time` |
| `defineSelect`      | `select`, `select/active`, `select/day`, `select/month`, `select/timezone`, `select/year`                       |
| `defineChips`       | `chips`, `chips/day`, `chips/month`                                                                             |
| `defineRadio`       | `radio`                                                                                                         |
| `defineCheckbox`    | `checkbox`                                                                                                      |
| `defineTextArea`    | `textarea`                                                                                                      |
| `defineCustomInput` | whatever names you give it — see [fields/custom-inputs.md](fields/custom-inputs.md)                             |

### `validation`

When to validate and whether to summarise errors. All four default to `true`.

```ts
validation: { blur: true, change: true, showError: true, submit: true }
```

This object merges into the defaults, so pass only what you want to change.
`{ change: false }` stops the form validating as the user types and leaves the
other three alone.

### `fetcher.remotePatterns`

Which hosts a field's remote `source` may call — the source itself is documented in [fields/data-source.md](fields/data-source.md). The rules:

| Value   | Effect                               |
| ------- | ------------------------------------ |
| omitted | **every host is allowed**            |
| `[]`    | every external URL is blocked        |
| a list  | an external URL must match one entry |

A pattern may constrain `protocol`, `hostname` and `port`; every part is
optional and an omitted part matches anything. Relative URLs count as internal
and are always allowed.

Set it when the definition comes from somewhere you do not control, such as an
AI agent that writes the form. A source's URL and body can interpolate what the
person typed, `{value}` or any other field, and send it to the host the URL
names; with a list here, only the hosts in it can be named. It covers sources
alone: a link in a description, also interpolated, still goes wherever it
points once clicked, so read what such a definition links to.

```ts
fetcher: {
  remotePatterns: [{ protocol: 'https', hostname: 'api.example.com' }]
}
```

A blocked URL is not an error. The library logs
`URL blocked by remotePatterns: <url>` and the field renders with no options at
all, which on screen looks like an empty select rather than a rejected request.
Check the console when a remote source comes back empty — see
[Warnings](#warnings) for when that line is written.

### `style`, `alert`, `env`

- `style` takes `compact`, `horizontal` and `showOptionalLabel`.
- `alert` is the component that renders the error summary, when `showError`
  is on.
- `env` is a flat record of values available to interpolation, in labels and in
  descriptions. It holds the application's values: the language is the form's
  `lang`, and a development build names an `env.locale` nothing reads.

## Warnings

Some of what can go wrong is nobody's to fix but the author of the form, and
the library says so on the console rather than on screen: a `pattern` that does
not compile, a field name that reaches a prototype and is left out of the
submit, the error an `action` threw, a remote `source` that failed or was
blocked. Every one of those lines is prefixed `[Luna Form]`.

They are written outside production and silent inside it, and which one you are
in is your build's answer to give: the published bundle leaves
`process.env.NODE_ENV` for your bundler to resolve instead of deciding while it
is being packaged. A development build of your application shows them and a
production build does not. Where nothing defines it at all, they are shown.

## Rendering

### `Form` from `react-luna-form`

The client form. It owns its own state, so it is the one to use for anything
interactive.

| Prop            | Purpose                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `sections`      | the field descriptors — the form itself                                                                                 |
| `config`        | the result of `defineConfig`                                                                                            |
| `value`         | the current values                                                                                                      |
| `action`        | server action invoked on submit, receives the form data and the schema — see [forms/submit.md](forms/submit.md)         |
| `onSuccess`     | called with the parsed data after `action` succeeds                                                                     |
| `onValueChange` | called with `{ name, source, value }` on every change; `source` is who made it: `user`, `agent` or `event`              |
| `readOnly`      | renders every field disabled                                                                                            |
| `translations`  | per-language strings for labels, options and messages                                                                   |
| `lang`          | the form's language: its translations, its month and day names, its filters and the dates it shows; English without one |
| `context`       | arbitrary values available to interpolation, and to a `$ref` under `#/context/`                                         |
| `definition`    | the JSON that [`$ref`](structure/definition.md) entries resolve against                                                 |
| `advanced.step` | numbers the [sections](structure/sections.md#advancedstep-numbers-the-sections)                                         |
| `children`      | the form's control area — see [forms/submit.md](forms/submit.md#nothing-submits-without-a-control)                      |

A report with `source: 'event'` also carries the `cause` that set it off: see
[What set off a write](events/change.md#what-set-off-a-write).

What `value` holds is on screen from the first render, and in the HTML when a
server renders the form: each field, the rows of a list with their headers, and
a description with `{value}`. A field the host has nothing for, `undefined` or
`null`, shows its `defaultValue`. One it hands as an empty text is empty.

A form a server renders can be filled in before its code arrives. Once it does,
the form takes what each control was left with as that person's change: it holds
it, reports it with `source: 'user'` and runs the field's change events. What the
browser puts back by itself, when somebody returns to the page, counts too. A
`textarea` rendered with text in it is the exception: React puts that text back.
A form sent by then is sent when its code arrives, and one that
[fails](forms/submit.md#the-form-starts-over-on-a-successful-submit) keeps what
was entered, as any other does.

A control of your own is drawn with its value on the server too, so what it
writes from it has to read the same there and in the browser, whose language and
time zone can be others.

#### A host that hands values back late

A host that passes what `onValueChange` reports back through `value` hands each
field its own value back: an echo. It does not have to do it at once. A host
whose store answers a task later can hand back `a` after the user has typed
`ab`, and the form does not take that `a` as the host's word, or the `b` would
be lost and every later letter typed into the shortened text.

The form remembers, in order, what it reported of each field that the host has
not handed back yet, and reads what the host hands it against that:

- **The latest report**: the host has caught up. Nothing changes.
- **An older one, not handed back yet**: a late echo. It is passed over, along
  with every report before it.
- **Anything else**: the host's own value — one written by code, a reset, or an
  undo to a value the field held before the host last caught up. The field
  takes it, as it always has.

A field somebody emptied is reported as `''`, whatever its control says it with,
and a host may store that as `null` or drop the key: any of the three is the
echo of that report. Handed back late, it takes away nothing typed since. Once
the host has caught up, the field stays empty even when it declares a
`defaultValue`. The next time the form opens only `''` says somebody emptied it.
See [When the default comes back](fields/input.md#when-the-default-comes-back).

So an undo works once the host has handed back the field's latest value. One
sent before that, to a value still waiting to be handed back, reads as a late
echo. What is remembered of a field is every report of it: its own, one a
[`value` action](events/change.md) of another field makes, and the ones of its
list, which says what every field of every row holds each time one is added or
removed.

A [`list`](fields/list.md#when-the-host-puts-rows-back) reads how many rows the
host hands it by the same rule, together with what the fields in them hold: one
row removed and one added leave as many. A number of rows it never reported is
the host's own, and the list shows that many. Not so when the last of them is
there only for a field the host was told of: a list shows blank rows its host has
not got, and one that keeps lists whole makes them as somebody fills them in.

A host that passes no `onValueChange` is told of nothing, so it has nothing to
catch up with: what it hands is its own, unless it is what it had handed before.

Removing a row reports, in this order, each name no row is left for, with no
value; the list; and each name under it that has another row's value now. A host
that keeps each report by its path, as lodash's `set` does, ends with the rows
there are and no blank one.

### `Form` from `react-luna-form/server`

The same descriptors rendered without client state. It accepts the same props
minus the interactive ones: there is no `action`, `onSuccess` or
`onValueChange`. Use it for a form that only needs to be displayed.

### `Fallback`

A `Suspense` boundary whose fallback is the form itself in `readOnly` mode:

```tsx
<Fallback config={config} sections={sections}>
  <SomethingAsync />
</Fallback>
```

The placeholder is the real layout rather than a generic skeleton, so nothing
shifts when the content arrives.

## `withDeclaredFields`

A form treats a name missing from its `value` object as a field the caller did
not mention, and leaves that input showing whatever it was showing. That is
correct while values are only ever being added, and wrong the moment one is
lost: reverting to an earlier state does not empty a key, it removes it, and the
input goes on displaying text that exists nowhere else.

```tsx
import { withDeclaredFields } from 'react-luna-form'

;<Form
  sections={sections}
  config={config}
  value={withDeclaredFields(sections, value)}
/>
```

Naming the field is the difference between saying nothing about it and saying it
holds nothing, and only the second empties the input. Wrapping the value is the
opt-in: pass the result and the object becomes the form's state.

A [`list`](fields/list.md) is completed row by row. Each row the value holds
gets the fields the list declares that the row leaves out, so a host that keeps
the rows as objects can lose a key inside one the same way: an undo, or a field
in the row reported empty.

A field the form brings in through a [`$ref`](structure/definition.md) has no
name until the reference is resolved, so pass the same `definition` the form
gets, and its `context` if a `$ref` reads from there:

```tsx
;<Form
  sections={sections}
  config={config}
  definition={definition}
  value={withDeclaredFields(sections, value, definition)}
/>
```

Absence is resolved with the same lookup the form uses, so a name that is a path
(`basicAuth.username` against a nested object) is handled correctly rather than
shadowed by a flat key.

## `react-luna-form/schema`

`buildFormSchema(sections)` derives the Zod schema from the same descriptors
that render the form, which is what keeps the rendered fields and the validated
shape from drifting apart. `collectIssues(error)` flattens a Zod error into
`{ path, message }` entries.

Use them to validate on the server against the same rules the form applies in
the browser.

`buildToolSchema(sections)` derives, from the same descriptors, the JSON Schema
of a tool an AI agent fills the form with, and `checkDefinition(form, types)`
says what would keep a form an agent wrote from rendering. See
[agents/tools.md](agents/tools.md).
