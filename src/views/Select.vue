<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { formatNumber as money } from "@utils/formatNumber";
import Dialog from "@components/Dialog.vue";
import Item from "@components/Item.vue";
import Gemstone from "@icons/Gemstone.vue";
import Plus from "@icons/Plus.vue";
import Lock from "@icons/Lock.vue";
import LockOpen from "@icons/LockOpen.vue";
import Blood from "@icons/Blood.vue";
import Bank from "@icons/Bank.vue";
import Timer from "@icons/Timer.vue";
import CalendarClock from "@icons/CalendarClock.vue";
import Calendar from "@icons/Calendar.vue";
import Face from "@icons/Face.vue";

const router = useRouter();
const settings = useSettingsStore();
const buying = ref(false);
const showDialog = ref(false);
const switching = ref(false);
const isLocked = () => switching.value || settings.transitioning;

const setDialog = (value) => {
  if (isLocked()) return;
  showDialog.value = value;
};
const buySlot = () => {
  if (settings.gemstone < settings.slotPrice || buying.value) return;
  buying.value = true;
  fetchNui("PurchaseSlot")
    .then((res) => {
      if (res) {
        settings.gemstone -= settings.slotPrice;
        settings.slots += 1;
      }
    })
    .finally(() => {
      buying.value = false;
      setDialog(false);
    });
};
const goCreate = () => {
  if (isLocked()) return;
  router.push({ name: "Create" });
};
const choose = () => {
	if (isLocked()) return;
  if (settings.character)
    fetchNui("CharacterChosen", { Passport: settings.character.Passport });
};
const selectCharacter = async (index) => {
  if (
    isLocked() ||
    !settings.characters[index] ||
    settings.selectedCharacter === index
  ) return;

  const previousIndex = settings.selectedCharacter;
  const selected = settings.characters[index];
  settings.selectedCharacter = index;
  switching.value = true;
  try {
    const response = await fetchNui("SwitchCharacter", {
      Passport: selected.Passport,
    });
    if (!response) settings.selectedCharacter = previousIndex;
  } finally {
    switching.value = false;
  }
};

