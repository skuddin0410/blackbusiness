import type { CollectionConfig } from 'payload'

import { anyone, isStaff } from '../../access'
import { GROUP, orderField, siteHooks, urlField } from './helpers'

/**
 * Pages that are a list of organisation cards (logo, name, description, button), such as /resources/.
 */
export const DirectoryPages: CollectionConfig = {
  slug: 'directory-pages',
  labels: { singular: 'Directory page', plural: 'Resource pages' },
  admin: {
    group: GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description: 'Pages that list organisations, such as Resources. Each card has a logo, name, text and a link.',
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Web address: /<slug>/, e.g. resources → blackbusinessmagazine.ca/resources/' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v) ? true : 'Lower-case letters, numbers and dashes only'),
    },
    orderField,
    { name: 'intro', type: 'textarea', admin: { description: 'Optional text above the cards.' } },
    {
      name: 'items',
      type: 'array',
      label: 'Cards',
      labels: { singular: 'Card', plural: 'Cards' },
      admin: { initCollapsed: true, components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'text', type: 'textarea', admin: { description: 'Blank lines start a new paragraph.' } },
        urlField('url', 'Where the button links to.'),
        { name: 'buttonLabel', type: 'text', defaultValue: 'Explore' },
      ],
    },
  ],
  hooks: siteHooks('directory-pages', (d) => [`directory:${d.slug}`], (d) => [`/${d.slug}/`]),
}
