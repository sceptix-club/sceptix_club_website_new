const entries = [
  {label: 'Members', value: '30+'},
  {label: 'Projects', value: '12'},
  {label: 'Events', value: '20+'},
]

export const statistics = entries.map(({label, value}, index) => ({
  _id: `stat.${label.toLowerCase()}`,
  _type: 'statistic',
  label,
  value,
  displayOrder: index + 1,
}))
