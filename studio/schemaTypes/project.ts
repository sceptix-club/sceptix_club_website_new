import {defineField, defineType} from 'sanity'

const linkRule = (rule: any) =>
  rule.custom((value: string | undefined) => {
    if (!value) return true
    try {
      const url = new URL(value)
      return url.protocol === 'http:' || url.protocol === 'https:'
        ? true
        : 'Use a full https:// URL'
    } catch {
      return 'Use a full https:// URL'
    }
  })

const imageWithAlt = {
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
  ],
}

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'slug',
      title: 'URL slug',
      description: 'Used for the shareable detail page link. Generate from the name.',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Short summary',
      description: 'Shown on project cards. Up to 160 characters.',
      type: 'string',
      validation: rule =>
        rule.required().max(160).regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'description',
      title: 'Full description',
      description: 'Cover the purpose and key features of the project.',
      type: 'text',
      validation: rule => rule.required().regex(/\S/, {name: 'non-blank text'}),
    }),
    defineField({
      name: 'techStack',
      title: 'Tech stack',
      type: 'array',
      of: [{type: 'string'}],
      validation: rule => rule.required().min(1),
    }),
    defineField({
      name: 'images',
      title: 'Images',
      description: 'The first image is the cover. Every image needs alternative text.',
      type: 'array',
      of: [imageWithAlt],
      validation: rule => rule.required().min(1),
    }),
    defineField({
      name: 'status',
      title: 'Project status',
      type: 'string',
      options: {
        list: [
          {title: 'Planned', value: 'Planned'},
          {title: 'In Progress', value: 'In Progress'},
          {title: 'Completed', value: 'Completed'},
          {title: 'Archived', value: 'Archived'},
        ],
      },
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      description: 'Featured projects appear first and on the Home page.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'createdDate',
      title: 'Created date',
      description: 'The year filter on the Projects page comes from this date.',
      type: 'date',
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'githubLink',
      title: 'GitHub link',
      type: 'string',
      validation: linkRule,
    }),
    defineField({
      name: 'liveDemoLink',
      title: 'Live demo link',
      type: 'string',
      validation: linkRule,
    }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'newest',
      by: [{field: 'createdDate', direction: 'desc'}],
    },
  ],
  preview: {
    select: {title: 'name', subtitle: 'status', media: 'images.0'},
  },
})
