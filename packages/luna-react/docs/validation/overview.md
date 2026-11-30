# Validation

Luna Form derives a [Zod](https://zod.dev) schema directly from the form JSON, so the **form definition is the single source of truth for validation**. Each field carries a `validation` object that maps a constraint to its error message; the builder turns those declarations into a runnable schema.

The same schema powers two paths:

- **In the browser**, the rendered `<Form>` validates on blur/submit.
- **On the server (or any headless caller)**, `react-luna-form/schema` exposes `buildFormSchema(sections)` so you can run the _exact same_ validation without React — see [Headless validation](#headless-validation).

This page documents every key of the `validation` object plus the shared operator vocabulary. Per-field basics also appear in each field's own page (e.g. [Input](../fields/input.md), [Select](../fields/select.md), [List](../fields/list.md)).

---

## The `validation` object

`validation` lives on a field and maps a constraint name to a message (or a rule declaration):

- **`required`** _(string)_: Message shown when a field marked `required: true` is empty.
- **`email`** _(string)_: Message for an invalid email format (`input/email`).
- **`date`** _(string)_: Message when an `input/date` holds text that is no day. See [Input](../fields/input.md#what-a-date-holds).
- **`length`** _({ min?: string, max?: string })_: Messages when the value breaches `advanced.length`: its length, a number's range, or a date's first and last day. See [Input](../fields/input.md#the-first-and-the-last-day).
- **`option`** _(string)_: Message when a `select`, `radio` or `chips` holds a value its written options do not offer, required or not. See [Select](../fields/select.md#options-written-in-the-definition).
- **`reserved`** _(string)_: Message when an `input/date` holds a day its `advanced.reserved` lists. See [Input](../fields/input.md#days-nobody-can-pick).
- **`range`** _(string)_: Message when an `input/date` range has an end missing, or its last day before its first. See [Input](../fields/input.md#a-range-of-days).
- **`step`** _(string)_: Message when an `input/number` is off its step: a decimal on a whole number, or a value off `advanced.step`. See [Input](../fields/input.md).
- **`custom`** _(CustomValidation | CustomValidation[])_: Cross-field comparison. See [Custom (cross-field)](#custom-cross-field).
- **`requiredWhen`** _(WhenRule | WhenRule[])_: Conditionally required. See [requiredWhen](#requiredwhen).
- **`pattern`** _(PatternRule)_: Regex/format check. See [pattern](#pattern).
- **`rules`** _(AssertRule[])_: General gated assertions. See [rules](#rules).

> Emptiness is normalized for validation: an empty string, a whitespace-only string, `null`/`undefined`, and an empty array all count as "no value". So `pattern` and format rules never fire on an empty field — that is `required`/`requiredWhen`'s job.

### When the definition gives no message

Every key above is optional. A field whose definition gives no message for a rule says why in the library's own words, in the language of the form (`lang`), like its labels and buttons:

| Rule                                           | Message                                                                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `required`, `requiredWhen`                     | `This field is required`                                                                                                 |
| `length` on text                               | `Enter at least {min} characters`, `Enter at most {max} characters`                                                      |
| `length` on a number or a year                 | `Enter {min} or more`, `Enter {max} or less`                                                                             |
| a number field holding no number               | `Enter a number`; `Enter a whole number` when it declares no `step`                                                      |
| `step`                                         | `Invalid number: must be a multiple of {step}`, or `must be {base} plus a multiple of {step}` when `length.min` is not 0 |
| `email`                                        | `Invalid email address`                                                                                                  |
| `option`                                       | `This option is not available`                                                                                           |
| `date`, `range`, `reserved`, a day's bound     | `Invalid date`, `Invalid date range`, `This date is not available`, `Date must be on or after {date}`                    |
| a list's `length`                              | `Add at least {min} items`, `Add at most {max} items`                                                                    |
| `pattern`, `rules`, `custom` without `message` | `Invalid value`                                                                                                          |

A bound of one says it in the singular: `Enter at least 1 character`. The library ships them in English and Spanish; see [built-in translations](../fields/list.md#built-in-translations). A message the definition gives always wins, and a form's `translations` can replace any of these by its English text. A bound's day is written the way the field shows one, with its month named in the form's language.

---

## `requiredWhen`

Makes a field required **only when a condition over sibling data holds**. This is the declarative replacement for wiring "required" to visibility by hand.

A `WhenRule` is:

- **`field`** _(string, required)_: The sibling field whose value is tested.
- **`operator`** _(Operator, optional)_: How to compare. Defaults to `eq`. See [Operators](#operators).
- **`value`** _(string | number | boolean | Array, optional)_: The value to compare against (ignored by the unary operators `exists` / `empty` / `truthy`).
- **`message`** _(string, optional)_: The error message. Falls back to `validation.required` when omitted.

Provide a single rule or an array. **An array is OR** — the field is required if _any_ rule's condition holds.

```json
{
  "name": "token",
  "type": "input/text",
  "validation": {
    "requiredWhen": {
      "field": "authType",
      "operator": "eq",
      "value": "bearer",
      "message": "Provide the access token"
    }
  }
}
```

### Item scope inside lists

When a field with a `requiredWhen`, `rules` or `custom` lives inside a [`list`](../fields/list.md), the `field` each one names resolves **within the same item**, not the form root. This lets each row validate against its own siblings:

```json
{
  "name": "rules",
  "type": "list",
  "fields": [
    { "name": "operator", "type": "select" },
    {
      "name": "value",
      "type": "input/text",
      "validation": {
        "requiredWhen": {
          "field": "operator",
          "operator": "nin",
          "value": ["truthy", "exists"],
          "message": "Enter the value to compare against"
        }
      }
    }
  ]
}
```

Here `value` is required unless this row's `operator` is `truthy` or `exists`. The form's submit and the [headless builder](#headless-validation) read it the same way. A field of the form root is out of a row's reach: a rule in a row that names one reads nothing there.

---

## `pattern`

Validates a string value against a regular expression.

- **`regex`** _(string, required)_: The pattern source (compiled with `new RegExp`).
- **`flags`** _(string, optional)_: Regex flags, e.g. `"i"`.
- **`message`** _(string, optional)_: The error message.
- **`allowInterpolation`** _(boolean, optional)_: When `true`, the check is **skipped** if the value is dynamic and only resolved at run time — either an interpolation template (contains `{...}`) or a reference beginning with `@` (e.g. `@Trigger.url`), the convention applications built on this library use for a value resolved elsewhere. Use this for fields that accept dynamic values, e.g. a URL like `{step.url}` or `@step.url`.

```json
{
  "name": "url",
  "type": "input/text",
  "validation": {
    "pattern": {
      "regex": "^https?://",
      "allowInterpolation": true,
      "message": "The web address must start with http:// or https://"
    }
  }
}
```

`pattern` never fires on an empty value — pair it with `required`/`requiredWhen` when the field is mandatory.

A `regex` or `flags` that does not compile is a mistake in the definition, not in the value. The rule then holds back every value it checks with its `message`, as it does a value that does not match, and the form keeps working. The same goes for a `pattern` among [`rules`](#rules). Since the `message` is written for whoever fills the form in, the expression that failed to compile is named on the console instead — see [Warnings](../setup.md#warnings).

A `regex` that compiles runs as written, on what the user types: in the browser when the form is submitted, and on the server when it validates with `buildFormSchema`. Nothing inspects it first, so it is part of the code the form ships with. Accept one only from someone you would let write that code.

The shape to avoid is a pattern that can split the same text between its repetitions in more than one way, such as `^(a+)+$`, `^(\w+\s?)+$` or `^(a|a)+$`. On a value that almost matches, it backtracks exponentially, and about thirty characters can hold the page, or the server, for seconds. A repetition that opens with a separator the one before cannot close with is not ambiguous and runs in linear time, as in `^[a-z]+(-[a-z]+)*$` or `^\d+(,\d+)*$`.

If definitions reach you from other people, check their patterns with a ReDoS analyzer before you accept them.

---

## `rules`

An escape hatch that keeps complex validation **in JSON**: an array of gated assertions evaluated in order.

Each `AssertRule` is:

- **`assert`** _(string, required)_: What to check — one of `required`, `minItems`, `maxItems`, `min`, `max`, `oneOf`, `pattern`.
- **`value`** _(depends on `assert`)_: The bound the assertion checks against (a number, an array for `oneOf`, or a `PatternRule` for `pattern`).
- **`message`** _(string, required)_: The error shown when the assertion fails.
- **`when`** _(WhenClause, optional)_: Only run the assertion when this condition holds. Omit to always run it.

### Assertions

| `assert`   | Passes when                                         | `value`       |
| ---------- | --------------------------------------------------- | ------------- |
| `required` | The field has a value                               | —             |
| `minItems` | Array length ≥ value                                | number        |
| `maxItems` | Array length ≤ value                                | number        |
| `min`      | Size ≥ value (number value, or string/array length) | number        |
| `max`      | Size ≤ value                                        | number        |
| `oneOf`    | Value is one of the listed values                   | array         |
| `pattern`  | Value matches the pattern                           | `PatternRule` |

### `when` clause

A `when` gate can be a single rule, an array, or an all/any object:

- A single **`WhenRule`** — runs when that condition holds.
- An **array of `WhenRule`** — **AND**: every condition must hold.
- **`{ all?: WhenRule[]; any?: WhenRule[] }`** — `all` requires every rule, `any` requires at least one; both must be satisfied when present.

```json
{
  "name": "port",
  "type": "input/number",
  "validation": {
    "rules": [
      {
        "when": { "field": "kind", "operator": "eq", "value": "custom" },
        "assert": "required",
        "message": "Port is required for custom connections"
      },
      {
        "assert": "oneOf",
        "value": ["eq", "neq", "gt"],
        "message": "Choose a valid operator"
      }
    ]
  }
}
```

---

## `custom` (cross-field)

Compares this field's value against **another field's value** using an operator. Provide one rule or an array (all are checked).

- **`field`** _(string)_: The other field to compare against.
- **`operator`** _(Operator, optional)_: Defaults to `eq`.
- **`message`** _(string)_: The error shown when the comparison fails.

```json
{
  "name": "confirmPassword",
  "type": "input/text",
  "required": true,
  "validation": {
    "custom": {
      "field": "password",
      "operator": "eq",
      "message": "Passwords must match"
    }
  }
}
```

---

## Operators

Operators are shared across `custom`, `requiredWhen`, `rules` gates, and [change-event conditions](../events/change.md). Each compares a `current` value against a `value`:

| Operator     | True when                                      | Notes                       |
| ------------ | ---------------------------------------------- | --------------------------- |
| `eq`         | `current === value`                            | default                     |
| `neq`        | `current !== value`                            |                             |
| `in`         | `value` (array) contains `current`             |                             |
| `nin`        | `value` (array) does **not** contain `current` |                             |
| `gt` / `gte` | `current > value` / `>=`                       | numeric                     |
| `lt` / `lte` | `current < value` / `<=`                       | numeric                     |
| `contains`   | `current` (string/array) contains `value`      |                             |
| `exists`     | `current` has a value                          | **unary** — `value` ignored |
| `empty`      | `current` has no value (inverse of `exists`)   | **unary** — `value` ignored |
| `truthy`     | `current` is truthy                            | **unary** — `value` ignored |

`contains`, `exists`, `empty`, and `truthy` are the newest additions; the rest have always been available.

---

## List length

A [`list`](../fields/list.md) can require a minimum/maximum number of items. The bounds live on `advanced.length`, and the messages on `validation.length`:

```json
{
  "name": "rules",
  "type": "list",
  "advanced": { "length": { "min": 1, "max": 5 } },
  "validation": {
    "length": {
      "min": "Add at least one condition",
      "max": "You can add up to five conditions"
    }
  },
  "fields": [{ "name": "label", "type": "input/text" }]
}
```

A missing list key is treated as an empty list, so `length.min` still fails on an absent value rather than silently passing. List length is enforced by the [headless builder](#headless-validation).

---

## Headless validation

The server-safe entry `react-luna-form/schema` exposes the builder with **no React dependency**, so a backend can validate a stored configuration with the same rules the form uses:

```ts
import { buildFormSchema, collectIssues } from 'react-luna-form/schema'

const schema = buildFormSchema(sections) // sections: the form JSON
const result = schema.safeParse(config)

if (!result.success) {
  const issues = collectIssues(result.error)
  // [{ path: 'rules.0.value', message: 'Enter the value to compare against' }]
}
```

- **`buildFormSchema(sections, options?)`** — walks the form tree (sections → columns → lists → fields) and returns a Zod schema. Lists become arrays of objects, so nested `requiredWhen`/`rules` resolve in **item scope**. A date comes out of it as `yyyy-MM-dd`, as it does from the form's submit. Its options:
  - `definition` and `context` resolve [`$ref` entries](../structure/definition.md), and have to be the same ones the form renders with.
  - `localization` is the form's language and its dictionary, as `resolveLocalization` gives them. The messages come in it, a bound's month included, as the form writes them.
- **`resolveLocalization(lang, translations?)`** — the language and the dictionary the form renders with: `{ lang, translations: resolveDictionary(lang, translations) }`. Pass it to `buildFormSchema` to get the messages the form shows: `buildFormSchema(sections, { localization: resolveLocalization('es', translations) })`.
- **`resolveDictionary(lang, translations?)`** — the dictionary alone: the library's built-in messages for `lang` under the form's own `translations` for it.
- **`collectIssues(error)`** — flattens a `ZodError` into `{ path, message }` entries with **dotted paths** (e.g. `rules.0.value`), including nested list issues.

### What each path validates

| Rule                                                                       | Rendered `<Form>` submit | `buildFormSchema` (headless) |
| -------------------------------------------------------------------------- | ------------------------ | ---------------------------- |
| `required`, `email`, `length`, `step`, `date`, `reserved`, `range` (field) | ✅                       | ✅                           |
| `custom`                                                                   | ✅                       | ✅                           |
| `requiredWhen` (top-level)                                                 | ✅                       | ✅                           |
| `pattern`                                                                  | ✅                       | ✅                           |
| `rules` (top-level)                                                        | ✅                       | ✅                           |
| `requiredWhen`, `rules`, `custom` **inside a list** (item scope)           | ✅                       | ✅                           |
| List `length`                                                              | —                        | ✅                           |

The headless builder is the superset: list length requires the nested tree it produces.

### Nested (dotted) field names

A field whose `name` contains a dot — e.g. `basicAuth.username` — is grouped into a **nested object** by `buildFormSchema`, matching the nested config the runtime persists (the `<Form>` submits flat keys and then un-flattens them). So `{ "name": "basicAuth.username" }` validates against `{ basicAuth: { username } }`, and its issue path is `basicAuth.username`. The nested group is optional as a whole: a config may omit it entirely (e.g. no `basicAuth` when auth is off) and rely on `requiredWhen` for the conditional requirement.

### Hidden fields

`buildFormSchema` treats a `hidden: true` field as **not structurally required**, even if it declares `required: true`. A hidden field is only shown once an event reveals it, so its requirement is conditional by nature — express it with [`requiredWhen`](#requiredwhen) (typically keyed on the same condition that reveals it). This keeps the headless schema from over-requiring fields the rendered form never mounts. `pattern`/format rules on a hidden field still fire when it holds a value.

### When a field fails its own check

`custom`, `requiredWhen`, `pattern` and `rules` run whenever the data is an object, even when another field fails its own check, such as a list given text or a number given `"abc"`. A failed parse lists everything wrong with the data at once, on the rendered `<Form>` submit and in `buildFormSchema` alike, so fixing one error never reveals another that was already there.

- A field that fails its own check reports only that error: its `pattern`, `rules` and `custom` are not added on top of it.
- A condition that names a field which failed reads that field's value as it came. `{ "field": "count", "operator": "exists" }` holds for a `count` of `"abc"`, so the field it gates is still required.
- Data that is not an object reports only that, and no rule runs.

---

## Complete example

```json
{
  "sections": [
    {
      "fields": [
        { "name": "authType", "type": "select" },
        {
          "name": "token",
          "type": "input/text",
          "validation": {
            "requiredWhen": {
              "field": "authType",
              "operator": "eq",
              "value": "bearer",
              "message": "Provide the access token"
            }
          }
        },
        {
          "name": "url",
          "type": "input/text",
          "required": true,
          "validation": {
            "required": "The web address is required",
            "pattern": {
              "regex": "^https?://",
              "allowInterpolation": true,
              "message": "Use a valid http(s) address"
            }
          }
        }
      ]
    }
  ]
}
```
