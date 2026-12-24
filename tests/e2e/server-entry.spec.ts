import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

// The README offers `react-luna-form/server` as an entry "usable under the
// `react-server` condition", and both examples import it from a Server
// Component. It stopped loading there when the shared tree started rendering
// pieces that read state: React's `react-server` build exports `use`,
// `useMemo` and `useCallback` and nothing else, so an import of `createContext`
// or `useState` -- jotai reaches for the first as it loads -- fails while the
// module is linked, before a single component renders.
//
// Node is the whole test: the condition is a resolver flag, and the entry
// either links under it or it does not. The e2e job builds `dist` before it
// runs, which is what this imports.
test.describe('Server entry', { tag: ['@e2e'] }, () => {
  test('should load under the react-server condition', () => {
    const run = () =>
      execFileSync(
        process.execPath,
        [
          '--conditions=react-server',
          '--input-type=module',
          '-e',
          "await import('react-luna-form/server')",
        ],
        { cwd: 'apps/react-luna-editor', stdio: 'pipe' }
      )

    expect(run).not.toThrow()
  })

  // And that it renders: `/server` in the editor is a Server Component with
  // nothing above it saying "use client", so Next resolves the entry under the
  // condition and renders the form before any JavaScript runs. Read from the
  // response body rather than from the page, because that is the half a browser
  // cannot tell apart from hydration.
  test('should render the fields from a Server Component', async ({
    page,
    request,
  }) => {
    const html = await (await request.get('/server')).text()

    expect(html).toContain('name="name"')
    expect(html).toContain('name="email"')
    expect(html).toContain('Server rendered')
    // The date's own format, not the `data.format` its `advanced` also names.
    expect(html).toContain('data-format="dd/MM/yyyy"')
    expect(html).not.toContain('data-format="yyyy"')

    await page.goto('/server')

    await expect(page.locator('input[name="name"]')).toBeVisible()
    await expect(page.locator('input[name="email"]')).toBeVisible()
  })

  // What the server renders for `now` comes from the context it is handed, not
  // from its clock or its zone: the description it sends and the zones it hands
  // the combobox are the ones a browser anywhere would get.
  test('should render from the instant and zone the host passes', async ({
    page,
    request,
  }) => {
    const html = await (await request.get('/server')).text()

    expect(html).toContain('Renews in 7 days')

    await page.goto('/server')
    await page.getByRole('combobox', { name: /Time zone/ }).click()

    await expect(page.getByRole('option').first()).toHaveText(
      'Bogota - Colombia (UTC-05:00)'
    )
  })

  // A field's description reads `{value}` on the server too: what the field is
  // rendered holding, which comes from the host. It used to stay as written,
  // whatever the host passed.
  test("should put the value the host passes in a field's description", async ({
    request,
  }) => {
    const html = await (await request.get('/server')).text()

    expect(html).toContain('Issued as LF-0042.')
    expect(html).not.toContain('{value}')
  })

  // The server tree has no field state, so a field's own `disabled` is the
  // only thing that can lock it there. Read from the body for the same reason
  // as above: the markup is what the server decided.
  test('should render a field that declares disabled as disabled', async ({
    request,
  }) => {
    const html = await (await request.get('/server')).text()
    const input = (name: string) =>
      html.match(new RegExp(`<input[^>]*\\sname="${name}"[^>]*>`))?.[0]

    expect(input('code')).toMatch(/\sdisabled=""/)
    expect(input('name')).toMatch(/^<input(?![^>]*\sdisabled="")/)
  })

  // The server draws the form as it opens: a field the host passes empty is
  // empty, and one it passes no value for is on its default.
  test('should render the default of a field only without a value from the host', async ({
    request,
  }) => {
    const html = await (await request.get('/server')).text()
    const valueOf = (name: string) =>
      html
        .match(new RegExp(`<input[^>]*\\sname="${name}"[^>]*>`))?.[0]
        .match(/\svalue="([^"]*)"/)?.[1]

    expect(valueOf('alias')).toBe('guest')
    expect(valueOf('nickname')).toBe('')
  })

  // A disabled select fetches nothing, so the object the host passes stands
  // in as its only option: the server picks this field's entry out of the
  // record it holds, and the saved choice still reads.
  test('should show the object value of a disabled select with a remote source', async ({
    page,
  }) => {
    let requests = 0
    await page.route('**/api/countries', (route) => {
      requests += 1
      return route.fulfill({
        body: JSON.stringify([{ label: 'Peru', value: 'pe' }]),
        contentType: 'application/json',
      })
    })

    await page.goto('/server')

    const select = page.getByRole('combobox', { name: /Country/ })
    await expect(select).toBeDisabled()
    await expect(select).toContainText('Colombia')
    expect(requests).toBe(0)
  })

  // The client's `Form` is rendered on the server too, by any page that holds it,
  // and what the host passes has to be in that HTML: the effects that put it in
  // the form's store never run there. Rendered here by React alone, since the
  // editor only knows its definition in the browser.
  test('should put the value the host passes in the HTML of the client form', () => {
    const script = `
      import { createElement } from 'react'
      import { renderToString } from 'react-dom/server'
      import { Form } from 'react-luna-form'
      import { defineConfig, defineInput } from 'react-luna-form/config'

      const Input = ({ defaultValue, name, value }) =>
        createElement('input', { name, readOnly: true, value: value ?? defaultValue ?? '' })
      const text = (name, rest) => ({ label: name, name, type: 'input/text', ...rest })
      const sections = [
        {
          fields: [
            text('given', { defaultValue: 'guest', description: 'Hello {value}' }),
            text('default', { defaultValue: 'guest', description: 'Bye {value}' }),
            text('emptied', { defaultValue: 'guest' }),
            text('since', { description: 'Since {value | date:long}' }),
            {
              advanced: { format: 'dd/MM/yyyy' },
              description: 'On {value}',
              label: 'Day',
              name: 'day',
              type: 'input/date',
            },
            {
              advanced: { preview: { label: 'kind' } },
              fields: [text('kind'), text('note')],
              label: 'Pets',
              name: 'pets',
              type: 'list',
            },
          ],
        },
      ]
      const value = {
        day: '05/10/2026',
        emptied: '',
        given: 'Ana',
        pets: [{ kind: 'dog', note: 'Sleeps' }],
        since: '2026-10-06T02:30:00Z',
      }
      const config = defineConfig({ inputs: [defineInput(Input)] })
      console.log(renderToString(createElement(Form, { config, sections, value })))
    `
    const html = execFileSync(
      process.execPath,
      ['--input-type=module', '-e', script],
      { cwd: 'apps/react-luna-editor', encoding: 'utf8' }
    )
    const values = [...html.matchAll(/<input[^>]*>/g)].map(([input]) => [
      input.match(/ name="([^"]*)"/)?.[1],
      input.match(/ value="([^"]*)"/)?.[1],
    ])

    expect(values).toEqual([
      ['given', 'Ana'],
      ['default', 'guest'],
      ['emptied', ''],
      ['since', '2026-10-06T02:30:00Z'],
      ['day', '2026-10-05'],
      ['pets.0.kind', 'dog'],
      ['pets.0.note', 'Sleeps'],
    ])
    expect(html).toContain('Hello Ana')
    expect(html).toContain('Bye guest')
    expect(html).toContain('On 2026-10-05')
    expect(html).toContain('>dog<')
    // Still the 5th in Bogota. Written here, React would find another day in the
    // browser and throw the whole form away.
    expect(html).toContain('>Since <')
  })
})
