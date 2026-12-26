import {defineField, defineType} from 'sanity'

export const statistic = defineType({
  name: 'statistic',
  title: 'Statistic',
  type: 'document',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'value',
      title: 'Value',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display order',
      type: 'number',
      validation: rule => rule.required().integer().min(1),
    }),
  ],
  orderings: [
    {title: 'Display order', name: 'displayOrder', by: [{field: 'displayOrder', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'label', subtitle: 'value'},
  },
})
