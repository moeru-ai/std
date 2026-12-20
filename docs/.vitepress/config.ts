import type { DefaultTheme, HeadConfig, MarkdownRenderer, SiteConfig, TransformContext } from 'vitepress'

import type { OgCard } from './og.ts'

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

import llmstxt from 'vitepress-plugin-llms'

import { GitChangelog, GitChangelogMarkdownSection } from '@nolebase/vitepress-plugin-git-changelog/vite'
import { InlineLinkPreviewElementTransform } from '@nolebase/vitepress-plugin-inline-link-preview/markdown-it'
import { transformHeadMeta } from '@nolebase/vitepress-plugin-meta/vitepress'
import { transformerTwoslash } from '@shikijs/vitepress-twoslash'
import { extendConfig } from '@voidzero-dev/vitepress-theme/config'

import { renderOgCard } from './og.ts'

const sidebar: DefaultTheme.SidebarItem[] = [
  {
    items: [
      { link: '/std/', text: 'Overview' },
      { link: '/std/utils/base64', text: 'Base64' },
      { link: '/std/utils/merge', text: 'Merge' },
      { link: '/std/utils/trampoline', text: 'Trampoline' },
      { link: '/std/utils/try-catch', text: 'Try Catch' },
      { link: '/std/utils/with-retry', text: 'With Retry' },
    ],
    text: 'Standard Library',
  },
  {
    items: [
      { link: '/results/', text: 'Results' },
      { link: '/eslint-config/', text: 'ESLint Config' },
      { link: '/tsconfig/', text: 'TSConfig' },
    ],
    text: 'Packages',
  },
]

const site = 'https://std.moeru.ai'

// Open Graph cards, one per page: collected while rendering heads, drawn once the build ends.
const ogCards = new Map<string, OgCard>()

const decode = (html: string) => html
  .split('<')
  .map((part, i) => i === 0
    ? part
    : part.slice(part.indexOf('>') + 1))
  .join('')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, '\'')
  .replace(/&amp;/g, '&')
  .trim()

const firstSentence = (text: string) => {
  const end = text.indexOf('. ')
  return end === -1
    ? text
    : text.slice(0, end + 1)
}

const ogHead = ({ content, page, pageData }: TransformContext): HeadConfig[] => {
  if (page === '404.md')
    return []

  const slug = page.replace(/(?:^|\/)index\.md$/, '').replace(/\.md$/, '')
  const file = `og/${slug || 'index'}.png`
  const home = pageData.frontmatter.layout === 'home'
  const start = content.indexOf('<p>')
  const paragraph = start === -1
    ? undefined
    : content.slice(start + 3, content.indexOf('</p>', start))

  ogCards.set(file, {
    description: home
      ? 'Runtime-agnostic TypeScript utils, ESLint config and TSConfig for Moeru AI.'
      : [
          pageData.frontmatter.description as string | undefined,
          pageData.description,
          paragraph == null
            ? undefined
            : firstSentence(decode(paragraph)),
        ]
          .find(text => text != null && text !== ''),
    path: `/${slug}`,
    title: home ? 'Standard of\nMoeru AI.' : pageData.title,
  })

  const image = `${site}/${file}`
  return [
    [
      'meta',
      { content: image, property: 'og:image' },
    ],
    [
      'meta',
      { content: '1200', property: 'og:image:width' },
    ],
    [
      'meta',
      { content: '630', property: 'og:image:height' },
    ],
    [
      'meta',
      { content: 'summary_large_image', name: 'twitter:card' },
    ],
    [
      'meta',
      { content: image, name: 'twitter:image' },
    ],
  ]
}

const renderOgCards = async ({ outDir }: SiteConfig) => {
  await Promise.all([...ogCards].map(async ([file, card]) => {
    const path = resolve(outDir, file)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, await renderOgCard(card))
  }))
}

export default extendConfig({
  buildEnd: renderOgCards,
  cleanUrls: true,
  description: 'Runtime-agnostic TypeScript utils, ESLint config and TSConfig for Moeru AI.',
  head: [
    [
      'link',
      { href: 'https://github.com/moeru-ai.png', rel: 'icon', type: 'image/png' },
    ],
  ],
  markdown: {
    codeTransformers: [
      transformerTwoslash({
        explicitTrigger: true,
        twoslashOptions: {
          compilerOptions: {
            types: ['node'],
          },
        },
      }),
    ],
    config: (md: MarkdownRenderer) => md.use(InlineLinkPreviewElementTransform),
    languages: [
      'js',
      'jsx',
      'ts',
      'tsx',
      'sh',
      'bash',
      'shell',
      'json',
    ],
  },
  themeConfig: {
    editLink: {
      pattern: 'https://github.com/moeru-ai/std/edit/main/docs/:path',
      text: 'Suggest changes to this page',
    },
    nav: [
      { link: '/std/', text: 'Docs' },
      { link: 'https://blog.moeru.ai', text: 'Blog' },
    ],
    search: { provider: 'local' },
    sidebar,
    socialLinks: [
      { icon: 'x', link: 'https://x.com/moeru_ai' },
      { icon: 'mastodon', link: 'https://mastodon.social/@moeru_ai' },
      { icon: 'bluesky', link: 'https://bsky.app/profile/moeru-ai.bsky.social' },
      { icon: 'github', link: 'https://github.com/moeru-ai/std' },
    ],
    variant: 'voidzero',
  },
  title: 'Moeru Std',
  transformHead: async (context: TransformContext) => [
    ...await transformHeadMeta()([...context.head], context) ?? [],
    ...ogHead(context),
  ],
  vite: {
    optimizeDeps: {
      exclude: ['@nolebase/vitepress-plugin-inline-link-preview/client'],
    },
    plugins: [
      llmstxt({ excludeIndexPage: false }),
      GitChangelog({
        include: ['**/*.md'],
        repoURL: () => 'https://github.com/moeru-ai/std',
      }),
      GitChangelogMarkdownSection(),
    ],
    ssr: {
      noExternal: [
        '@nolebase/vitepress-plugin-git-changelog',
        '@nolebase/vitepress-plugin-highlight-targeted-heading',
        '@nolebase/vitepress-plugin-inline-link-preview',
      ],
    },
  },
})
