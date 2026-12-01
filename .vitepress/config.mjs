import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// Keep the GitHub Pages project-site path by default; override for other hosts.
const base = process.env.VITEPRESS_BASE || '/rxjs-do-not-fear-the-algebra/'
if (!base.startsWith('/') || !base.endsWith('/')) {
  throw new Error('VITEPRESS_BASE must start and end with /')
}

const sidebar = [
  {
    "text": "Part I — The Algebra",
    "items": [
      {
        "text": "01 · What is an Algebra?",
        "link": "/docs/00-abstract-algebra"
      },
      {
        "text": "02 · The Algebra of Composition",
        "link": "/docs/11-composition"
      }
    ]
  },
  {
    "text": "Part II — The Machine",
    "items": [
      {
        "text": "03 · Description — Observable",
        "link": "/docs/07-production"
      },
      {
        "text": "04 · Connection — Subscription",
        "link": "/docs/08-connection"
      },
      {
        "text": "05 · Execution — Running Computation",
        "link": "/docs/09-execution"
      },
      {
        "text": "06 · Distribution — Subject",
        "link": "/docs/10-distribution"
      }
    ]
  },
  {
    "text": "Part III — The Synthesis",
    "items": [
      {
        "text": "07 · The Operator Algebra",
        "link": "/docs/12-operator-algebra"
      },
      {
        "text": "08 · Time and Coordination",
        "link": "/docs/13-time-and-coordination"
      },
      {
        "text": "09 · Capstone",
        "link": "/docs/14-capstone"
      }
    ]
  },
  {
    "text": "Reference annexes",
    "items": [
      {
        "text": "A · RxJS Essentials",
        "link": "/reference/essentials"
      },
      {
        "text": "B · Canonical Vocabulary",
        "link": "/reference/vocabulary"
      },
      {
        "text": "C · Cω Type Notation",
        "link": "/reference/type-notation"
      },
      {
        "text": "D · Operator Family Diagrams",
        "link": "/reference/operator-family-diagrams"
      },
      {
        "text": "E · Algebraic Laws",
        "link": "/reference/algebraic-laws"
      },
      {
        "text": "F · Verification Checklist",
        "link": "/reference/verification"
      },
      {
        "text": "G · Relational Heritage",
        "link": "/reference/relational-heritage"
      }
    ],
    "collapsed": true
  },
  {
    "text": "Foundation readings",
    "items": [
      {
        "text": "Programming with Algebra",
        "link": "/docs/01-algebra"
      },
      {
        "text": "Relational Algebra to RxJS",
        "link": "/docs/02-relational-heritage"
      },
      {
        "text": "Value, Time and Execution",
        "link": "/docs/03-three-algebras"
      },
      {
        "text": "Teaching and Learning Plan",
        "link": "/docs/04-teaching-plan"
      },
      {
        "text": "The Algebra of Execution",
        "link": "/docs/05-algebra-of-execution"
      },
      {
        "text": "Dataflow Machine and Essentials",
        "link": "/docs/06-dataflow-machine-and-essentials"
      }
    ],
    "collapsed": true
  },
  {
    "text": "Course information",
    "items": [
      {
        "text": "Master syllabus",
        "link": "/SYLLABUS"
      },
      {
        "text": "Detailed table of contents",
        "link": "/TABLE-OF-CONTENTS"
      },
      {
        "text": "Annex index",
        "link": "/reference/README"
      },
      {
        "text": "Contributors",
        "link": "/CONTRIBUTORS"
      },
      {
        "text": "Platform development",
        "link": "/PLATFORM"
      }
    ],
    "collapsed": true
  }
]

export default withMermaid(defineConfig({
  title: 'RxJS — Do not fear the Algebra',
  description: 'Learn reactive programming through Abstract Algebra, composition, and the RxJS dataflow machine.',
  lang: 'en',
  base,
  cleanUrls: false,
  lastUpdated: true,
  // VitePress consumes the existing Markdown files directly, from the repo root.
  srcExclude: ['**/node_modules/**', '**/.vitepress/**'],
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'algebra-watch.svg' }],
    ['meta', { name: 'theme-color', content: '#c21875' }]
  ],
  markdown: {
    math: true,
    lineNumbers: true
  },
  mermaid: {
    theme: 'default',
    securityLevel: 'strict'
  },
  themeConfig: {
    logo: '/algebra-watch.svg',
    siteTitle: 'RxJS Algebra',
    nav: [
      { text: 'Learn', link: '/docs/00-abstract-algebra', activeMatch: '/docs/' },
      { text: 'Syllabus', link: '/SYLLABUS' },
      { text: 'Reference', link: '/reference/README', activeMatch: '/reference/' },
      { text: 'Contents', link: '/TABLE-OF-CONTENTS' }
    ],
    sidebar,
    outline: { level: [2, 3], label: 'On this page' },
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/hansschenker/rxjs-do-not-fear-the-algebra' }],
    editLink: {
      pattern: 'https://github.com/hansschenker/rxjs-do-not-fear-the-algebra/edit/main/:path',
      text: 'Edit this page on GitHub'
    },
    docFooter: { prev: 'Previous', next: 'Next' },
    footer: {
      message: 'The Algebra describes. The Machine executes.',
      copyright: 'An educational endeavour by Hans Schenker · with the help of GPT-6.2 Astra'
    }
  }
}))
