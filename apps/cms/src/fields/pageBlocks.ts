import type { Block, Field } from 'payload'

import { urlField } from '../collections/site/helpers'

/**
 * Building blocks for designed pages (About Us, Podcast, Subscription, Contact Us, Our Authors). Each block is one
 * band of the page, in the website's design. Text fields: a blank line starts a new paragraph and
 * **double asterisks** make words bold.
 */
const kicker: Field = { name: 'kicker', type: 'text', admin: { description: 'Small gold label above the title, e.g. "About".' } }
const title: Field = { name: 'title', type: 'text' }
const body: Field = { name: 'body', type: 'textarea', admin: { description: 'Blank line = new paragraph. **Bold** with double asterisks.' } }
const background: Field = {
  name: 'background',
  type: 'select',
  defaultValue: 'white',
  options: [
    { label: 'White', value: 'white' },
    { label: 'Light (cream)', value: 'light' },
  ],
}
const imageSide: Field = {
  name: 'imageSide',
  type: 'select',
  defaultValue: 'right',
  options: [
    { label: 'Image on the right', value: 'right' },
    { label: 'Image on the left', value: 'left' },
  ],
}
const button: Field[] = [{ name: 'buttonLabel', type: 'text' }, urlField('buttonHref')]

const TextImage: Block = {
  slug: 'textImage',
  labels: { singular: 'Text + image', plural: 'Text + image' },
  fields: [
    kicker,
    title,
    body,
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 2, admin: { description: 'One image, or two side by side. None: the text uses the full width.' } },
    imageSide,
    background,
    ...button,
  ],
}

const IconList: Block = {
  slug: 'iconList',
  labels: { singular: 'Numbered list + image', plural: 'Numbered lists' },
  fields: [
    kicker,
    title,
    { name: 'image', type: 'upload', relationTo: 'media' },
    imageSide,
    background,
    { name: 'items', type: 'array', fields: [{ name: 'title', type: 'text' }, { name: 'text', type: 'textarea' }] },
  ],
}

const Magazine: Block = {
  slug: 'magazine',
  labels: { singular: 'Magazine reader', plural: 'Magazine readers' },
  fields: [
    kicker,
    title,
    body,
    urlField('url', 'Leave empty to always show the newest Black Business Magazine issue on read.canadiansme.ca, or paste the read.canadiansme.ca link of one issue.'),
  ],
}

const PostGrid: Block = {
  slug: 'postGrid',
  labels: { singular: 'Article grid', plural: 'Article grids' },
  fields: [kicker, title, { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true }, { name: 'count', type: 'number', defaultValue: 6, min: 1, max: 24 }, ...button, background],
}

const VideoGrid: Block = {
  slug: 'videoGrid',
  labels: { singular: 'YouTube videos', plural: 'YouTube videos' },
  fields: [
    kicker,
    title,
    { name: 'videos', type: 'array', fields: [{ name: 'youtubeId', type: 'text', required: true, admin: { description: 'The id in the YouTube link, e.g. V79rVsrlr_8' } }, { name: 'title', type: 'text' }] },
    ...button,
    background,
  ],
}

const AuthorsList: Block = {
  slug: 'authorsList',
  labels: { singular: 'Authors list', plural: 'Authors lists' },
  fields: [kicker, { ...title, admin: { description: 'Every author with at least one published article is listed automatically.' } } as Field],
}

const Subscribe: Block = {
  slug: 'subscribe',
  labels: { singular: 'Subscribe form', plural: 'Subscribe forms' },
  fields: [kicker, title, body],
}

const Contact: Block = {
  slug: 'contact',
  labels: { singular: 'Contact details + form', plural: 'Contact details + form' },
  fields: [
    title,
    { name: 'formTitle', type: 'text', defaultValue: 'Contact Form' },
    { name: 'lines', type: 'array', label: 'Contact details', fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true, admin: { description: 'Emails and phone numbers become links by themselves.' } }] },
  ],
}

export const PAGE_BLOCKS: Block[] = [TextImage, IconList, Magazine, PostGrid, VideoGrid, AuthorsList, Subscribe, Contact]
