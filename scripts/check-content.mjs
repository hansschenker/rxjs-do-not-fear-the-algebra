import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const roots = ['docs', 'reference']
const markdown = [
  ...readdirSync(root).filter(name => name.endsWith('.md')),
  ...roots.flatMap(dir => readdirSync(join(root, dir))
    .filter(name => name.endsWith('.md')).map(name => join(dir, name)))
]
let links = 0
const missing = []

// Deliberately check local Markdown document targets only; VitePress also
// performs its own dead-link validation during the production build.
for (const name of markdown) {
  const body = readFileSync(join(root, name), 'utf8')
    .replace(/^\s*```[^\n]*\n[\s\S]*?^\s*```[^\n]*$/gm, '')
    .replace(/`[^`\n]*`/g, '')
  for (const match of body.matchAll(/!?\]\(([^)\s]+)\)/g)) {
    const url = match[1]
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) continue
    const path = decodeURI(url.split('#')[0].split('?')[0])
    if (!path.endsWith('.md')) continue
    const dest = path.startsWith('/') ? resolve(root, '.' + path) :
      resolve(root, dirname(name), path)
    links++
    if (!existsSync(dest)) missing.push(name + ' -> ' + relative(root, dest))
  }
}

if (missing.length) {
  console.error('Missing local course links:\n' + missing.join('\n'))
  process.exitCode = 1
} else {
  console.log('Checked ' + links + ' Markdown link targets in ' + markdown.length + ' documents.')
}
