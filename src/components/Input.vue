<script setup>
import { ref, watch } from "vue";
import { theme } from "@stores/theme";

const props = defineProps({
  icon: {},
  label: {},
  placeholder: {},
  modelValue: {},
  lastname: { type: Boolean },
});
const emit = defineEmits(["update:modelValue"]);

const value = ref(props.modelValue);
watch(value, (v) => {
  emit("update:modelValue", v);
});
</script>

<template>
  <div class="flex items-stretch gap-2 relative bg-from/60 rounded-lg">
    <label
      class="py-4 pl-4 flex items-center justify-center gap-1 pointer-events-none"
    >
      <component
        :is="icon"
        :class="['size-4 min-w-4', theme.grayscale ? '' : 'text-main']"
      />
      <span class="text-sm text-white/50">{{ label }}:</span>
    </label>
    <input
      type="text"
      :placeholder="placeholder"
      class="flex-1 bg-transparent flex items-center py-4 pr-4 placeholder:text-white/50"
      v-model="value"
    />
  </div>
</template>
