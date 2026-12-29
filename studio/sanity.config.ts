import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {api} from './env'
import {domain} from './schemaTypes/domain'
import {event} from './schemaTypes/event'
import {home} from './schemaTypes/home'
import {member} from './schemaTypes/member'
import {project} from './schemaTypes/project'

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
            S.documentTypeListItem('member'),
            S.documentTypeListItem('event'),
            S.documentTypeListItem('project'),
          ]),
    }),
  ],
  schema: {types: [domain, event, home, member, project]},
})
