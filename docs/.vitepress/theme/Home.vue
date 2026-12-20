<script setup lang="ts">
import VPHomeFeatures from '@voidzero-dev/vitepress-theme/src/components/vitepress-default/VPHomeFeatures.vue'
import VPHomeHero from '@voidzero-dev/vitepress-theme/src/components/vitepress-default/VPHomeHero.vue'

import { layoutInfoInjectionKey as layoutInfoInjectionKeyDeep } from '@voidzero-dev/vitepress-theme/src/composables/vitepress-default/layout'
import { layoutInfoInjectionKey } from '@vp-composables/layout'
import { computed, provide } from 'vue'

const layoutInfo = {
  heroImageSlotExists: computed(() => false),
}
provide(layoutInfoInjectionKey, layoutInfo)
if (layoutInfoInjectionKeyDeep !== layoutInfoInjectionKey)
  provide(layoutInfoInjectionKeyDeep, layoutInfo)
</script>

<template>
  <div class="VPHome">
    <VPHomeHero />
    <VPHomeFeatures />
  </div>
</template>
