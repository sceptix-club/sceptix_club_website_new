import {defineField, defineType} from 'sanity'

const groups = ['Council', 'Member', 'Alumni']

export const member = defineType({
  name: 'member',
  title: 'Member',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      validation: rule =>
        rule.required().max(120).regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'image',
      title: 'Profile image',
      type: 'image',
      options: {hotspot: true},
      validation: rule => rule.required().assetRequired(),
    }),
    defineField({
      name: 'group',
      title: 'Group',
      type: 'string',
      options: {list: groups},
      validation: rule =>
        rule.required().custom(value =>
          !value || groups.includes(value) || 'Choose a Group from the list.',
        ),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display order',
      type: 'number',
      validation: rule => rule.required().integer().min(1),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: rule => rule.email(),
    }),
    defineField({
      name: 'linkedin',
      title: 'LinkedIn',
      type: 'url',
      validation: rule => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'github',
      title: 'GitHub',
      type: 'url',
      validation: rule => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'domain',
      title: 'Domain',
      description: 'One of the five club Domains, when the member works in one.',
      type: 'reference',
      to: [{type: 'domain'}],
    }),
    defineField({
      name: 'team',
      title: 'Team',
      description:
        'Optional free-text team for a member whose work is not one of the five Domains (for example Design or PR).',
      type: 'string',
      validation: rule =>
        rule.custom(value =>
          !value || /\S/.test(value) ? true : 'Enter a team name or leave empty.',
        ),
    }),
  ],
  orderings: [
    {
      title: 'Group and display order',
      name: 'groupDisplayOrder',
      by: [
        {field: 'group', direction: 'asc'},
        {field: 'displayOrder', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {title: 'name', subtitle: 'role', media: 'image'},
  },
})
