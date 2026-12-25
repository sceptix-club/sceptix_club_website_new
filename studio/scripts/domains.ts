const entries = [
  {name: 'Media', tagline: 'We do Media'},
  {name: 'Web', tagline: 'We build websites, just like this one.'},
  {name: 'AI', tagline: 'Harnessing the Unknown'},
  {name: 'App', tagline: 'Handheld, for the go'},
  {name: 'Game', tagline: "We do what's known as a Pro Gamer Move"},
]

export const domains = entries.map(({name, tagline}, index) => ({
  _id: `domain-${name.toLowerCase()}`,
  _type: 'domain',
  name,
  tagline,
  displayOrder: index + 1,
}))
