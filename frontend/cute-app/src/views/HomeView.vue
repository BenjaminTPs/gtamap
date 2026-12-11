<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

const router = useRouter();
const store = useCoupleStore();

const MOOD_MAP = {
  happy: { label: 'Heureux', emoji: '😊' },
  hug: { label: 'Câlin', emoji: '🤗' },
  proud: { label: 'Fier', emoji: '✨' },
  tired: { label: 'Fatigué', emoji: '😴' },
  sad: { label: 'Triste', emoji: '🥺' },
  angry: { label: 'Énervé', emoji: '😤' },
};

const sendingLove = ref(false);
const lovePulse = ref('');

function moodMeta(moodKey) {
  return MOOD_MAP[moodKey] || MOOD_MAP.happy;
}

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

onMounted(async () => {
  try {
    await store.fetchHome();
  } catch {
    // Géré dans store.error
  }
});

async function handleLoveClick() {
  if (sendingLove.value) return;
  sendingLove.value = true;
  try {
    const res = await store.triggerLove();
    lovePulse.value = `❤️ Je t'aime envoyé par ${res.sender_name}`;
    setTimeout(() => {
      lovePulse.value = '';
    }, 2500);
  } finally {
    sendingLove.value = false;
  }
}

function handleSwitchUser() {
  store.logout();
  router.push('/login');
}
</script>

<template>
  <div class="space-y-4">
    <!-- En-tête -->
    <header class="flex items-center justify-between pt-1">
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-stone-800">
          {{ store.config.app_title }}
        </h1>
        <p class="text-xs text-stone-500">
          Profil actif :
          <span class="font-semibold text-rose-600">
            {{ store.currentUser?.display_name || store.activeSlug }}
          </span>
        </p>
      </div>

      <button
        type="button"
        @click="handleSwitchUser"
        class="text-xs font-medium px-3.5 py-1.5 rounded-full bg-white text-stone-600 border border-rose-100 hover:bg-rose-50 transition cursor-pointer"
      >
        Changer
      </button>
    </header>

    <p
      v-if="store.error"
      class="text-sm text-rose-700 bg-rose-100 border border-rose-200 px-4 py-3 rounded-2xl"
    >
      {{ store.error }}
    </p>

    <!-- Humeur actuelle du partenaire -->
    <section v-if="store.partnerUser" class="home-card space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="home-section-label">
          Humeur de {{ store.partnerUser.display_name }}
        </span>
        <span v-if="store.partnerUser.mood_updated_at" class="text-[11px] text-stone-400">
          {{ formatDateTime(store.partnerUser.mood_updated_at) }}
        </span>
      </div>

      <div class="flex items-center gap-3.5 rounded-2xl bg-rose-50/70 p-3.5 border border-rose-100/70">
        <span class="text-3xl leading-none">{{ moodMeta(store.partnerUser.mood).emoji }}</span>
        <div class="min-w-0">
          <p class="font-bold text-stone-800 text-sm">
            {{ moodMeta(store.partnerUser.mood).label }}
          </p>
          <p v-if="store.partnerUser.mood_note" class="text-xs text-stone-600 mt-0.5 break-words">
            « {{ store.partnerUser.mood_note }} »
          </p>
        </div>
      </div>
    </section>

    <!-- Rappel compact de mon humeur actuelle -->
    <section v-if="store.currentUser" class="home-card flex items-center justify-between gap-3 py-3.5">
      <div class="flex items-center gap-3 min-w-0">
        <span class="text-2xl leading-none">{{ moodMeta(store.currentUser.mood).emoji }}</span>
        <div class="min-w-0">
          <p class="text-xs text-stone-400">Mon humeur actuelle</p>
          <p class="text-sm font-semibold text-stone-800 truncate">
            {{ moodMeta(store.currentUser.mood).label }}
            <span v-if="store.currentUser.mood_note" class="font-normal text-stone-500">
              — « {{ store.currentUser.mood_note }} »
            </span>
          </p>
        </div>
      </div>

      <RouterLink
        to="/us"
        class="shrink-0 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-100"
      >
        Modifier
      </RouterLink>
    </section>

    <!-- Envoi des Je t'aime -->
    <section class="home-card text-center space-y-3">
      <button
        type="button"
        :disabled="sendingLove"
        @click="handleLoveClick"
        class="love-btn"
      >
        {{ sendingLove ? 'Envoi...' : '❤️ Je t’aime' }}
      </button>

      <div class="min-h-[1.25rem] flex items-center justify-center">
        <p v-if="lovePulse" class="love-toast text-sm font-bold text-rose-600">
          {{ lovePulse }}
        </p>
      </div>

      <div class="pt-2 border-t border-rose-100 text-xs text-stone-500 flex items-center justify-between">
        <span v-if="store.love.last">
          Dernier : <strong class="text-stone-700">{{ store.love.last.sender_name }}</strong>
          ({{ formatDateTime(store.love.last.created_at) }})
        </span>
        <span v-else>Aucun envoi récent</span>
        <span>
          Total : <strong class="text-rose-600">{{ store.love.total }}</strong>
        </span>
      </div>
    </section>
  </div>
</template>