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
    defineField({
      name: 'ctaLabel',
      title: 'Button label',
      description: 'Label of the About section button that leads to the Projects page.',
      type: 'string',
      initialValue: 'Explore our projects',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'ctaHref',
      title: 'Button link',
      description: 'Internal path (for example /projects) or full https:// URL.',
      type: 'string',
      initialValue: '/projects',
      validation: rule =>
        rule.required().custom((value) => {
          if (!value) return true
          return value.startsWith('/') || value.startsWith('https://')
            ? true
            : 'Use an internal path starting with / or a full https:// URL'
        }),
    }),
  ],
  preview: {
    select: {title: 'heroHeading', subtitle: 'heroTagline'},
  },
})
