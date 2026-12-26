type ProjectEntry = {
  name: string
  slug: string
  summary: string
  description: string
  techStack: string[]
  status: string
  featured: boolean
  createdDate: string
  githubLink?: string
  liveDemoLink?: string
}

const entries: ProjectEntry[] = [
  {
    name: 'Sceptix Website',
    slug: 'sceptix-website',
    summary: 'The public website of Sceptix, powered by Astro and Sanity.',
    description:
      'The club website shares our mission, projects, events and members in one place. Content is edited in Sanity and published as a fast static site with light and dark modes.',
    techStack: ['Astro', 'Sanity', 'Tailwind CSS'],
    status: 'Completed',
    featured: true,
    createdDate: '2026-11-20',
    githubLink: 'https://github.com/sceptix-club/sceptix_club_website_new',
    liveDemoLink: 'https://sceptix.in',
  },
  {
    name: 'Club Attendance Portal',
    slug: 'club-attendance-portal',
    summary: 'A simple way to track attendance for club sessions.',
    description:
      'Members scan a session code and mark themselves present. Coaches see attendance summaries per event and per member.',
    techStack: ['React', 'Node.js', 'PostgreSQL'],
    status: 'Completed',
    featured: true,
    createdDate: '2025-08-14',
    githubLink: 'https://github.com/sceptix-club/attendance-portal',
  },
  {
    name: 'Event Pass Scanner',
    slug: 'event-pass-scanner',
    summary: 'Checks event passes at the door in under a second.',
    description:
      'An Android app that scans QR event passes, verifies them offline and syncs the attendance list when back online.',
    techStack: ['Kotlin', 'Jetpack Compose'],
    status: 'In Progress',
    featured: false,
    createdDate: '2025-02-03',
    githubLink: 'https://github.com/sceptix-club/event-pass-scanner',
  },
  {
    name: 'FOSS Bot',
    slug: 'foss-bot',
    summary: 'A community bot that answers questions about open source.',
    description:
      'A chat bot that explains licences, suggests first issues and welcomes new contributors to the club.',
    techStack: ['Python', 'FastAPI'],
    status: 'Planned',
    featured: false,
    createdDate: '2024-10-09',
  },
  {
    name: 'Game Jam Showcase',
    slug: 'game-jam-showcase',
    summary: 'Games built during the club 24-hour game jam.',
    description:
      'A browser gallery of the games made at our annual game jam, with source links and playable builds.',
    techStack: ['Godot', 'JavaScript'],
    status: 'Archived',
    featured: false,
    createdDate: '2024-04-18',
    liveDemoLink: 'https://gamejam.sceptix.in',
  },
]

export const projects = entries.map(({slug, ...entry}) => ({
  _id: `project.${slug}`,
  _type: 'project',
  slug: {_type: 'slug', current: slug},
  ...entry,
}))
