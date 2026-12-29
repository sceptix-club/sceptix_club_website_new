type MemberEntry = {
  name: string
  role: string
  tagline: string
  group: 'Council' | 'Member' | 'Alumni'
  displayOrder: number
  team?: string
}

const entries: MemberEntry[] = [
  {
    name: 'Sample Council Member 1',
    role: 'Sample Council Role 1',
    tagline: 'Placeholder Council profile for testing the member content model.',
    group: 'Council',
    displayOrder: 1,
  },
  {
    name: 'Sample Council Member 2',
    role: 'Sample Council Role 2',
    tagline: 'Second placeholder Council profile for testing display order.',
    group: 'Council',
    displayOrder: 2,
  },
  {
    name: 'Sample Member 1',
    role: 'Sample Member Role 1',
    tagline: 'Placeholder Member profile for testing the member content model.',
    group: 'Member',
    displayOrder: 1,
  },
  {
    name: 'Sample Member 2',
    role: 'Sample Member Role 2',
    tagline: 'Second placeholder Member profile for testing display order.',
    group: 'Member',
    displayOrder: 2,
    team: 'Design',
  },
  {
    name: 'Sample Alumni 1',
    role: 'Sample Alumni Role 1',
    tagline: 'Placeholder Alumni profile for testing the member content model.',
    group: 'Alumni',
    displayOrder: 1,
  },
  {
    name: 'Sample Alumni 2',
    role: 'Sample Alumni Role 2',
    tagline: 'Second placeholder Alumni profile for testing display order.',
    group: 'Alumni',
    displayOrder: 2,
  },
]

export const members = entries.map((entry) => ({
  _id: `member.sample-${entry.group.toLowerCase()}-${entry.displayOrder}`,
  _type: 'member',
  ...entry,
}))
