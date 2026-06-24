<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";

const settings = useSettingsStore();

const spawn = () => {
  fetchNui("Spawn");
};
const selectLocation = (index) => {
  if (-1 != settings.locations.findIndex((_, i) => i === index)) {
    settings.selectedLocation = index;
    fetchNui("Chosen", { Index: index + 1 });
  }
};
</script>

<template>
  <div class="size-full relative py-32 flex items-center justify-between">
    <Transition name="fade-left" appear>
      <div class="max-h-[90%] flex flex-col gap-8 pl-32">
        <h1 class="w-80 text-4xl font-extrabold">SELEÇÃO DE LOCALIZAÇÃO</h1>
        <div
          class="w-80 overflow-hidden overflow-y-auto scrollbar-hide space-y-3"
        >
          <div
            v-for="(loc, index) in settings.locations"
            :key="index"
            :class="[
              'w-full font-medium flex items-center justify-between gap-2 bg-from/60 rounded-lg py-5 px-4 transition-colors',
              settings.selectedLocation === index
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'cursor-pointer hover:bg-from/80',
            ]"
            @click="selectLocation(index)"
          >
            {{ loc.Name }}
          </div>
        </div>
      </div>
    </Transition>
    <Transition name="fade-right" appear>
      <button
        class="absolute bottom-32 right-32 w-64 flex items-center justify-center h-14 rounded-lg bg-accept-background transition-colors hover:bg-accept-backgroundHover"
        @click="spawn"
      >
        Selecionar
      </button>
    </Transition>
  </div>
</template>
