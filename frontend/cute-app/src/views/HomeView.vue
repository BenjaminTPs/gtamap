<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

const router = useRouter();
const store = useCoupleStore();

const MOOD_MAP = {
  happy: { label: 'Heureux', emoji: '😊' },
  love: { label: 'Amoureux(se)', emoji: '😍' },
  proud: { label: 'Fier', emoji: '✨' },
  tired: { label: 'Fatigué', emoji: '😴' },
  sad: { label: 'Triste', emoji: '🥺' },
  motivated: { label: 'Motivé(e)', emoji: '⚡' },
  nostalgic: { label: 'Nostalgique', emoji: '🥹' },
  stressed: { label: 'Stréssé(e)', emoji: '🌪️' },
  missing: { label: 'En manque', emoji: '💌' },
  hungry: { label: 'Affamé(e)', emoji: '🥐' },
  sick: { label: 'Malade', emoji: '🍵' },
  angry: { label: 'Énervé', emoji: '😤' },
};

const sendingLove = ref(false);
const lovePulse = ref('');

const sendingGoodnight = ref(false);
const goodnightPulse = ref('');

const todayLabel = computed(() =>
  new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
);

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
    lovePulse.value = `Envoyé par ${res.sender_name} ♥`;
    setTimeout(() => {
      lovePulse.value = '';
    }, 2500);
  } finally {
    sendingLove.value = false;
  }
}

async function handleGoodnightClick() {
  if (sendingGoodnight.value) return;
  sendingGoodnight.value = true;
  try {
    const res = await store.triggerGoodnight();
    goodnightPulse.value = `Bonne nuit souhaitée par ${res.sender_name} 🌙`;
    setTimeout(() => {
      goodnightPulse.value = '';
    }, 2500);
  } finally {
    sendingGoodnight.value = false;
  }
}

function handleSwitchUser() {
  store.logout();
  router.push('/login');
}
</script>

<template>
  <div class="space-y-5">
    <!-- En-tête éditorial façon une de carnet -->
    <header class="border-b-[1.5px] border-stone-800 pb-3 flex items-end justify-between gap-3">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-widest text-stone-500">
          {{ todayLabel }}
        </p>
        <h1 class="text-3xl font-serif italic font-bold tracking-tight text-stone-900 mt-0.5">
          {{ store.config.app_title }}
        </h1>
      </div>

      <div class="text-right shrink-0">
        <p class="font-mono text-[11px] text-stone-600">
          {{ store.currentUser?.display_name || store.activeSlug }}
        </p>
        <button
          type="button"
          @click="handleSwitchUser"
          class="font-mono text-[11px] underline underline-offset-4 text-stone-500 hover:text-stone-900 cursor-pointer"
        >
          changer
        </button>
      </div>
    </header>

    <p
      v-if="store.error"
      class="font-mono text-xs text-rose-900 bg-rose-100 border border-rose-800 px-3.5 py-2.5"
    >
      {{ store.error }}
    </p>

    <!-- Fiche d'humeur du partenaire -->
    <section v-if="store.partnerUser" class="journal-sheet">
      <div class="flex items-center justify-between gap-2 mb-3">
        <span class="journal-stamp">État de {{ store.partnerUser.display_name }}</span>
        <span v-if="store.partnerUser.mood_updated_at" class="font-mono text-[11px] text-stone-400">
          {{ formatDateTime(store.partnerUser.mood_updated_at) }}
        </span>
      </div>

      <div class="flex items-start gap-4">
        <span class="text-4xl leading-none pt-0.5">
          {{ moodMeta(store.partnerUser.mood).emoji }}
        </span>
        <div class="min-w-0 flex-1">
          <p class="font-serif text-xl font-bold text-stone-900">
            {{ moodMeta(store.partnerUser.mood).label }}
          </p>
          <p
            v-if="store.partnerUser.mood_note"
            class="mt-1.5 font-serif italic text-sm text-stone-700 leading-relaxed break-words"
          >
            « {{ store.partnerUser.mood_note }} »
          </p>
          <p v-else class="mt-1 font-mono text-xs text-stone-400">
            Aucun mot laissé aujourd’hui.
          </p>
        </div>
      </div>

      <div class="journal-divider" />

      <!-- Rappel discret de ma propre humeur -->
      <div v-if="store.currentUser" class="flex items-center justify-between gap-2 text-xs">
        <p class="text-stone-600 truncate">
          <span class="font-mono uppercase text-[10px] text-stone-400 mr-1.5">Moi :</span>
          <span>{{ moodMeta(store.currentUser.mood).emoji }} {{ moodMeta(store.currentUser.mood).label }}</span>
          <span v-if="store.currentUser.mood_note" class="italic text-stone-500">
            — {{ store.currentUser.mood_note }}
          </span>
        </p>
        <RouterLink
          to="/us"
          class="font-mono text-[11px] uppercase tracking-wider shrink-0 underline underline-offset-4 text-stone-800 hover:text-rose-600"
        >
          éditer
        </RouterLink>
      </div>
    </section>

    <!-- Tuile 1 : Signal Je t'aime -->
    <section class="journal-sheet space-y-4">
      <div class="flex items-center justify-between">
        <span class="journal-stamp">Rappel quotidien</span>
        <span class="font-mono text-xs text-stone-500">
          n° {{ store.love.total }}
        </span>
      </div>

      <button
        type="button"
        :disabled="sendingLove"
        @click="handleLoveClick"
        class="love-trigger"
      >
        {{ sendingLove ? 'Envoi en cours...' : '♥ Envoyer un Je t’aime' }}
      </button>

      <div class="min-h-[1.5rem] flex items-center justify-center">
        <p
          v-if="lovePulse"
          class="love-note-pop font-serif italic font-bold text-base text-rose-600"
        >
          {{ lovePulse }}
        </p>
      </div>

      <p
        v-if="store.love.last"
        class="border-t border-stone-200 pt-2.5 font-mono text-[11px] text-stone-500 flex items-center justify-between"
      >
        <span>Dernier : {{ store.love.last.sender_name }}</span>
        <span>{{ formatDateTime(store.love.last.created_at) }}</span>
      </p>
    </section>

    <!-- Tuile 2 : Signal Bonne nuit -->
    <section class="journal-sheet space-y-4">
      <div class="flex items-center justify-between">
        <span class="journal-stamp">Faut y penser</span>
      </div>

      <button
        type="button"
        :disabled="sendingGoodnight"
        @click="handleGoodnightClick"
        class="goodnight-trigger"
      >
        {{ sendingGoodnight ? 'Envoi en cours...' : '🌙 Dire bonne nuit' }}
      </button>

      <div class="min-h-[1.5rem] flex items-center justify-center">
        <p
          v-if="goodnightPulse"
          class="love-note-pop font-serif italic font-bold text-base text-indigo-950"
        >
          {{ goodnightPulse }}
        </p>
      </div>

      <p
        v-if="store.goodnight?.last"
        class="border-t border-stone-200 pt-2.5 font-mono text-[11px] text-stone-500 flex items-center justify-between"
      >
        <span>Dernier : {{ store.goodnight.last.sender_name }}</span>
        <span>{{ formatDateTime(store.goodnight.last.created_at) }}</span>
      </p>
    </section>
  </div>
</template>