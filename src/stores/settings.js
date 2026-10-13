import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const slotPrice = ref(0);
  const gemstone = ref(0);
  const slots = ref(0);
  const locations = ref([]);
  const characters = ref([]);
  const selectedLocation = ref(0);
  const selectedCharacter = ref(0);
  const transitioning = ref(false);
  const character = computed(
    () => characters.value[selectedCharacter.value] || null,
  );
  const location = computed(
    () => locations.value[selectedLocation.value] || null,
  );

  return {
    display,
    slotPrice,
    gemstone,
    slots,
    locations,
    characters,
    selectedLocation,
    selectedCharacter,
    transitioning,
    character,
    location,
  };
});
