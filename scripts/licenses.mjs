import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
const notices = []
for (const [key, pkg] of Object.entries(lock.packages)) {
  if (!key || pkg.dev) continue
  const file = readdirSync(key).find((n) => /^(licen[cs]e|copying|ofl)/i.test(n))
  if (!file) throw Error('Missing license for ' + key)
  notices.push(
    [
      key.replace('node_modules/', '') + ' ' + pkg.version + ' (' + pkg.license + ')',
      readFileSync(key + '/' + file, 'utf8').trim(),
    ].join('\n\n'),
  )
}
writeFileSync(
  'public/THIRD-PARTY-NOTICES.txt',
  notices.join('\n\n---------------------------------------------------------\n\n') + '\n',
)
