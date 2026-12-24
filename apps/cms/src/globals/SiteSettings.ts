import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

const notify = (slug: string) => async ({ doc, req }: { doc: unknown; req: never }) => {
  await notifyFrontend(req, { collection: slug, event: 'change', paths: ['/'], tags: [slug, 'site'] })
  return doc
}
const ad = (name: string, label: string, size: string): Field => ({
  name,
  type: 'group',
  label,
  admin: { description: `${size}. Without an image, the "Your ad here" box is shown.` },
  fields: [{ name: 'image', type: 'upload', relationTo: 'media' }, urlField('href', 'Where the ad links to.'), { name: 'alt', type: 'text', label: 'Description of the ad' }],
})

/** Logo, social links, newsletter texts, adverts and the pinned magazine issue. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: GROUP.settings },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'siteName', type: 'text', defaultValue: 'Black Business Magazine' },
            { name: 'tagline', type: 'text', defaultValue: 'Stories, insights and resources for Black entrepreneurs across Canada' },
            { name: 'homeTitle', type: 'text', label: 'Homepage title in Google', defaultValue: 'Black Business Magazine – Stories and resources for Black entrepreneurs in Canada' },
            { name: 'group', type: 'text', defaultValue: 'CanadianSME Media Group' },
            { name: 'email', type: 'email', defaultValue: 'info@blackbusinessmagazine.ca' },
            { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Header and footer logo (on dark). Empty: the built-in logo.' } },
            { name: 'social', type: 'group', fields: [urlField('facebook'), urlField('instagram'), urlField('linkedin'), urlField('x', 'X (Twitter)')] },
          ],
        },
        {
          label: 'Newsletter',
          fields: [
            { name: 'newsletterTitle', type: 'text', defaultValue: 'Get the newsletter' },
            { name: 'newsletterText', type: 'text', defaultValue: 'Stories, funding news and events for Black entrepreneurs.' },
          ],
        },
        { label: 'Adverts', fields: [ad('adSidebar', 'Sidebar ad', '300 × 250, beside articles and on the homepage'), ad('adBanner', 'Homepage banner', '970 × 250')] },
        {
          label: 'Magazine',
          fields: [urlField('issueUrl', 'Leave empty to always use the newest Black Business Magazine issue on read.canadiansme.ca. To pin one, paste its read.canadiansme.ca link.')],
        },
      ],
    },
  ],
  hooks: { afterChange: [notify('site-settings') as never] },
}

const link: Field[] = [{ name: 'label', type: 'text', required: true }, urlField('href', 'Site path like /about-us/ or a full https:// link.', true)]
const row = { components: { RowLabel: '/components/RowLabelName#RowLabelName' } }

/** The main menu and the footer columns. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus',
  admin: { group: GROUP.homepage, description: 'The main menu and the footer columns.' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Main menu',
      maxRows: 8,
      admin: { ...row, description: 'An item with columns opens a panel under the menu. Without columns it is a plain link.' },
      fields: [
        ...link,
        {
          name: 'columns',
          type: 'array',
          label: 'Drop-down columns',
          maxRows: 3,
          fields: [
            { name: 'heading', type: 'text', required: true },
            { name: 'links', type: 'array', maxRows: 6, admin: { ...row, description: 'Each link gets an icon by itself, picked from its name.' }, fields: link },
          ],
        },
        {
          name: 'feature',
          type: 'select',
          label: 'Picture card in the drop-down',
          defaultValue: 'article',
          options: [
            { label: 'An article', value: 'article' },
            { label: 'The latest magazine issue', value: 'issue' },
            { label: 'No card', value: 'none' },
          ],
        },
        {
          name: 'featuredPost',
          type: 'relationship',
          relationTo: 'posts',
          label: 'Article to show',
          admin: { description: 'Leave empty to show the newest article from the categories in this drop-down.', condition: (_, item) => item?.feature === 'article' },
        },
      ],
    },
    {
      name: 'footer',
      type: 'array',
      label: 'Footer columns',
      maxRows: 3,
      admin: { description: 'The last column also shows the social links, RSS feed and email by itself.' },
      fields: [{ name: 'title', type: 'text', required: true }, { name: 'links', type: 'array', admin: row, fields: link }],
    },
  ],
  hooks: { afterChange: [notify('navigation') as never] },
}
