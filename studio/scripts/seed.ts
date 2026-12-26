import {getCliClient} from 'sanity/cli'
import {domains} from './domains.ts'
import {home} from './home.ts'
import {statistics} from './statistics.ts'

async function seed() {
  const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({useCdn: false})
  const transaction = client.transaction()
  transaction.createIfNotExists(home)
  for (const statistic of statistics) {
    transaction.createIfNotExists(statistic)
  }
  for (const domain of domains) {
    transaction.createIfNotExists(domain)
  }
  await transaction.commit()

  const [homeRows, statisticRows, domainRows] = await Promise.all([
    client.fetch('*[_type == "home" && _id == "home"]{heroHeading, heroTagline}'),
    client.fetch(
      '*[_type == "statistic" && _id in $ids] | order(displayOrder asc){label, value, displayOrder}',
      {ids: statistics.map(statistic => statistic._id)},
    ),
    client.fetch(
      '*[_type == "domain" && _id in $ids] | order(displayOrder asc){name, tagline, displayOrder}',
      {ids: domains.map(domain => domain._id)},
    ),
  ])
  console.log('Home:', homeRows)
  console.table(statisticRows)
  console.table(domainRows)
  if (
    homeRows.length !== 1 ||
    statisticRows.length !== statistics.length ||
    domainRows.length !== domains.length
  ) {
    throw new Error('Seed verification failed: some IDs are missing or belong to another document type.')
  }
}

seed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
