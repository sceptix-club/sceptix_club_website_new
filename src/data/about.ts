export interface ImpactStat {
  value: string;
  label: string;
  description: string;
}

export interface AboutContent {
  tag: string;
  title: string;
  subtitle: string;
  missionTitle: string;
  mission: string;
  visionTitle: string;
  vision: string;
  communityPhilosophyTitle: string;
  communityPhilosophy: string;
  stats: ImpactStat[];
}

export const aboutContent: AboutContent = {
  tag: 'WHO WE ARE',
  title: 'Engineering the Future, Together',
  subtitle: 'Liberating minds through technical curiosity, hands-on building, and collaborative innovation.',
  missionTitle: 'Our Mission',
  mission:
    'To cultivate an open, student-led environment of rigorous technical learning and multidisciplinary innovation. We empower members to move beyond theoretical concepts and build robust, production-grade applications.',
  visionTitle: 'Our Vision',
  vision:
    'To be the benchmark collegiate technical community that inspires students to tackle complex technological challenges across software, artificial intelligence, and hardware.',
  communityPhilosophyTitle: 'Community First',
  communityPhilosophy:
    'We believe in peer mentorship, open-source contribution, and learning by breaking things. SCEPTIX provides the space, resources, and fellowship for curious minds to thrive.',
  stats: [
    {
      value: '250+',
      label: 'Community Members',
      description: 'Active student developers, designers, and systems builders.',
    },
    {
      value: '35+',
      label: 'Workshops & Events',
      description: 'Hands-on technical bootcamps, tech talks, and hackathons.',
    },
    {
      value: '20+',
      label: 'Completed Projects',
      description: 'Software applications, IoT systems, and research prototypes.',
    },
    {
      value: '4',
      label: 'Technical Domains',
      description: 'Web-Development, AI/ML, IOT, and App Development wings.',
    },
  ],
};
