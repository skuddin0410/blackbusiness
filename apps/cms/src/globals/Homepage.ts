import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

const text = (name: string, defaultValue: string, label?: string, description?: string): Field => ({ name, type: 'text', defaultValue, label, admin: { description } })
const area = (name: string, defaultValue: string, label?: string, description?: string): Field => ({ name, type: 'textarea', defaultValue, label, admin: { description } })
const category = (name: string, label: string, description?: string): Field => ({ name, type: 'relationship', relationTo: 'categories', label, admin: { description } })

/** Everything on the homepage, top to bottom. */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: { group: GROUP.homepage, description: 'The homepage, top to bottom. Changes show on the website within about a minute.' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top',
          description: 'The large opening banner and the Latest News strip under it.',
          fields: [
            text('heroKicker', 'PEOPLE | BUSINESS | OPPORTUNITY', 'Small line above the title'),
            {
              type: 'row',
              fields: [text('heroBefore', 'Celebrating', 'Title: before'), text('heroHighlight', 'Black', 'Title: gold word'), text('heroAfter', 'Entrepreneurs', 'Title: after')],
            },
            area('heroText', 'Stories, insights and resources to support Black-owned businesses across Canada.', 'Text'),
            { name: 'heroPost', type: 'relationship', relationTo: 'posts', label: 'Lead article', admin: { description: 'The big photo on the left. Empty: always the newest article.' } },
          ],
        },
        {
          label: 'Interviews',
          fields: [
            text('interviewsEyebrow', 'Interviews', 'Small label'),
            text('interviewsTitle', 'In conversation', 'Title'),
            category('interviewsCategory', 'Category', 'The newest 6 articles of this category.'),
          ],
        },
        {
          label: 'Featured stories',
          fields: [
            text('picksEyebrow', "Editor's picks", 'Small label'),
            text('picksTitle', 'Featured stories', 'Title'),
            text('picksText', "Picked by our editors for Canada's Black business community.", 'Text'),
            { name: 'picks', type: 'relationship', relationTo: 'posts', hasMany: true, maxRows: 4, label: 'Articles under "All"', admin: { description: 'Up to 4, in this order. Empty: the newest articles.' } },
            {
              name: 'picksTabs',
              type: 'array',
              label: 'Filter buttons',
              maxRows: 10,
              admin: { components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
              fields: [{ name: 'label', type: 'text', required: true }, { ...category('category', 'Category'), required: true } as Field],
            },
          ],
        },
        {
          label: 'Topics',
          fields: [
            { name: 'topicBlocks', type: 'relationship', relationTo: 'categories', hasMany: true, maxRows: 4, label: 'Large topic blocks', admin: { description: 'Each shows its newest 5 articles. The subscribe band sits after the first one.' } },
            text('exploreEyebrow', 'Browse', 'Explore by topic: small label'),
            text('exploreTitle', 'Explore by topic', 'Explore by topic: title'),
            text('exploreText', 'Pick a subject and dive in: every topic is packed with interviews, guides and stories.', 'Explore by topic: text'),
            {
              name: 'explore',
              type: 'array',
              label: 'Topic cards',
              maxRows: 12,
              admin: { initCollapsed: true, description: 'These topics are also listed in the "Explore topics" box beside every article.' },
              fields: [{ ...category('category', 'Category'), required: true } as Field, { name: 'text', type: 'textarea' }],
            },
          ],
        },
        {
          label: 'Subscribe band & magazine',
          fields: [
            text('bandTitle', 'Black business stories. A stronger tomorrow.', 'Subscribe band: title'),
            area('bandText', 'Subscribe to Black Business Magazine. Founder stories, funding news and practical advice, delivered to your inbox.', 'Subscribe band: text'),
            text('bandTag', 'New stories every week', 'Subscribe band: gold label'),
            area('bandNote', '{articles} articles and counting, from {interviews} founder interviews to funding guides.', 'Subscribe band: note', '{articles} and {interviews} become the current numbers.'),
            text('magazineTag', 'The digital magazine', 'Magazine: gold label'),
            text('magazineTitle', 'The magazine', 'Magazine: title'),
            area('magazineText', 'Black Business Magazine is free to read: interviews, research and practical advice for Black entrepreneurs and business owners across Canada.', 'Magazine: text', 'The cover and link are always the newest issue on read.canadiansme.ca (or the one pinned in Site settings).'),
            { name: 'magazinePoints', type: 'array', label: 'Magazine: points', maxRows: 5, fields: [{ name: 'bold', type: 'text', required: true }, { name: 'text', type: 'text' }] },
          ],
        },
        {
          label: 'Podcast & advertise',
          fields: [
            category('podcastCategory', 'Podcast category', 'The box shows its newest article.'),
            text('advertiseTitle', 'Advertise with us', 'Advertise box: title'),
            area('advertiseText', "Reach Canada's Black business community with full-page ads, web banners, eBlasts, sponsored articles and sponsored podcasts.", 'Advertise box: text'),
            text('advertiseButton', 'Get the media kit', 'Advertise box: button'),
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, { collection: 'homepage', event: 'change', paths: ['/'], tags: ['homepage', 'site'] })
        return doc
      },
    ],
  },
}
