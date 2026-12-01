import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, '.vitepress/dist')
const pages = [
  'index.html', 'README.html', 'SYLLABUS.html', 'TABLE-OF-CONTENTS.html',
  ...['docs', 'reference'].flatMap(dir => readdirSync(join(root, dir))
    .filter(name => name.endsWith('.md'))
    .map(name => join(dir, name.replace(/\.md$/, '.html'))))
]
const errors = []
for (const page of pages) {
  const path = join(dist, page)
  if (!existsSync(path)) {
    errors.push('Missing generated page: ' + page)
    continue
  }
  if (!readFileSync(path, 'utf8').includes('RxJS')) {
    errors.push('Expected RxJS content not found in: ' + page)
  }
}
if (!existsSync(join(dist, 'algebra-watch.svg'))) errors.push('Missing Algebra Watch asset')
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log('Verified ' + pages.length + ' generated course pages and the Algebra Watch asset.')
}
