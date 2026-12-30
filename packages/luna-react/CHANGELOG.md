# Changelog

## 0.1.10

### Fixed

- **A form shows what the host passes from its first render.** Every field was
  drawn blank, or with its `defaultValue`, and took the host's `value` a moment
  later: a flash on screen, a gap in which what a person typed was overwritten,
  and blank fields in the HTML a server sends. A radio or a checkbox clicked
  itself as it took the value, which could keep a menu that was closing open. A
  description has its `{value}` from the start too, unless it writes a date,
  which waits for the browser and its time zone. See
  [docs/setup.md](docs/setup.md#rendering).
- **A form a server renders keeps what is done in it before its code arrives.**
  The text stayed on screen, but the form never learned of it: the field was
  blank again as soon as it showed an error, and a form sent that early came
  back empty when it failed. The same happened to what the browser puts back
  when somebody returns to the page. The form now takes what each control was
  left with as that person's change, and a failed submit clears nothing there
  either. See [docs/setup.md](docs/setup.md#rendering).
- **A key pressed as a field appears is not lost.** For a moment a field was on
  screen without hearing its own value, and of several keys pressed in it only
  the last one stayed: in a form that had just opened, and in a field or a row a
  rule shows. It took keys faster than a person's, as those of an automated test
  are.
- **The header of a row shows what the row holds now.** It went on showing the
  text the form opened with after a rule had hidden the field or the host had
  taken the value away, and in a list with a `max`, a row added could show the
  text of one the list had no room for. What the host keeps in a row beside its
  fields is followed too, where it stayed as the form opened. See
  [docs/fields/list.md](docs/fields/list.md#collapsed-previews-preview-object).
- **A list a rule hides goes from the host whole.** Only the values in its rows
  were reported gone, so the host was left with as many blank rows, which came
  back with the list and went out each time a row was added around it. After one
  had been removed they were reported under the names of other rows, and what
  they held came back too. One in a row came back with the rows the form had
  opened with. The list itself is now reported as `undefined`, after its values,
  and shown again it opens anew. See
  [docs/events/change.md](docs/events/change.md#what-clearing-a-hidden-target-means).
- **Opening a form reports nothing of what its rules hide.** In the row of a
  list, a field hidden on opening was reported gone, as if somebody had cleared
  it. See
  [docs/events/change.md](docs/events/change.md#what-clearing-a-hidden-target-means).
- **A field one rule hides and another shows as the form opens keeps its value.**
  Depending on which of the two came first in the form, it was left blank and the
  host was told the value was gone.
- **A control under a type of your own is cleared the first time.** The first
  empty change after the form opened, or after the host wrote a value, was taken
  for the control's own answer to that value, and the value stayed. See
  [docs/fields/custom-inputs.md](docs/fields/custom-inputs.md#clearing-a-value-on-a-select-family-type).
- **What a control repeats as it takes a value in is nobody's change.** One of
  your own that reports from an effect what it is handed told the host that a
  person had changed the field, when the value was its `defaultValue` or one that
  a rule or an agent had written. See
  [docs/fields/custom-inputs.md](docs/fields/custom-inputs.md#clearing-a-value-on-a-select-family-type).
- **A field with a `defaultValue` stays empty when a person empties it.** The
  default came back as soon as the text was deleted: the form showed it again,
  never found a `required` field blank, and sent a value the person had taken
  out. A default is now where a field starts and nothing more. An emptied field
  stays empty whether the host hands that back as `''`, as `null` or as no value,
  whichever of them it held before, and so does one a `value` rule writes an
  empty text into. The default comes back when the host takes the field's value
  away, as on a reset, and when the form starts over. A Yes/No left empty still
  takes its default. See
  [docs/fields/input.md](docs/fields/input.md#when-the-default-comes-back).
- **A picker that says with `null` that nothing is picked stays empty too.** One
  on its `defaultValue` went back to it once cleared, showed it again and sent
  it, and a `required` one was never found blank. One holding a value of the
  host's was not heard the first time, and sent that value. The host is now told
  `''`, as it is of any other emptied field, and not `null`, which showed the
  default again the next time the form opened. See
  [docs/fields/custom-inputs.md](docs/fields/custom-inputs.md#clearing-a-value-on-a-select-family-type).
- **A field keeps what it holds when the host has nothing new to say.** One with
  `keepValue`, shown again after a hide, went back to its `defaultValue`, or to a
  `value` the host never changed, over what had been typed. `chips` with a
  `defaultValue` lost what had been picked when the definition was built again
  with the same default. See
  [docs/events/change.md](docs/events/change.md#keeping-a-value-through-a-hide).
- **A host may store an emptied field as `null` or drop its key.** Handed back,
  that was taken as a change of the host's own: what the person had typed since
  was lost, to a blank or to the `defaultValue`, and what a `state` rule had
  shown for the empty field went away again. It is now read as the echo of the
  blank the field reported. See
  [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).
- **Removing a row leaves the rows below it as they were.** A row that moves up
  answers to the name of the one that was there, and it took what the host still
  held under it. In a form handed its `value` once, the row removed stayed and
  the last one went, on screen and in what the form sent. With a host that drops
  blank keys, the fields the next row had blank kept the removed row's values.
  See [docs/fields/list.md](docs/fields/list.md#when-a-row-is-added-or-removed).
- **A row the host puts back leaves the others as they were.** One an undo put
  back above the rest gave each row the place of the next, so a field somebody
  had emptied went back to its `defaultValue` and the error of a row was shown on
  another. Rows a list had before are those rows again when the host hands them
  back. See [docs/fields/list.md](docs/fields/list.md#when-the-host-puts-rows-back).
- **Rows a host puts back by writing only the list are shown as written.** A
  host that keeps each report under its own name,
  `{ ...values, [change.name]: change.value }`, still has there what the fields
  held before, and the last row came back blank. See
  [docs/fields/list.md](docs/fields/list.md#when-the-host-puts-rows-back).
- **A row added after removing another starts blank.** In a form handed its
  `value` once, it came back with the values of the row that had been removed,
  and so did a row a `value` rule assigned after assigning fewer. See
  [docs/fields/list.md](docs/fields/list.md#when-a-row-is-added-or-removed).
- **A host that answers late no longer mixes up the rows of a list.** What had
  been typed in a row just added was lost when the host handed back the blank row
  the list had reported. After removing a row and adding another, the new one
  could take what had been typed in the one removed. What a list reports of its
  rows is now remembered for every field in them, and the rows the host hands
  back are told apart by what they hold, not only by how many there are. A row
  the host only makes to hold what was typed in a blank one does not take away
  those added since, nor what was typed next to it. See
  [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).
- **What a rule writes does not go back while the host catches up.** With a host
  that answers late, a field a `value` rule wrote showed again each value the
  host handed back in turn, and letters typed over it meanwhile were lost. What
  a rule writes in a field is now remembered as what the field reports itself
  is. See [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).
- **A host that passes no `onValueChange` can change the rows of a list.** After
  a rule, an agent or a person had changed them, as many rows as the form had
  opened with were taken for a late answer: an empty list did not empty it, and
  a single row came in over the first one and left the rest. See
  [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).
- **A field a rule hid comes back without what it held, whatever the host is
  doing.** Shown again before the host had answered, or in a form whose host
  hands nothing back, it had the value the rule had taken, and sent it. A list
  inside a row had the values the row came with, though the host no longer held
  them. See
  [docs/events/change.md](docs/events/change.md#what-clearing-a-hidden-target-means).
- **A list no longer reports what is gone from its rows.** Adding or removing a
  row reports them all, and a field a rule had hidden, or one emptied in a host
  that stores blanks as `null`, went out with the value the form opened with. The
  host stored it again, and it came back on screen. See
  [docs/fields/list.md](docs/fields/list.md#when-a-row-is-added-or-removed).
- **A list put away reports what the host gave its rows since.** With
  `keepValue`, what the host wrote in a hidden field of a row, such as the `id`
  it gives one it has saved, was reported as the form had opened with it: with
  none.
- **The fields of a row a `value` rule adds run their change events on what the
  row gave them.** In a form that holds its own values they ran them on their
  `defaultValue`, and with no default they ran none, so what the given value
  reveals stayed hidden. See
  [docs/events/change.md](docs/events/change.md#when-a-change-event-runs-at-mount).
- **A field in a list may be named after something every object has.** A row that
  came without a field called `constructor` told the host the function of that
  name instead of nothing.
- **In development, a field holds what a rule wrote in it before it came on
  screen.** Under `StrictMode` React takes a field off and on again as it mounts,
  and one without `keepValue` came back with nothing: a field shown by the rule
  that fills it was blank, and so were the rows a rule or an agent assigned to a
  list of a single field, in a form that holds its own values. Production was not
  affected.

### Changed

- **A field the host holds as an empty text opens empty.** It took its
  `defaultValue`, so what a person had deleted and saved came back each time the
  form was opened. An empty text is now what somebody left there; `undefined`,
  `null` and a missing key still ask for the default. **A host that starts or
  resets a field with `''` no longer gets its default:** leave the key out, or
  hand `undefined` or `null`. The same goes for `''` in a row a `value` rule or
  an agent assigns to a list. A `checkbox`, a `checkbox/switch` and a Yes/No,
  which have no empty state, still take their default. See
  [docs/fields/input.md](docs/fields/input.md#when-the-default-comes-back).
- **A `value` rule leaves what somebody answered as the form opens.** It wrote
  over what the host had saved each time, so a value a person had corrected was
  replaced, and a list lost its rows to the ones the rule gives. It now fills in
  only what has no answer, whether the host hands its data from the start or
  later, and leaves what a person or an agent changed while the options of a
  select were loading. **A value a rule worked out and the host saved is not
  worked out again on opening.** Changing the source writes it anew, as before.
  See
  [docs/events/change.md](docs/events/change.md#when-a-change-event-runs-at-mount).
- **Removing a row reports the names no row is left for before the list.** They
  went after it, so a host that keeps each report by its path, as lodash's `set`
  does, built the row again, blank, and the list showed it. See
  [docs/setup.md](docs/setup.md#a-host-that-hands-values-back-late).

## 0.1.9

### Fixed

- **A target the host never stored is filled again when the form opens, with
  `withDeclaredFields`.** 0.1.8 stopped filling a target the host holds empty,
  and counted a key named as `undefined` as one: that is how
  `withDeclaredFields` names every field the host never stored. A host that
  hands its value through it got no `onlyIfTargetEmpty` copy on opening, so a
  key saved before its copy arrived stayed empty for good. A key held as
  `undefined` now counts as not held, and is filled as before; one held empty,
  as `''`, still stays empty. See
  [docs/events/change.md](docs/events/change.md#1-value-action-valueevent).

## 0.1.8

### Added

- **A write a change event makes says what set it off.** Every report with
  `source: 'event'` now carries a `cause`: the field whose change set the rule
  off, under the name the host knows it by, and whether a person (`user`), an
  agent (`agent`), the form opening (`mount`) or the host (`host`) moved it.
  One rule can set off another -- a `state` that empties a field withdraws that
  field's rules, a field a rule shows runs its own, so do the rows a `value`
  assigns or a person adds -- and the cause is the one at the start of the
  chain. A host can now tell what follows from a person's choice from what the
  form did on opening, which an undo history needs to group them. See
  [docs/events/change.md](docs/events/change.md#what-set-off-a-write).
  `ValueCause` and `ValueOrigin` are exported beside `ValueChange`.

### Changed

- **`ValueChange` is a union on `source`.** `cause` is there for `event` and
  absent for `user` and `agent`. Reading a report compiles as before, and
  narrowing on `source` gives `cause` its type. Two uses no longer compile and
  have to change: a `ValueChange` built with `source: 'event'` -- a mock, a
  test -- needs a `cause`, and a copy that swaps the `source` for a
  `ValueSource` (`{ ...change, source }`) has to take a whole `ValueOrigin`
  instead.

### Fixed

- **A field a `value` rule writes runs its own rules every time.** It used to
  run them only with the first value it ever held: a kind chosen by hand and
  then set by a template kept on screen, and submitted, a field its own rule
  had hidden. The target now runs its `change` events on every value a rule
  writes, as a person's change would, on the next task; a select whose options
  come from a `source` waits for them. Fields of list rows a rule rewrites run
  theirs too. A chain that comes back to a field it went through writes it and
  stops there. See
  [docs/events/change.md](docs/events/change.md#what-the-target-does-with-it).
- **A target the host holds empty is not filled again when the form opens.**
  A `value` rule with `onlyIfTargetEmpty` filled a target on opening whenever
  it was empty, so a key someone had emptied and saved came back each time the
  form was opened. When the form opens, or the host writes a value, a target
  the host's `value` holds empty now counts as filled. A target the host does
  not hold is filled as before, and changing the source fills an empty target
  as always.
- **A typed field that leaves the screen does what its change still owed.** A
  field's `change` events wait 300 ms for the typing to stop, and a form taken
  down before then -- a panel closed, another item opened -- dropped them: the
  host kept the text typed and never heard what its rules would have written.
  They now run as the field goes, when its value is still in the form. A field
  whose value went first, in a row removed or hidden by a rule, runs nothing.
  See [docs/events/change.md](docs/events/change.md#a-field-that-leaves-before-the-typing-stops).
- **Rows a rule adds keep their values on a form that holds its own.** When a
  `value` event handed a list new rows, a field of a row after the
  first that has a `defaultValue` showed and submitted that default instead of
  the value it was given, unless the host handed the rows back through `value`.
  A value the form holds for a field when it appears now outranks its default.
- **A transient control is left out of what the form submits.** It keeps
  nothing of its own, but its control went out empty under its name, in a list
  row too. See
  [docs/events/change.md](docs/events/change.md#transient-controls).
- **A list no longer draws again on every keystroke a controlled host hands
  back.** The host's whole record reached the list, which reads it only as it
  mounts, so each keystroke drew the list again, though none of its rows. A
  list that mounts again, shown by a rule, still starts from the record as it
  is then.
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
