import type { GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, textList, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

/** /advertise-with-us/ */
export const AdvertisePage: GlobalConfig = {
  slug: 'advertise-page',
  label: 'Advertise page',
  admin: { group: GROUP.homepage, description: 'blackbusinessmagazine.ca/advertise-with-us/' },
  access: { read: anyone, update: isStaff },
  fields: [
    { name: 'description', type: 'textarea', label: 'Short summary (for Google)' },
    { name: 'kicker', type: 'text' },
    { name: 'title', type: 'text' },
    { name: 'intro', type: 'textarea' },
    { name: 'whyTitle', type: 'text' },
    { name: 'why', type: 'array', label: 'Why brands work with us', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }] },
    {
      name: 'audience',
      type: 'array',
      label: 'Audience numbers',
      admin: { description: 'Hidden on the website until you add real figures, e.g. "25,000" + "monthly readers".' },
      fields: [{ name: 'value', type: 'text', required: true }, { name: 'label', type: 'text', required: true }],
    },
    { name: 'waysTitle', type: 'text' },
    { name: 'ways', type: 'array', label: 'Ways to advertise', fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }, { name: 'best', type: 'text', label: 'Best for' }] },
    { name: 'stepsTitle', type: 'text' },
    textList('steps', 'How it works', undefined, true),
    { name: 'rates', type: 'textarea', admin: { description: 'Optional line about rates. Empty: not shown.' } },
    { name: 'ctaTitle', type: 'text', label: 'Contact band: title' },
    { name: 'ctaEmails', type: 'textarea', label: 'Contact band: emails', admin: { description: 'One per line.' } },
    { name: 'ctaPhone', type: 'text', label: 'Contact band: phone' },
    urlField('mediaKitUrl', 'Link to the media kit PDF. Empty: the button opens the request form.'),
  ],
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, { collection: 'advertise-page', event: 'change', paths: ['/advertise-with-us/'], tags: ['advertise-page', 'site'] })
        return doc
      },
    ],
  },
}
