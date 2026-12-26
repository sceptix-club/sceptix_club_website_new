import {defineField, defineType} from 'sanity'

export const home = defineType({
  name: 'home',
  title: 'Home',
  type: 'document',
  fields: [
    defineField({
      name: 'heroHeading',
      title: 'Hero heading',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'heroTagline',
      title: 'Hero tagline',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'heroIntro',
      title: 'Hero introduction',
      type: 'text',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'aboutTitle',
      title: 'About title',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'aboutDescription',
      title: 'About description',
      type: 'text',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
  ],
  preview: {
    select: {title: 'heroHeading', subtitle: 'heroTagline'},
  },
})
