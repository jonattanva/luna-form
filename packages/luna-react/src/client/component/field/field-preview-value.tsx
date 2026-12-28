import { previewText, type DateFormat } from '@luna-form/core'
import { useResolvedValue } from '../../hook/use-resolved-value'

export function FieldPreviewValue({
  children,
  dateFormat,
  lang,
  name,
}: Readonly<{
  children: (value: string) => React.ReactNode
  dateFormat?: DateFormat
  lang?: string
  name: string
}>) {
  const value = useResolvedValue(name)

  return <>{children(previewText(value, dateFormat, lang))}</>
}
