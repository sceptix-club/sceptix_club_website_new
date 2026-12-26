import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {api} from './env'
import {domain} from './schemaTypes/domain'
import {home} from './schemaTypes/home'
import {statistic} from './schemaTypes/statistic'

export default defineConfig({
  ...api,
  title: 'Sceptix',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Home')
              .id('home')
              .child(S.document().schemaType('home').documentId('home')),
            S.divider(),
            S.documentTypeListItem('domain'),
            S.documentTypeListItem('statistic'),
          ]),
    }),
  ],
  schema: {types: [domain, home, statistic]},
})
