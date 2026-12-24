import type { CollectionConfig } from 'payload'

import { canPublishShows, isStaff, publishedOrAuthenticated } from '../../access'
import { GROUP, siteHooks, urlField } from './helpers'

/** Events, shown on /events/ and in the Events box on the homepage. Past events move to "Past events" by themselves. */
export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Events' },
  admin: {
    group: GROUP.events,
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventDate', 'city', '_status'],
    description: 'Shown on the Events page and the homepage. Past events move to "Past events" by themselves.',
  },
  access: {
    read: publishedOrAuthenticated,
    create: canPublishShows,
    update: canPublishShows,
    delete: isStaff,
    readVersions: ({ req }) => Boolean(req.user),
  },
  defaultSort: '-eventDate',
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Event name' },
    { name: 'eventDate', type: 'date', required: true, index: true, admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'city', type: 'text', required: true, label: 'City or online' },
    urlField('link', 'Registration link.'),
    { name: 'details', type: 'textarea', admin: { description: 'Blank line = new paragraph.' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
  hooks: siteHooks('events', () => [], () => ['/', '/events/']),
  versions: { drafts: true, maxPerDoc: 10 },
}
