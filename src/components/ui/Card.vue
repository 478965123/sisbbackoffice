<template>
  <div :class="cn('rounded-lg border bg-white text-gray-900 shadow-sm', $attrs.class as string)" v-bind="{ ...$attrs, class: undefined }">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { cn } from '@/lib/utils'
defineOptions({ inheritAttrs: false })
</script>
