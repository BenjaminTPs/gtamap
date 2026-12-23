<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';
import PushButton from '../components/PushButton.vue';

const COOLDOWN_SECONDS = 10;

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

const cooldownRemaining = ref(0);

let lovePulseTimer = null;
let goodnightPulseTimer = null;
let cooldownInterval = null;

const signalsLocked = computed(
  () => sendingLove.value || sendingGoodnight.value || cooldownRemaining.value > 0
);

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

function startSignalsCooldown(seconds = COOLDOWN_SECONDS) {
  clearInterval(cooldownInterval);
  cooldownRemaining.value = seconds;

  cooldownInterval = setInterval(() => {
    if (cooldownRemaining.value <= 1) {
      cooldownRemaining.value = 0;
      clearInterval(cooldownInterval);
      cooldownInterval = null;
      return;
    }
    cooldownRemaining.value -= 1;
  }, 1000);
}

onMounted(async () => {
  try {
    await store.fetchHome();
  } catch {
    // Géré dans store.error
  }
});

onBeforeUnmount(() => {
  clearTimeout(lovePulseTimer);
  clearTimeout(goodnightPulseTimer);
  clearInterval(cooldownInterval);
});

async function handleLoveClick() {
  if (signalsLocked.value) return;
  sendingLove.value = true;
  store.error = '';
  try {
    const res = await store.triggerLove();
    if (!res) return;

    startSignalsCooldown();

    clearTimeout(lovePulseTimer);
    lovePulse.value = `Envoyé par ${res.sender_name} ♥`;
    lovePulseTimer = setTimeout(() => {
      lovePulse.value = '';
    }, 2500);
  } catch (err) {
    store.error = err.message || 'Erreur lors de l’envoi du Je t’aime';
  } finally {
    sendingLove.value = false;
  }
}

