<script setup>
import { ref } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import Input from "@components/Input.vue";
import User from "@icons/User.vue";
import People from "@icons/People.vue";

const settings = useSettingsStore();
const name = ref("");
const lastname = ref("");
const gender = ref("mp_m_freemode_01");

const setGender = (value) => {
  gender.value = value;
};
const create = () => {
  if (name.value && lastname.value && gender.value)
    fetchNui("NewCharacter", {
      Name: name.value,
      Lastname: lastname.value,
      Gender: gender.value,
    });
};
</script>

<template>
  <div class="size-full flex items-center gap-40 p-32">
    <Transition name="fade-left" appear>
      <div
        v-if="settings.display"
        class="flex flex-col items-stretch gap-8 w-96 relative"
      >
        <h1 class="text-4xl font-extrabold">CRIAÇÃO DE PERSONAGEM</h1>
        <div class="space-y-5">
          <Input
            :icon="User"
            label="Nome"
            placeholder="Digite seu nome"
            v-model="name"
          />
          <Input
            :icon="User"
            label="Sobrenome"
            placeholder="Digite seu sobrenome"
            v-model="lastname"
            lastname
          />
          <div class="relative flex items-stretch gap-2 bg-from/60 rounded-lg">
            <div
              class="py-4 pl-4 flex items-center justify-center gap-1 pointer-events-none"
            >
              <People
                :class="['size-4 min-w-4', theme.grayscale ? '' : 'text-main']"
              />
              <span class="text-sm text-white/50">Gênero:</span>
            </div>
            <div class="flex-1 p-1">
              <div class="relative size-full flex items-center">
                <div
                  :class="[
                    'absolute top-0 left-0 w-1/2 h-full rounded-md transition-all',
                    [
                      theme.grayscale ? 'bg-white' : 'bg-main',
                      'mp_m_freemode_01' === gender ? '' : 'translate-x-full',
                    ],
                  ]"
                ></div>
                <p
                  :class="[
                    'h-full cursor-pointer relative flex-1 text-center flex items-center justify-center rounded-md transition-colors',
                    'mp_m_freemode_01' === gender
                      ? theme.grayscale
                        ? 'text-from'
                        : 'text-mainText'
                      : '',
                  ]"
                  @click="setGender('mp_m_freemode_01')"
                >
                  Masculino
                </p>
                <p
                  :class="[
                    'h-full cursor-pointer relative flex-1 text-center flex items-center justify-center rounded-md transition-colors',
                    'mp_f_freemode_01' === gender
                      ? theme.grayscale
                        ? 'text-from'
                        : 'text-mainText'
                      : '',
                  ]"
                  @click="setGender('mp_f_freemode_01')"
                >
                  Feminino
                </p>
              </div>
            </div>
          </div>
        </div>
        <button
          @click="create"
          class="flex items-center justify-center h-14 rounded-lg bg-accept-background transition-colors hover:bg-accept-backgroundHover"
        >
          Criar
        </button>
        <p v-if="settings.characters.length > 0" class="text-lg text-white/50">
          Já tem um personagem?
          <router-link :to="{ name: 'Select' }" class="text-white font-bold"
            >Selecionar</router-link
          >
        </p>
      </div>
    </Transition>
  </div>
</template>
