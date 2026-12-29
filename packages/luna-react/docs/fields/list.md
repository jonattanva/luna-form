# List Field (`list`)

The `list` field type in Luna Form acts as an iterative array structure, enabling users to add, edit, and remove a repeating set of fields dynamically. It's particularly useful when capturing a collection of identical data objects—like a list of addresses, multiple users, or repeated configurations.

---

## Core Properties

- **`name`** _(string, required)_: The unique identifier. The resulting form state binds to an array containing objects referencing the child elements.
- **`type`** _(string, required)_: Evaluates the type definition exactly to `"list"`.
- **`label`** _(string, optional)_: The human-readable label (typically rendered as a fieldset legend).
- **`description`** _(string | object, optional)_: Help text or extra context shown globally just under the legend. Supports **Markdown** (specifically links).
- **`fields`** _(Array<Field | Column | List>, required)_: The nested structure defining what underlying standard HTML inputs are repeated for each iteration in the array. A `list` among them is a list nested inside this one: each row gets its own, named by its path (`groups.0.checks`). Each control of a row carries that path as its `name` attribute, with every row at its position (`groups.1.checks.0.code`), and is renamed when rows before it are removed or the list is assigned new rows, so a script that finds a control by `name` finds the row the page shows.

---

## Advanced Configuration (`advanced` object)

The `advanced` property customizes structural interaction rules and layout rendering for the collection container.

