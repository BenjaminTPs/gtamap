<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

const router = useRouter();
const store = useCoupleStore();

const pin = ref('');
const profiles = ref([]);
const step = ref('pin');
const errorMsg = ref('');
const submitting = ref(false);

async function handlePinSubmit() {
  errorMsg.value = '';
  submitting.value = true;
  try {
    const list = await store.verifyPin(pin.value.trim());
    profiles.value = list;
    step.value = 'profile';
  } catch (err) {
    errorMsg.value = err.message || 'Code PIN invalide';
  } finally {
    submitting.value = false;
  }
}

function selectProfile(slug) {
  store.setActiveUser(slug);
  router.push('/');
}
</script>

<template>
  <section class="min-h-[78vh] flex flex-col justify-center">
    <div class="journal-sheet space-y-5">
      <div class="border-b-[3px] border-double border-[#231f1a] pb-4">
        <span class="journal-stamp">Accès privé</span>
        <h1 class="text-3xl font-serif font-black text-[#1f1b16] mt-2">
          Carnet de bord <br> des 🥝
        </h1>
        <p class="font-mono text-xs text-[#5c5142] mt-1">
          {{ step === 'pin' ? 'Saisir le code du couple' : 'Sélectionner un profil' }}
        </p>
      </div>

      <form v-if="step === 'pin'" @submit.prevent="handlePinSubmit" class="space-y-4">
        <input
          v-model="pin"
          type="password"
          inputmode="numeric"
          autocomplete="current-password"
          placeholder="••••"
          class="journal-input text-center text-lg tracking-[0.4em] font-mono"
          required
        />

        <p v-if="errorMsg" class="font-mono text-xs text-[#8b2626] text-center">
          {{ errorMsg }}
        </p>

        <button type="submit" :disabled="submitting" class="journal-btn-dark">
          {{ submitting ? 'Vérification...' : 'Ouvrir le carnet' }}
        </button>
      </form>

      <div v-else class="space-y-2.5">
        <button
          v-for="user in profiles"
          :key="user.slug"
          type="button"
          @click="selectProfile(user.slug)"
          class="w-full py-3.5 px-4 border-2 border-[#231f1a] bg-[#fbf6eb] hover:bg-[#e7dcc5] text-left flex items-center justify-between transition cursor-pointer"
        >
          <span class="font-serif text-lg font-bold text-[#1f1b16]">
            {{ user.display_name }}
          </span>
          <span class="font-mono text-xs font-bold uppercase tracking-wider text-[#8b2626]">
            Entrer →
          </span>
        </button>

        <button
          type="button"
          @click="step = 'pin'; errorMsg = ''"
          class="w-full pt-2 font-mono text-[11px] underline underline-offset-4 text-[#5c5142] hover:text-[#1f1b16] cursor-pointer"
        >
          Changer de code PIN
        </button>
      </div>
    </div>
  </section>
</template>