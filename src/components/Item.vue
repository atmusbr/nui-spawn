<script setup>
import { theme } from "@stores/theme";

defineProps({ title: {}, icon: {} });
</script>

<template>
  <p class="font-medium">
    <span class="font-normal text-white/50">
      <component
        :is="icon"
        :class="[
          'size-4 inline -mt-1 mr-2',
          theme.grayscale ? 'text-white/60' : 'text-main',
        ]"
      />{{ title }}:</span
    >
    {{ " " }}<slot />
  </p>
</template>
