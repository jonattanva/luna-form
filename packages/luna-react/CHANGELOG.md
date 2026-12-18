# Changelog

## 0.1.8

### Fixed

- **Rows a rule adds keep their values on a form that holds its own.** When a
  `value` event handed a list new rows, a field of a row after the
  first that has a `defaultValue` showed and submitted that default instead of
  the value it was given, unless the host handed the rows back through `value`.
  A value the form holds for a field when it appears now outranks its default.
- **A transient control is left out of what the form submits.** It keeps
  nothing of its own, but its control went out empty under its name, in a list
  row too. See
  [docs/events/change.md](docs/events/change.md#transient-controls).

## 0.1.6

### Fixed

- **A field no longer loses letters when a controlled host hands its value back
  late.** A host that passes what `onValueChange` reports back through `value`
  could hand a field the echo of an earlier keystroke after the user had typed
  the next one. The field took that echo as the host's value and was rewritten
  with the older text: letters typed fast were dropped, and a control that keeps
  its own caret, such as an editable `div`, sent it back to the start. Every
  field that takes its value from the host is covered, including the rows of a
  `list` and custom inputs.

  Each field now remembers, in order, the values it reported that the host has
  not handed back yet:

  - the latest one means the host has caught up, and nothing changes;
  - an older one still waiting is a late echo, and is passed over together with
    every report before it;
  - anything else is the host's own value -- a value written by code, a reset,
    or an undo to a value the field held before the host last caught up -- and
    the field takes it, and re-runs its `state` rules, as before.

  An undo sent before the host has handed back the field's latest value, to a
  value still waiting to be handed back, reads as a late echo. See
  [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).
