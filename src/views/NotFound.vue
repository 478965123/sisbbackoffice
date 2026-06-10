<template>
  <div class="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
    <p class="text-6xl font-bold">404</p>
    <p class="text-lg">ไม่พบหน้าที่ต้องการ</p>
    <RouterLink to="/" class="text-primary underline text-sm">กลับหน้าหลัก</RouterLink>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>
