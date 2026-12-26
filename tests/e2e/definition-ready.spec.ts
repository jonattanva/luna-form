import { expect, test } from '@playwright/test'
import { inject } from './support/inject'
import { expectActedOnCommit, onFirstCommit } from './support/first-commit'

// The editor reads the definition a test injects from `localStorage`, which
// the server cannot see. A Submit the page offers before it has read the
// definition sends a form with no fields, and succeeds: the test then waits
// for a message that was never going to come. No Submit may be clickable
// before the definition it submits.
//
// The page clicks Submit itself, in the first moment one is there to click. See
// `onFirstCommit`.

const REQUIRED = 'Name is required'
const SUCCESS = 'Form submitted successfully'

const DEFINITION = JSON.stringify({
  sections: [
    {
      fields: [
        {
          label: 'Name',
          name: 'name',
          type: 'input/text',
          required: true,
          validation: { required: REQUIRED },
        },
      ],
    },
  ],
})

test.describe('The definition a test injects', { tag: ['@e2e'] }, () => {
  for (const route of ['/', '/reactive']) {
    test(`is read before Submit can be clicked on ${route}`, async ({
      page,
    }) => {
      await inject(page, DEFINITION)
      await onFirstCommit(page, 'button[type="submit"]', (submit) => {
        submit.click()
      })
      await page.goto(route)

      await expectActedOnCommit(page)
      const required = page.getByText(REQUIRED, { exact: true })
      // Whichever comes first, so the empty submit fails here, not on a timeout.
      await expect(required.or(page.getByText(SUCCESS))).toBeVisible()
      await expect(page.getByText(SUCCESS)).toHaveCount(0)
      await expect(required).toBeVisible()
    })
  }
})
