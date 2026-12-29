import { cookies } from 'next/headers'
import { ReactiveForm } from '@/app/reactive/reactive-form-preview'

// The form of `/reactive`, drawn by the server and on screen before its code
// arrives, as on any site that renders on the server. The other pages read
// their definition from `localStorage`, which a server cannot see, so this one
// takes it from a cookie.
export default async function HydratedPage() {
  const code = (await cookies()).get('luna-editor-code')?.value ?? ''
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto">
      <ReactiveForm code={code} read />
    </div>
  )
}