const format = (value) => {
  const d = new Date(1000 * value);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const playing = (value) =>
  `${Math.floor(value / 3600)}h ${Math.floor((value % 3600) / 60)}m`;
const isExpired = (value) => value < Date.now() / 1000;

onMounted(() => {
  if (0 == settings.characters.length) router.push({ name: "Create" });
});
</script>

<template>
  <div class="size-full overflow-hidden flex flex-col justify-center py-32">
    <Transition name="fade-right" appear>
      <div
        class="absolute top-[10%] right-32 -translate-y-full flex items-center gap-2.5"
      >
        <Gemstone class="size-5 min-w-5 min-h-5 text-white/75" />
        <div
          class="text-sm font-medium h-[1.625rem] bg-white/20 px-2.5 rounded flex items-center uppercase tracking-widest whitespace-nowrap"
        >
          {{ money(settings.gemstone) }}
        </div>
      </div>
    </Transition>
    <div
      class="w-full max-h-full flex flex-col items-stretch justify-center gap-8 relative"
    >
      <div class="flex items-end justify-between px-32">
        <Transition name="fade-left" appear>
          <h1 v-if="settings.display" class="w-80 text-4xl font-extrabold">
            SELEÇÃO DE PERSONAGEM
          </h1>
        </Transition>
        <Transition name="fade-right" appear>
          <div v-if="settings.display" class="w-80">
            <p class="w-full text-right text-white/50 text-2xl leading-3">
              #{{ settings.character?.Passport || "" }}
            </p>
            <h3 class="w-full text-right font-extrabold text-4xl">
              {{ settings.character?.Name || "" }}
            </h3>
          </div>
        </Transition>
      </div>
      <div
        class="flex-1 overflow-hidden flex items-stretch justify-between px-32"
      >
        <Transition name="fade-left" appear>
          <div
            v-if="settings.display"
            class="w-80 h-full pt-3 overflow-hidden overflow-y-auto scrollbar-hide flex flex-col items-stretch gap-3"
          >
            <div
              v-for="slot in Math.max(5, settings.characters.length)"
              :key="slot"
              class="relative w-full"
            >
              <div
                v-if="settings.characters[slot - 1]"
                :class="[
                  'w-full font-medium flex items-center justify-between gap-2 bg-from/60 rounded-lg py-5 px-4 transition-colors',
    isLocked() ? 'pointer-events-none opacity-60' : '',
                  settings.selectedCharacter === slot - 1
                    ? theme.grayscale
                      ? 'bg-white text-from'
                      : 'bg-main text-mainText'
                    : 'cursor-pointer hover:bg-from/80',
                ]"
                @click="selectCharacter(slot - 1)"
              >
                <p>{{ settings.characters[slot - 1]?.Name }}</p>
                <p class="opacity-50">
                  #{{ settings.characters[slot - 1]?.Passport }}
                </p>
              </div>
              <div
                v-else-if="slot <= settings.slots"
                :class="[
                  'w-full font-medium flex items-center justify-between gap-2 bg-from/40 rounded-lg py-5 px-4 transition cursor-pointer hover:bg-from/80',
                  isLocked() ? 'pointer-events-none opacity-60' : '',
                ]"
                @click="goCreate"
              >
                <p>Criar um novo personagem</p>
                <Plus
                  :class="[
                    'size-5',
                    theme.grayscale ? 'text-white/60' : 'text-main',
                  ]"
                />
              </div>
              <div
                v-else
                class="w-full flex items-center justify-between gap-2 bg-from/40 rounded-lg py-5 px-4 group transition cursor-pointer hover:bg-from/80"
                @click="setDialog(true)"
              >
                <div class="flex-1 relative text-white/50">
                  <p
                    class="absolute top-0 left-0 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    Comprar slot extra
                  </p>
                  <p class="transition-opacity group-hover:opacity-0"
                    >Slot bloqueado</p
                  >
                </div>
                <div class="relative text-white/50">
                  <LockOpen
                    class="size-5 min-w-5 absolute top-0 left-0 opacity-0 transition-opacity group-hover:opacity-100"
                  />
                  <Lock
                    class="size-5 min-w-5 transition-opacity group-hover:opacity-0"
                  />
                </div>
              </div>
            </div>
            <div v-if="settings.characters.length >= 5" class="relative w-full">
              <div
                v-if="settings.characters.length < settings.slots"
                :class="[
                  'w-full font-medium flex items-center justify-between gap-2 bg-from/40 rounded-lg py-5 px-4 transition cursor-pointer hover:bg-from/80',
                  isLocked() ? 'pointer-events-none opacity-60' : '',
                ]"
                @click="goCreate"
              >
                <p>Criar um novo personagem</p>
                <Plus
                  :class="[
                    'size-5',
                    theme.grayscale ? 'text-white/60' : 'text-main',
                  ]"
                />
              </div>
              <div
                v-else
                class="w-full flex items-center justify-between gap-2 bg-from/40 rounded-lg py-5 px-4 group transition cursor-pointer hover:bg-from/80"
                @click="setDialog(true)"
              >
                <div class="flex-1 relative text-white/50">
                  <p
                    class="absolute top-0 left-0 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    Comprar slot extra
                  </p>
                  <p class="transition-opacity group-hover:opacity-0"
                    >Slot bloqueado</p
                  >
                </div>
                <div class="relative text-white/50">
                  <LockOpen
                    class="size-5 min-w-5 absolute top-0 left-0 opacity-0 transition-opacity group-hover:opacity-100"
                  />
                  <Lock
                    class="size-5 min-w-5 transition-opacity group-hover:opacity-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </Transition>
        <Transition name="fade-right" appear>
          <div
            v-if="settings.display"
            class="flex flex-col items-stretch w-80 pt-3 relative"
          >
            <div class="bg-from/60 rounded-lg p-4 space-y-2">
              <Item title="Tipo sanguíneo" :icon="Blood">{{
                settings.character?.Blood || ""
              }}</Item>
              <Item title="Banco" :icon="Bank"
                >{{ theme.currency
                }}{{ money(settings.character?.Bank || 0) }}</Item
              >
              <Item title="Tempo jogado" :icon="Timer">{{
                playing(settings.character?.Playing || 0)
              }}</Item>
              <Item title="Último login" :icon="CalendarClock">{{
                format(settings.character?.LastLogin || 0)
              }}</Item>
              <Item title="Criado em" :icon="Calendar">{{
                format(settings.character?.CreatedAt || 0)
              }}</Item>
            </div>
            <div
              v-if="settings.character?.Ped"
              class="mt-2 bg-from/60 rounded-lg p-4 space-y-2"
            >
              <Item
                :title="
                  isExpired(settings.character?.Ped || 0) ? 'Ped' : 'Ped até'
                "
                :icon="Face"
                >{{
                  isExpired(settings.character?.Ped || 0)
                    ? "Expirado"
                    : format(settings.character?.Ped || 0)
                }}</Item
              >
            </div>
            <button
              class="mt-auto ml-auto w-56 flex items-center justify-center h-14 rounded-lg bg-accept-background transition-colors hover:bg-accept-backgroundHover disabled:opacity-60 disabled:cursor-not-allowed"
              :disabled="isLocked()"
              @click="choose"
            >
              Selecionar
            </button>
          </div>
        </Transition>
      </div>
    </div>
    <Dialog
      :show="showDialog"
      @close="setDialog(false)"
      @confirm="buySlot"
      :icon="LockOpen"
      title="Comprar slot extra"
      confirm-text="Confirmar"
      :loading="buying"
    >
      <p class="text-center text-white/50">
        Deseja confirmar a compra de um slot extra por
        <span class="font-medium text-white">
          <Gemstone class="size-4 inline -mt-1 mr-1" />{{
            money(settings.slotPrice)
          }}</span
        >?
      </p>
    </Dialog>
  </div>
</template>