- **`title`** _(string)_: Names one item of the collection. The header of the second row then reads `Contact 2` and its controls announce `Collapse Contact 2` and `Remove Contact 2`.
  It falls back to the list's `label`, and then to its `name`, so a list called `contacts` with neither captions its rows `contacts 1`. A [`preview.label`](#collapsed-previews-preview-object) replaces the caption where it resolves; this stays the fallback for the rows where it does not.
  A row with a `preview.label` is also named after it, so its controls announce `Collapse Ana (Contact 2)` and `Remove Ana (Contact item 2)`: the name holds the text the row shows, and two rows in different lists that share a title stay apart. The name follows the label as the user edits it. A row whose label comes out empty shows the caption instead, and its name repeats it: `Collapse Contact 2 (Contact 2)`.
  Like `action`, it is copy the form declares, so it is translated through the dictionary — see [Localization](#localization).
- **`action`** _(string)_: A custom label applied strictly to the generic "Add item" button rendering at the end of the collection (e.g. `"Add email address"`).
  A custom label has to be translated by the form; the built-in `Add item` default is already translated by the library — see [Localization](#localization).
- **`length`** _({ min?: number, max?: number })_: Configures restrictions on how many items can be generated. Enforces boundary conditions where minimum instances ensure permanent default items and maximum instances automatically disable insertion toggles. The matching error messages are declared under the list's `validation.length` — see the [Validation reference](../validation/overview.md#list-length).
  Both bounds apply to the rows a list opens with, not only to the ones added by hand: an initial `value` shorter than `min` leaves the remainder standing and empty, and one longer than `max` stops at `max`. A [`value` event](../events/change.md#targeting-a-list) assigning rows is clamped the same way.
  Each bound is a number, or a `$ref` the host resolves to one. A bound that is not, such as a `$ref` the context does not hold, is a rule the form cannot read: the list is held back with `This list cannot be checked`, an empty one included, since a list has no `required` of its own and `length.min` is how it asks for rows. Meanwhile it shows its rows as if that bound were not declared, a `min` of one or no `max` at all, and a development build names the bound in the console, as it does [for a field](input.md#a-bound-that-is-no-number).
- **`collapsed`** _(boolean)_: When enabled, list items default to a visually collapsed representation upon mounting or adding.
  Collapsing only hides a row: its fields keep their values, still validate and are still submitted, and a submit that fails on one of them opens the row so the error can be seen.
- **`fixed`** _(boolean)_: The list keeps the rows it has. It renders no add button and no remove control, and every row stays editable. Reach for it when the rows are created somewhere else and this form only corrects them.
  It says nothing about how many rows are valid: that is still `length`, read the same way by the schema, and the rows a list opens with are still clamped to `min`. A fixed list that opens with no rows needs `"length": { "min": 0 }`, or it opens with an empty one it cannot remove.
- **`agent`** _(boolean | { description?: string, exclude?: boolean })_: If `false`, leaves the list, and every row it holds, out of the tools an AI agent fills the form with, whatever its fields say. `true` is the same as leaving the key out. As an object, `exclude: true` says what `false` does, and `description` is text only the agent reads, after the list's own description; the form never draws it. See [Tools for agents](../agents/tools.md#what-an-agent-cannot-write).
- **`keepValue`** _(boolean)_: If `true`, hiding the list leaves the values behind instead of taking them. A list holds nothing under its own name, so declaring it here is a statement about the rows: it covers every value they hold, and showing the list again gives the rows back as they were -- a list inside another list's row included. The list is put away rather than unmounted, rows and all. See [Keeping a value through a hide](../events/change.md#keeping-a-value-through-a-hide).

### Collapsed Previews (`preview` object)

If list items render into structural wrappers (e.g., when they contain multiple fields and become automatically collapsible), the **`preview`** object handles mapping internal field values outward toward the unexpanded accordion headers directly.

- **`label`** _(string | PreviewItem)_: Targets a primary field to replace the list element's fallback title string.
- **`badge`** _(string | PreviewItem)_: Extracts a selected field mapping dynamically as an isolated badge indicator beside the label.
- **`tags`** _(PreviewItem[])_: Defines an array pointing to additional fields inside the iteration mapping, injected strictly below the label row simulating tag clouds.

**`PreviewItem` Definition:**
Previews can map seamlessly pointing out the desired child `name` simply as strings format, or strictly defined mapping condition rules optionally:

- **`field`** _(string)_: The child layout field name. It can also be a name none of the fields has, for what the host keeps in the row beside them, such as a code or the title of a section edited elsewhere: the header shows what the host holds for it, and follows it when it changes.
- **`label`** _(string)_: Provides contextual prefix naming before mapping the preview value statically.
- **`scope`** _(`"parent"`)_: Reads `field` from the row that holds this list rather than from the row being previewed, one level up. A nested list's rows can then name the outer row they belong to, such as the section a question sits in. In a top-level list there is no row above, and the entry is left out of the preview.
- **`when`** _(string | string[] | Condition)_: Standard complex logical operators dictating runtime evaluation rules. When an **array** is provided, it performs an **OR match** against the field's current value.

---

## Filling a list from another field

A `list` can be the target of a `value` change event. Aim one at the list's own name and give it an array of objects, and the list becomes exactly those rows — one object per row, each key matching a field name inside it.

It assigns rather than adds: the rows you send are the rows that remain, `advanced.length` still bounds the result, and rows that survive are matched by position so they are not remounted. As a form opens, a list the host saved, or one somebody has changed by then, [keeps the rows it has](../events/change.md#when-a-change-event-runs-at-mount).

A row's key can name a nested `list` instead of a field, in which case its value is that list's rows and the whole tree is assigned in one event. The full rules and worked examples are in [Targeting a list](../events/change.md#targeting-a-list) and [Rows that hold rows](../events/change.md#rows-that-hold-rows).

## When a row is added or removed

Either one reports every row of the list, each with what it holds then: a field somebody emptied goes blank, and one a rule hid goes with no value.

The rows below a removed one move up, and so do the names their fields are reported and submitted under: `items.1.key` becomes `items.0.key`. Each row keeps what it holds, its blanks included, and a row added afterwards starts blank, or on its fields' `defaultValue`. The host's `value` still has the removed row under those names until the host answers, and no field takes anything from it, so a host that hands `value` once and never again needs to do nothing.

## When the host puts rows back

A host that passes the form's `value` can change how many rows a list holds: an undo that takes back a row added, or puts back one removed. The list takes the host's rows and does not report them back through `onValueChange`, since the host already holds them. Rows it had before, as an undo hands back, are those rows again: each keeps its caret, its errors and what somebody emptied in it. Any others take the place of the ones at their position, as in a `value` event. What each row holds its fields follow on their own, so a list only redraws when the number of rows changes. A field somebody emptied stays empty in a row that was there before, and starts from its `defaultValue` in one that comes back with nothing for it.

A host that keeps each report under its own name, as `{ ...values, [name]: value }` does, has a row's field in two places: in the list, and under `items.0.key`. Writing the list alone is enough to change how many rows there are, and each field shows what its row holds. With as many rows as before, a field that has been reported follows its own name, so write that too.

The number of rows is read against the echo rule fields use, in [A host that hands values back late](../setup.md#a-host-that-hands-values-back-late): a count the list reported and the host has not handed back yet is the host catching up, and does not take away a row just added.

---

## Interaction Targeting in Events

When interacting internally inside specific items belonging directly to iterators (`list`), Target Actions (like configuring cross dependencies over Change events) inherit relative pathing resolution logically overriding direct top-level values leveraging `"list_name/field_name"` resolution strings.

For example, if you want a field inside the list to update another field **in the same iteration/row**, you must prefix the target field's name with the list's name:

```json
{
  "name": "users",
  "type": "list",
  "fields": [
    {
      "name": "role",
      "type": "select",
      "source": [
        { "value": "admin", "label": "Admin" },
        { "value": "user", "label": "User" }
      ],
      "event": {
        "change": [
          {
            "action": "value",
            "value": {
              "users/access_level": "full_access"
            },
            "when": "admin"
          }
        ]
      }
    },
    {
      "name": "access_level",
      "type": "input/text"
    }
  ]
}
```

See [Change Events](../events/change.md#target-resolution-in-lists) structure definitions closely outlining array value mapping techniques cleanly.

---

## Localization

Every piece of copy a list renders goes through the `translations` dictionary, keyed by its English source text. The keys split into two groups by who owns the text.

**Declared by the form**, so only the form can translate them:

- `label` and `description`, rendered as the fieldset legend and its help text.
- `advanced.action`, the custom add-button label.
- `advanced.title`, which supplies the caption of each item (`Contact 1`, `Contact 2`, …) and feeds the accessible names of its controls.

**Owned by the library**, so `lang` alone is enough — see [built-in translations](#built-in-translations):

- `Add item`, the add-button label when no `action` is declared.
- `Expand {label} {index}`, `Collapse {label} {index}` and `Remove {label} item {index}`, the accessible names of the item controls.
- `Expand {name} ({label} {index})`, `Collapse {name} ({label} {index})` and `Remove {name} ({label} item {index})`, the same names for a row that has a [`preview.label`](#collapsed-previews-preview-object); `{name}` is the text that label shows.

```json
{
  "lang": "es",
  "translations": {
    "es": {
      "contact_label": "Contacto"
    }
  },
  "sections": [
    {
      "fields": [
        {
          "label": "contact_label",
          "name": "contacts",
          "type": "list",
          "fields": [
            { "name": "name", "label": "Nombre", "type": "input/text" },
            { "name": "email", "label": "Correo", "type": "input/email" }
          ]
        }
      ]
    }
  ]
}
```

The list renders as `Contacto`, its add button as `Añadir elemento`, and its controls announce `Contraer Contacto 1` and `Eliminar Contacto 1` — the form only had to name its own label.

### Built-in translations

The library ships translations for the copy it renders on its own behalf, because a form cannot name those strings in its schema. Today that covers **Spanish**; any other `lang` falls back to the English source text.

Beyond the list keys above, the built-in set also covers the `(Optional)` label suffix, the `Yes`/`No` options of [`select/active`](specialized-selectors.md#5-activebinary-selector-selectactive), the summary the form shows above itself when a submit fails: `There were validation errors submitting the form.`, `Please correct the errors and try again.`, and `An unexpected error occurred submitting the form.` (plus `Unknown error` for a thrown action carrying no message), and the message a field shows for a rule its definition gives no message for, such as `This field is required`: see [When the definition gives no message](../validation/overview.md#when-the-definition-gives-no-message).

The built-ins are layered _under_ the form's own block, so declaring a key still overrides them:

```json
{
  "lang": "es",
  "translations": { "es": { "Add item": "Agregar contacto" } }
}
```

Regional tags fall back to their base language: `es-MX` and `es-419` get the Spanish defaults and the form's own `es` block, and a block for the exact tag, where the form has one, wins key by key. One `lang` carries the region the form's money and dates are written for without repeating its translations. A tag that is no tag, such as `es_MX`, is English everywhere, its dictionary included.

### Accessible name templates

The accessible names are single keys carrying `{label}` and `{index}` placeholders rather than separate words, so a translation can reorder the parts — or drop one. The Spanish default for `Remove {label} item {index}` is `Eliminar {label} {index}`, without the English `item` filler:

```json
{
  "translations": {
    "fr": { "Remove {label} item {index}": "Supprimer {label} {index}" }
  }
}
```

Left untranslated, the template fills in to the same English text it replaced.

`{name}` may sit anywhere in a translation, the same as the other placeholders. A translation of a `{name}` key that leaves `{name}` out is not used: the row is named with the matching key without it, `Expand {label} {index}` and so on, translated as that key is.

---

## Complete Example Reference

```json
{
  "label": "Working Experiences",
  "name": "experiences",
  "type": "list",
  "description": "Please detail your previous relevant jobs.",
  "advanced": {
    "action": "Add Experience Record",
    "collapsed": true,
    "length": {
      "min": 1,
      "max": 3
    },
    "preview": {
      "label": "company",
      "badge": "status",
      "tags": [
        "title",
        {
          "field": "internal_review",
          "label": "Checked",
          "when": {
            "operator": "eq",
            "value": true
          }
        }
      ]
    }
  },
  "fields": [
    {
      "name": "company",
      "label": "Company Name",
      "type": "input/text",
      "required": true
    },
    {
      "name": "title",
      "label": "Job Title",
      "type": "input/text"
    },
    {
      "name": "status",
      "type": "select",
      "source": [
        { "value": "active", "label": "Currently Employed" },
        { "value": "past", "label": "Past Job" }
      ]
    },
    {
      "name": "internal_review",
      "type": "checkbox",
      "hidden": true
    }
  ]
}
```
