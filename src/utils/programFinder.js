export const ELIGIBILITY_FILTERS = [
  ['all', 'All eligibility groups'],
  ['international', 'International applicants (check conditions)'],
  ['us-school', 'U.S. school / residence required'],
  ['us-status', 'U.S. citizenship / permanent residency required'],
]
export const FORMAT_FILTERS = ['All formats', 'In person', 'Remote', 'Mixed / varies']
function normalize(value) {
  return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, word => word.replaceAll('.', ''))
    .replace(/[\p{Pd}(),]+/gu, ' ')
}

function names(item) {
  return [item.title, item.fullName, item.organization, ...(item.searchAliases || [])].join(' ')
}

export function filterPrograms(programs, { q = '', eligibility = 'all', format = 'All formats' } = {}) {
  const terms = normalize(q).trim().split(/\s+/).filter(Boolean)
  // Match RSI as a whole word, never the letters inside “university”.
  const acronyms = new Set(['us'])
  for (const item of programs) {
    for (const name of names(item).match(/\b[A-Z]{2,}\b/g) || []) {
      acronyms.add(name.toLowerCase())
    }
  }
  return programs.filter(item => {
    const text = normalize([
      names(item), item.subject, item.type,
      item.description, item.format, item.location, item.audience, item.eligibility, item.eligibilityLabel,
    ].join(' '))
    const words = text.split(/[^\p{L}\p{N}]+/u)
    return (eligibility === 'all' || item.eligibilityGroup === eligibility) &&
      (format === 'All formats' || item.format === format) &&
      terms.every(term => acronyms.has(term) ? words.includes(term) : text.includes(term))
  })
}
