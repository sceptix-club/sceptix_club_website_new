import {getCliClient} from 'sanity/cli'
import {domains} from './domains.ts'
import {sampleEvents} from './events.ts'
import {home} from './home.ts'
import {members} from './members.ts'
import {projects} from './projects.ts'

// 1x1 transparent PNG shared by sample media.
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

  const eventDocs = sampleEvents().map(event => ({
    ...event,
    images: [{_key: 'poster', _type: 'image', asset: {_type: 'reference', _ref: asset._id}}],
  }))
  const memberDocs = members.map(member => ({
    ...member,
    image: {_type: 'image', asset: {_type: 'reference', _ref: asset._id}},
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
  for (const event of eventDocs) {
    transaction.createIfNotExists(event)
  }
  for (const member of memberDocs) {
    transaction.createIfNotExists(member)
  }
  for (const member of members) {
    if (member.team) {
      transaction.patch(member._id, (patch) => patch.setIfMissing({team: member.team}))
    }
  }
  await transaction.commit()

  const [homeRows, domainRows, projectRows, eventRows, memberRows] = await Promise.all([
    client.fetch('*[_type == "home" && _id == "home"]{heroHeading, heroTagline, ctaLabel, ctaHref}'),
    client.fetch(
      '*[_type == "domain" && _id in $ids] | order(displayOrder asc){name, tagline, displayOrder}',
      {ids: domains.map(domain => domain._id)},
    ),
    client.fetch(
      '*[_type == "project" && _id in $ids] | order(createdDate desc){name, status, featured, createdDate, "cover": images[0].asset._ref}',
      {ids: projectDocs.map(project => project._id)},
    ),
    client.fetch<Array<{eventDate: string; venue: string; eventType: string; poster?: string}>>(
      '*[_type == "event" && _id in $ids] | order(eventDate desc){name, eventDate, venue, eventType, "poster": images[0].asset._ref}',
      {ids: eventDocs.map(event => event._id)},
    ),
    client.fetch<Array<{group: string; displayOrder: number; image?: string; team?: string}>>(
      '*[_type == "member" && _id in $ids] | order(group asc, displayOrder asc){group, displayOrder, team, "image": image.asset._ref}',
      {ids: memberDocs.map(member => member._id)},
    ),
  ])
  console.log('Home:', homeRows)
  console.table(domainRows)
  console.table(projectRows)
  console.table(eventRows)
  console.table(memberRows)
  if (
    eventRows.length !== eventDocs.length ||
    eventRows.some(row => !row.poster || !row.eventDate || !row.venue || !row.eventType)
  ) {
    throw new Error('Event seed verification failed: missing samples or required fields.')
  }
  if (
    homeRows.length !== 1 ||
    domainRows.length !== domains.length ||
    projectRows.length !== projectDocs.length ||
    projectRows.some((row: {cover?: string; createdDate?: string}) => !row.cover || !row.createdDate)
  ) {
    throw new Error('Seed verification failed: some IDs are missing or belong to another document type.')
  }
  const memberGroups = ['Council', 'Member', 'Alumni']
  const memberRowsAreOrdered = memberRows.every((row, index) => {
    if (index === 0) return true
    const previous = memberRows[index - 1]
    return (
      previous.group.localeCompare(row.group) <= 0 &&
      (previous.group !== row.group || previous.displayOrder <= row.displayOrder)
    )
  })
  if (
    memberRows.length !== memberDocs.length ||
    memberRows.some(row => !row.image || !Number.isInteger(row.displayOrder) || row.displayOrder < 1) ||
    !memberGroups.every(group => memberRows.some(row => row.group === group)) ||
    !memberRowsAreOrdered
  ) {
    throw new Error('Member seed verification failed: missing groups, images, or display order.')
  }
}

seed().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
