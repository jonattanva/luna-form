# Changelog

## 0.1.8

### Fixed

- **A keystroke on a controlled host no longer costs more the bigger the form
  is.** Every field worked its entry in the host's record out again whenever the
  host wrote, which a controlled host does on every keystroke. Each field now
  holds its entry in an atom of its own, and a write of the host sets only the
  ones under a part of the record that changed.
- **A keystroke no longer costs more the bigger the form is, with any host.**
  Every field read its value, its state and its errors through an entry worked
  out again from the whole record whenever any field's value was written. Each
  name now has one entry per form, shared by its readers, and a write sets only
  the entries whose value changed.
- **A keystroke no longer costs more the more rows a list with a conditional
  preview holds.** Every row whose preview shows a part only under a `when`
  picked its keys out of the whole record on every write, in any field. A row
  now reads only the fields its conditions name, and works them out again only
  when one of them changes.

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
