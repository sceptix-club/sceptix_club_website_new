import {getCliClient} from 'sanity/cli'
import {domains} from './domains.ts'

async function seed() {
  const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({useCdn: false})
  const transaction = client.transaction()
  for (const domain of domains) {
    transaction.createIfNotExists(domain)
  }
  await transaction.commit()

  const rows = await client.fetch(
    '*[_type == "domain" && _id in $ids] | order(displayOrder asc){name, tagline, displayOrder}',
    {ids: domains.map(domain => domain._id)},
  )
  console.table(rows)
  if (rows.length !== domains.length) {
    throw new Error('Some seed IDs are missing or belong to another document type.')
  }
}

seed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
