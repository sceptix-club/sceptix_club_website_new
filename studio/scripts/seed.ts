import {getCliClient} from 'sanity/cli'
import {domains} from './domains.ts'
import {home} from './home.ts'
import {projects} from './projects.ts'

// 1x1 transparent PNG: sample cover while real screenshots are not available.
const placeholderPng =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

async function seed() {
  const client = getCliClient({apiVersion: '2025-02-19'}).withConfig({useCdn: false})

  const asset = await client.assets.upload(
    'image',
    Buffer.from(placeholderPng, 'base64'),
    {filename: 'project-cover-placeholder.png'},
  )
  const projectDocs = projects.map(project => ({
    ...project,
    images: [
      {
        _key: 'cover',
        _type: 'image',
        asset: {_type: 'reference', _ref: asset._id},
        alt: `${project.name} cover image`,
      },
    ],
  }))

  const transaction = client.transaction()
  transaction.createIfNotExists(home)
  transaction.patch('home', (patch) =>
    patch.setIfMissing({ctaLabel: home.ctaLabel, ctaHref: home.ctaHref}),
  )
  for (const domain of domains) {
    transaction.createIfNotExists(domain)
  }
  for (const project of projectDocs) {
    transaction.createIfNotExists(project)
  }
  await transaction.commit()

  const [homeRows, domainRows, projectRows] = await Promise.all([
    client.fetch('*[_type == "home" && _id == "home"]{heroHeading, heroTagline, ctaLabel, ctaHref}'),
    client.fetch(
      '*[_type == "domain" && _id in $ids] | order(displayOrder asc){name, tagline, displayOrder}',
      {ids: domains.map(domain => domain._id)},
    ),
    client.fetch(
      '*[_type == "project" && _id in $ids] | order(createdDate desc){name, status, featured, createdDate, "cover": images[0].asset._ref}',
      {ids: projectDocs.map(project => project._id)},
    ),
  ])
  console.log('Home:', homeRows)
  console.table(domainRows)
  console.table(projectRows)
  if (
    homeRows.length !== 1 ||
    domainRows.length !== domains.length ||
    projectRows.length !== projectDocs.length ||
    projectRows.some((row: {cover?: string; createdDate?: string}) => !row.cover || !row.createdDate)
  ) {
    throw new Error('Seed verification failed: some IDs are missing or belong to another document type.')
  }
}

seed().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
