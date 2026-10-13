<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { formatNumber as money } from "@utils/formatNumber";
import Dialog from "@components/Dialog.vue";
import Toasts from "@components/Toasts.vue";
import Scribble from "@icons/Scribble.vue";
import Gemstone from "@icons/Gemstone.vue";
import Face from "@icons/Face.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();
const pedPrice = ref(0);
const requesting = ref(false);
const showDialog = ref(false);

const applyConfig = (payload = {}) => {
  const { SlotPrice, Slots, Gemstone, Characters } = payload;
  settings.slots = Slots ?? 0;
  settings.gemstone = Gemstone ?? 0;
  settings.characters = Array.isArray(Characters) ? Characters : [];
  settings.slotPrice = SlotPrice ?? 0;
  settings.selectedCharacter = 0;
  settings.transitioning = true;
  settings.selectedLocation = 0;
  settings.locations = [];
  settings.display = true;
  showDialog.value = false;
  requesting.value = false;
  router.push({ name: "Select" });
};

const setDialog = (value) => {
  showDialog.value = value;
};
const requestPed = () => {
  if (settings.character && !requesting.value) {
    if (settings.gemstone < pedPrice.value)
      return (
        notify({
          type: "amarelo",
          title: "Atenção",
          text: "Diamantes insuficientes.",
        }),
        void setDialog(false)
      );
    requesting.value = true;
    fetchNui("Request", { Passport: settings.character.Passport })
      .then((res) => {
        if (!res) return;
        settings.gemstone -= pedPrice.value;
        const c = settings.characters[settings.selectedCharacter];
        if (c) c.Ped = res;
      })
      .finally(() => {
        requesting.value = false;
        setDialog(false);
      });
  }
};

useNuiEvent("Request", (e) => {
  pedPrice.value = e;
  setDialog(true);
});
useNuiEvent("Config", applyConfig);
useNuiEvent("Transition", (payload) => {
  settings.transitioning = Boolean(payload?.Busy);
});
useNuiEvent("Notify", (e) => {
  const { Title, Message, Type } = e;
  notify({ type: Type, title: Title, text: Message });
});
useNuiEvent("Location", (e) => {
  router.push({ name: "Location" });
  settings.locations = e;
  settings.display = true;
});
useNuiEvent("Close", () => {
  settings.display = false;
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      grayscaleCheck: true,
      hover: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    currency: { variable: "currency", default: "$" },
    "accept-letter": { rgb: true, default: "#dcffe9" },
    "accept-background": { rgb: true, hover: true, default: "#3fa466" },
    "reject-letter": { rgb: true, default: "#ffe8e8" },
    "reject-background": { rgb: true, hover: true, default: "#ad4443" },
  });
  fetchNui("Config")
    .then((res) => {
      if (res) applyConfig(res);
    })
    .finally(() => (settings.display = true));
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="settings.display"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Transition name="fade">
      <div
        v-if="settings.display && 'Select' === route.name"
        class="absolute z-0 top-0 right-0 size-full bg-default-inverted pointer-events-none"
      >
        <div class="opacity-50">
          <Scribble
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Scribble
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Dialog
      :show="showDialog"
      @close="setDialog(false)"
      @confirm="requestPed"
      :icon="Face"
      title="Ped personalizado"
      confirm-text="Confirmar"
      :loading="requesting"
    >
      <p class="text-center text-white/50">
        Deseja liberar o ped personalizado por
        <span class="font-medium text-white">
          <Gemstone class="size-4 inline -mt-1 mr-1" />{{
            money(pedPrice)
          }}</span
        >?
      </p>
    </Dialog>
    <router-view #default="{ Component }">
      <Transition name="fade" mode="out-in">
        <component
          :is="Component"
          v-if="settings.display"
          class="relative z-10 !duration-200"
        />
      </Transition>
    </router-view>
    <Toasts />
  </div>
</template>
