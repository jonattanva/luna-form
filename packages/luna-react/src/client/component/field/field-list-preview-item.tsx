import {
  dateFormatOf,
  evaluateCondition,
  flattenListFields,
  isString,
  translate,
  type Localization,
} from '@luna-form/core'
import { FieldListItem } from '../../../component/field/field-list-item'
import { FieldPreview } from './field-preview'
import { FieldPreviewValue } from './field-preview-value'
import { useLiveItemValue } from '../../hook/use-live-item-value'
import { memo, useMemo } from 'react'
import type { DateFormat, List, PreviewItem } from '@luna-form/core'
import type { ReactNode } from 'react'

/**
 * One row of a list, which renders when something it can see has changed and
 * not because the host handed its value back.
 *
 * The default comparison, as for `Field`, and for the same reason: every prop
 * reaching it is steady across a keystroke. The row is handed the callback that
 * renders its fields rather than the fields already rendered -- elements made
 * by the list on each of its renders would be new every time, and the memo
 * would never hold. What a field of the row holds reaches the row's preview
 * through the preview's own subscriptions, by name, so the row typed in follows
 * it without rendering and its siblings do not render at all.
 */
export const FieldListPreviewItem = memo(function FieldListPreviewItem({
  canRemove,
  children,
  field,
  index,
  isMultiField,
  itemKey,
  label,
  localization,
  onRemove,
  previewBadge,
  previewLabel,
  previewTags,
}: {
  canRemove: boolean
  children: (index: number) => ReactNode
  field: List
  index: number
  isMultiField: boolean
  itemKey: number
  label: string
  localization?: Localization
  onRemove: (index: number) => void
  previewBadge?: PreviewItem
  previewLabel?: PreviewItem
  previewTags?: PreviewItem[]
}) {
  const { lang, translations } = localization ?? {}
  const name = `${field.name}.${itemKey}`
  const fallbackLabel = `${label} ${index + 1}`

  // The label names one leaf of the row; when that leaf is a date, the label
  // shows it the way the field does. See `dateFormatOf`.
  const labelDateFormat = useMemo(() => {
    const leaf = isString(previewLabel) ? previewLabel : previewLabel?.field
    return leaf
      ? dateFormatOf(flattenListFields(field.fields)[leaf])
      : undefined
  }, [field.fields, previewLabel])

  return (
    <FieldListItem
      canRemove={canRemove}
      collapsed={field.advanced?.collapsed}
      index={index}
      isMultiField={isMultiField}
      label={label}
      onRemove={onRemove}
      previewLabel={renderPreviewLabel({
        dateFormat: labelDateFormat,
        fallbackLabel,
        lang,
        name,
        previewLabel,
        translations,
      })}
      previewBadge={
        previewBadge ? (
          <FieldPreview
            className="bg-primary text-primary-foreground rounded-md px-1.5 py-0.5 leading-none font-bold uppercase"
            fields={field.fields}
            localization={localization}
            name={name}
            previews={previewBadge}
          />
        ) : undefined
      }
      previewTags={
        previewTags ? (
          <FieldPreview
            fields={field.fields}
            localization={localization}
            name={name}
            previews={previewTags}
          />
        ) : undefined
      }
      translations={translations}
    >
      {children(itemKey)}
    </FieldListItem>
  )
})

type PreviewLabelProps = Readonly<{
  dateFormat?: DateFormat
  fallbackLabel: string
  lang?: string
  item: Exclude<PreviewItem, string>
  name: string
  translations?: Record<string, string>
}>

function renderPreviewLabel({
  dateFormat,
  fallbackLabel,
  lang,
  name,
  previewLabel,
  translations,
}: {
  dateFormat?: DateFormat
  fallbackLabel: string
  lang?: string
  name: string
  previewLabel?: PreviewItem
  translations?: Record<string, string>
}): ReactNode {
  if (previewLabel === undefined) {
    return undefined
  }

  const item = isString(previewLabel) ? { field: previewLabel } : previewLabel

  // A condition is the only part of a label that has to follow what the user
  // types, and it reads the row from a component of its own. A row whose label
  // asks nothing -- or that has no label at all, which is most of them -- then
  // never subscribes to the form's values.
  if (item.when !== undefined) {
    return (
      <ConditionalPreviewLabel
        dateFormat={dateFormat}
        fallbackLabel={fallbackLabel}
        item={item}
        lang={lang}
        name={name}
        translations={translations}
      />
    )
  }

  return previewLabelContent({
    dateFormat,
    fallbackLabel,
    item,
    lang,
    name,
    translations,
  })
}

function ConditionalPreviewLabel(props: PreviewLabelProps) {
  const conditions = useMemo(() => [props.item.when], [props.item.when])
  const liveItemValue = useLiveItemValue(props.name, conditions)

  const content = evaluateCondition(liveItemValue, props.item.when)
    ? previewLabelContent(props)
    : undefined

  // `FieldListItem` shows "label index" for a row that hands it no label, and
  // a row that hands it this component has handed it one: what a condition
  // that does not hold falls back to is this component's to render.
  return content ?? props.fallbackLabel
}

function previewLabelContent({
  dateFormat,
  fallbackLabel,
  item,
  lang,
  name,
  translations,
}: PreviewLabelProps): ReactNode {
  if (item.label !== undefined) {
    return translate(item.label, translations)
  }

  if (item.field === undefined) {
    return undefined
  }

  return (
    <FieldPreviewValue
      dateFormat={dateFormat}
      lang={lang}
      name={`${name}.${item.field}`}
    >
      {(value) => value || fallbackLabel}
    </FieldPreviewValue>
  )
}
