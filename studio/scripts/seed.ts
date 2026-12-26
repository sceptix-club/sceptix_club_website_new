import {getCliClient} from 'sanity/cli'
import {domains} from './domains.ts'
import {home} from './home.ts'

async function seed() {
  const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({useCdn: false})
  const transaction = client.transaction()
  transaction.createIfNotExists(home)
  transaction.patch('home', (patch) =>
    patch.setIfMissing({ctaLabel: home.ctaLabel, ctaHref: home.ctaHref}),
  )
  for (const domain of domains) {
    transaction.createIfNotExists(domain)
  }
  await transaction.commit()

  const [homeRows, domainRows] = await Promise.all([
    client.fetch('*[_type == "home" && _id == "home"]{heroHeading, heroTagline, ctaLabel, ctaHref}'),
    client.fetch(
      '*[_type == "domain" && _id in $ids] | order(displayOrder asc){name, tagline, displayOrder}',
      {ids: domains.map(domain => domain._id)},
    ),
  ])
  console.log('Home:', homeRows)
  console.table(domainRows)
  if (homeRows.length !== 1 || domainRows.length !== domains.length) {
    throw new Error('Seed verification failed: some IDs are missing or belong to another document type.')
  }
}

seed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
