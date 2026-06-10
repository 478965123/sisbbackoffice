<template>
  <div :class="cn('p-6 pt-0', $attrs.class as string)" v-bind="{ ...$attrs, class: undefined }">
    <slot />
  </div>
</template>
<script setup lang="ts">
import { cn } from '@/lib/utils'
defineOptions({ inheritAttrs: false })
</script>