async function handleGoodnightClick() {
  if (signalsLocked.value) return;
  sendingGoodnight.value = true;
  store.error = '';
  try {
    const res = await store.triggerGoodnight();
    if (!res) return;

    startSignalsCooldown();

    clearTimeout(goodnightPulseTimer);
    goodnightPulse.value = `Bonne nuit souhaitée par ${res.sender_name} 🌙`;
    goodnightPulseTimer = setTimeout(() => {
      goodnightPulse.value = '';
    }, 2500);
  } catch (err) {
    store.error = err.message || 'Erreur lors de l’envoi du bonne nuit';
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
    <!-- En-tête éditorial façon une de gazette -->
    <header class="gazette-masthead flex items-end justify-between gap-3">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-widest text-[#5c5142] flex items-center gap-2">
          <span>{{ todayLabel }}</span>
          <span
            class="inline-block w-2 h-2 rounded-full border border-[#231f1a]"
            :class="store.socketConnected ? 'bg-[#3f6236]' : 'bg-[#bfb49f]'"
            :title="store.socketConnected ? 'Synchronisé en direct' : 'Hors ligne'"
          />
        </p>
        <h1 class="text-3xl font-serif font-black tracking-tight text-[#1f1b16] mt-0.5">
          {{ store.config.app_title }}
        </h1>
      </div>

      <div class="text-right shrink-0 border-l border-[#231f1a]/40 pl-3 flex flex-col items-end gap-1">
        <PushButton
          compact
          :auth-token="store.token || ''"
          :user-id="store.currentUser?.id || null"
        />
        <p class="font-mono text-[11px] font-bold text-[#3b332a] leading-tight">
          {{ store.currentUser?.display_name || store.activeSlug }}
        </p>
        <button
          type="button"
          @click="handleSwitchUser"
          class="font-mono text-[11px] underline underline-offset-4 text-[#5c5142] hover:text-[#1f1b16] cursor-pointer leading-none"
        >
          changer
        </button>
      </div>
    </header>

    <p
      v-if="store.error"
      class="font-mono text-xs text-[#6e1b1b] bg-[#f3d9d6] border-2 border-[#6e1b1b] px-3.5 py-2.5"
    >
      {{ store.error }}
    </p>

    <!-- Fiche d'humeur du partenaire -->
    <section v-if="store.partnerUser" class="journal-sheet">
      <div class="flex items-center justify-between gap-2 mb-3">
        <span class="journal-stamp">État de {{ store.partnerUser.display_name }}</span>
        <span v-if="store.partnerUser.mood_updated_at" class="font-mono text-[11px] text-[#6b5e4c]">
          {{ formatDateTime(store.partnerUser.mood_updated_at) }}
        </span>
      </div>

      <div class="flex items-start gap-4">
        <span class="text-4xl leading-none pt-0.5">
          {{ moodMeta(store.partnerUser.mood).emoji }}
        </span>
        <div class="min-w-0 flex-1">
          <p class="font-serif text-xl font-bold text-[#1f1b16] uppercase tracking-wide">
            {{ moodMeta(store.partnerUser.mood).label }}
          </p>
          <p
            v-if="store.partnerUser.mood_note"
            class="mt-1.5 font-serif italic text-sm text-[#3b332a] leading-relaxed break-words"
          >
            « {{ store.partnerUser.mood_note }} »
          </p>
          <p v-else class="mt-1 font-mono text-xs text-[#7c705e]">
            Aucun mot laissé aujourd’hui.
          </p>
        </div>
      </div>

      <div class="journal-divider" />

      <!-- Rappel discret de ma propre humeur -->
      <div v-if="store.currentUser" class="flex items-center justify-between gap-2 text-xs">
        <p class="text-[#3b332a] truncate">
          <span class="font-mono uppercase text-[10px] font-bold text-[#6b5e4c] mr-1.5">Moi :</span>
          <span>{{ moodMeta(store.currentUser.mood).emoji }} {{ moodMeta(store.currentUser.mood).label }}</span>
          <span v-if="store.currentUser.mood_note" class="italic text-[#5c5142]">
            — {{ store.currentUser.mood_note }}
          </span>
        </p>
        <RouterLink
          to="/us"
          class="font-mono text-[11px] uppercase tracking-wider shrink-0 underline underline-offset-4 text-[#1f1b16] hover:text-[#8b2626]"
        >
          éditer
        </RouterLink>
      </div>
    </section>

    <!-- Tuile 1 : Signal Je t'aime -->
    <section class="journal-sheet space-y-4">
      <div class="flex items-center justify-between">
        <span class="journal-stamp">Rappel quotidien</span>
        <span class="font-mono text-xs font-bold text-[#5c5142]">
          n° {{ store.love.total }}
        </span>
      </div>

      <button
        type="button"
        :disabled="signalsLocked"
        @click="handleLoveClick"
        class="love-trigger disabled:cursor-not-allowed"
      >
        <template v-if="sendingLove">Envoi en cours...</template>
        <template v-else-if="cooldownRemaining > 0">
          ♥ Envoyer un Je t’aime ({{ cooldownRemaining }}s)
        </template>
        <template v-else>♥ Envoyer un Je t’aime</template>
      </button>

      <div class="min-h-[1.5rem] flex items-center justify-center">
        <p
          v-if="lovePulse"
          class="love-note-pop font-serif italic font-bold text-base text-[#8b2626]"
        >
          {{ lovePulse }}
        </p>
      </div>

      <p
        v-if="store.love.last"
        class="border-t border-dashed border-[#231f1a]/40 pt-2.5 font-mono text-[11px] text-[#5c5142] flex items-center justify-between"
      >
        <span>Dernier : {{ store.love.last.sender_name }}</span>
        <span>{{ formatDateTime(store.love.last.created_at) }}</span>
      </p>
    </section>

    <!-- Tuile 2 : Signal Bonne nuit -->
    <section class="journal-sheet space-y-4">
      <div class="flex items-center justify-between">
        <span class="journal-stamp">Faut pas oublier...</span>
      </div>

      <button
        type="button"
        :disabled="signalsLocked"
        @click="handleGoodnightClick"
        class="goodnight-trigger disabled:cursor-not-allowed"
      >
        <template v-if="sendingGoodnight">Envoi en cours...</template>
        <template v-else-if="cooldownRemaining > 0">
          🌙 Dire bonne nuit ({{ cooldownRemaining }}s)
        </template>
        <template v-else>🌙 Dire bonne nuit</template>
      </button>

      <div class="min-h-[1.5rem] flex items-center justify-center">
        <p
          v-if="goodnightPulse"
          class="love-note-pop font-serif italic font-bold text-base text-[#232634]"
        >
          {{ goodnightPulse }}
        </p>
      </div>

      <p
        v-if="store.goodnight?.last"
        class="border-t border-dashed border-[#231f1a]/40 pt-2.5 font-mono text-[11px] text-[#5c5142] flex items-center justify-between"
      >
        <span>Dernier : {{ store.goodnight.last.sender_name }}</span>
        <span>{{ formatDateTime(store.goodnight.last.created_at) }}</span>
      </p>
    </section>
  </div>
</template>