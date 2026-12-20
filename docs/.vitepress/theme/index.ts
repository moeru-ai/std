import type { Theme } from 'vitepress'
import type { Component } from 'vue'

import { NolebaseGitChangelogPlugin } from '@nolebase/vitepress-plugin-git-changelog/client'
import { NolebaseInlineLinkPreviewPlugin } from '@nolebase/vitepress-plugin-inline-link-preview/client'
// eslint-disable-next-line perfectionist/sort-imports -- nolebase.css must evaluate before theme CSS so its layer is declared before the theme's utilities layer
import TwoslashFloatingVue from '@shikijs/vitepress-twoslash/client'

import { themeContextKey, VoidZeroTheme } from '@voidzero-dev/vitepress-theme'
import { defineAsyncComponent } from 'vue'

import Layout from './Layout.vue'

import './nolebase.css'
import '@shikijs/vitepress-twoslash/style.css'
import './styles.css'

export default {
  ...VoidZeroTheme,
  enhanceApp: (ctx) => {
    ctx.app.provide(themeContextKey, {
      footerBg: '',
      logoAlt: 'Moeru Std',
      logoDark: 'https://github.com/moeru-ai.png',
      logoLight: 'https://github.com/moeru-ai.png',
      monoIcon: 'https://github.com/moeru-ai.png',
    })

    VoidZeroTheme.enhanceApp(ctx)

    ctx.app.component('Home', defineAsyncComponent(async () => import('./Home.vue') as Promise<{ default: Component }>))
    ctx.app.use(TwoslashFloatingVue)
    ctx.app.use(NolebaseGitChangelogPlugin, { commitsRelativeTime: true })
    ctx.app.use(NolebaseInlineLinkPreviewPlugin)
  },
  Layout: Layout as Component,
} satisfies Theme
