import { FieldListPreviewItem } from './field-list-preview-item'
import { memo } from 'react'
import {
  getLabel,
  isMultiFieldList,
  translate,
  translateBuiltIn,
} from '@luna-form/core'
import {
  HostPathContext,
  ListPathContext,
} from '../../context/list-path-context'
import { Button } from '../../../component/button'
import { twMerge } from 'tailwind-merge'
import { useFieldList } from '../../hook/use-field-list'
import type { ListProps } from '../../../component/field/field-list'

// A controlled host hands its whole record back on every keystroke, and the list
// is handed it too. The list reads `value` only as it mounts, and its rows
// follow the store, so a new record is no reason to draw it again. A list that
// mounts again, shown by a rule, is handed the record as it is then.
export const FieldList = memo(function FieldList(props: ListProps) {
  const { field, localization, onValueChange, value, children } = props
  const translations = localization?.translations

  const [
    items,
    addItem,
    handleRemove,
    canAdd,
    canRemove,
    max,
    translatePath,
    hostPath,
    initialValue,
  ] = useFieldList(field, value, onValueChange)

  const label = translate(getLabel(field), translations)

  // Authored copy and built-in copy resolve through different helpers: only the
  // latter is a key the library owns and must keep in step with its dictionary.
  const action = field.advanced?.action
    ? translate(field.advanced.action, translations)
    : translateBuiltIn('Add item', translations)

  const hasLimit = max !== Infinity
  const isMultiField = isMultiFieldList(field)

  const {
    label: previewLabel,
    tags: previewTags,
    badge: previewBadge,
  } = field.advanced?.preview ?? {}

  return (
    <ListPathContext.Provider value={translatePath}>
      <HostPathContext.Provider value={hostPath}>
        <div className="flex w-full flex-col gap-4">
          {items.map((key, index) => (
            <FieldListPreviewItem
              canRemove={canRemove}
              field={field}
              index={index}
              isMultiField={isMultiField}
              itemKey={key}
              key={key}
              label={label}
              localization={localization}
              onRemove={handleRemove}
              previewBadge={previewBadge}
              previewLabel={previewLabel}
              previewTags={previewTags}
              value={initialValue}
            >
              {children}
            </FieldListPreviewItem>
          ))}
          {/* A fixed list keeps its rows, so there is nothing to add. */}
          {field.advanced?.fixed !== true && (
            <Button
              aria-disabled={!canAdd}
              aria-label={
                hasLimit ? `${action}, ${items.length} of ${max}` : action
              }
              className={twMerge(
                'flex h-9 w-full items-center gap-2 rounded-md border border-dashed border-zinc-200 px-4 text-sm font-medium text-zinc-500 transition-none hover:border-zinc-300 hover:text-zinc-800 focus-visible:ring-offset-2 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200',
                hasLimit ? 'justify-between' : 'justify-center',
                !canAdd &&
                  'cursor-not-allowed opacity-50 hover:border-zinc-200 hover:text-zinc-500 dark:hover:border-zinc-800 dark:hover:text-zinc-400'
              )}
              disabled={!canAdd}
              onClick={addItem}
            >
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="text-base leading-none">
                  +
                </span>
                {action}
              </span>
              {hasLimit && (
                <span
                  aria-hidden="true"
                  className="text-zinc-400 tabular-nums dark:text-zinc-500"
                >
                  {items.length} / {max}
                </span>
              )}
            </Button>
          )}
        </div>
      </HostPathContext.Provider>
    </ListPathContext.Provider>
  )
}, sameButValue)

function sameButValue(previous: ListProps, next: ListProps) {
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)])
  keys.delete('value')
  return [...keys].every((key) =>
    Object.is(previous[key as keyof ListProps], next[key as keyof ListProps])
  )
}
