import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {api} from './env'
import {domain} from './schemaTypes/domain'

export default defineConfig({
  ...api,
  title: 'Sceptix',
  plugins: [structureTool()],
  schema: {types: [domain]},
})
