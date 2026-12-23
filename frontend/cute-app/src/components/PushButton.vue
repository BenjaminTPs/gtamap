<script setup>
import { onMounted, ref } from 'vue';
import { enablePushNotifications } from '../utils/push.js';

const props = defineProps({
  apiUrl: {
    type: String,
    default: () => import.meta.env.VITE_API_URL || 'http://localhost:3000',
  },
  authToken: {
    type: String,
    default: '',
  },
  userId: {
    type: [Number, String],
    default: null,
  },
  compact: {
    type: Boolean,
    default: false,
  },
});

const status = ref('idle'); // 'idle' | 'loading' | 'granted' | 'denied' | 'unsupported'
const errorMsg = ref('');

onMounted(async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    status.value = 'unsupported';
    return;
  }

  if (Notification.permission === 'denied') {
    status.value = 'denied';
    return;
  }

  if (Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        status.value = 'granted';
      }
    } catch {
      // Reste en idle si le SW n'est pas encore prêt
    }
  }
});

async function handleEnablePush() {
  errorMsg.value = '';
  status.value = 'loading';

  try {
    const headers = props.authToken
      ? { Authorization: `Bearer ${props.authToken}` }
      : {};

    await enablePushNotifications(props.apiUrl, headers, props.userId);
    status.value = 'granted';
  } catch (err) {
    status.value = Notification.permission === 'denied' ? 'denied' : 'idle';
    errorMsg.value = err.message || 'Impossible d’activer les alertes.';
  }
}
</script>

<template>
  <div class="inline-flex flex-col items-end" :title="errorMsg || undefined">
    <button
      v-if="status === 'idle' || status === 'loading'"
      type="button"
      :disabled="status === 'loading'"
      @click="handleEnablePush"
      class="font-mono uppercase tracking-wider text-[#231f1a] border border-[#231f1a] hover:bg-[#231f1a] hover:text-[#f6efe0] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
      :class="compact ? 'text-[9px] px-1.5 py-0.5 leading-none' : 'text-xs px-3 py-1.5'"
    >
      {{ status === 'loading' ? '...' : compact ? 'Alertes' : 'Activer les alertes' }}
    </button>

    <span
      v-else-if="status === 'granted'"
      class="font-mono uppercase tracking-wider text-[#3f6236] font-bold"
      :class="compact ? 'text-[9px] leading-none' : 'text-xs'"
    >
      {{ compact ? '● Alertes' : 'Alertes actives' }}
    </span>

    <span
      v-else-if="status === 'denied'"
      class="font-mono uppercase tracking-wider text-[#6e1b1b]"
      :class="compact ? 'text-[9px] leading-none' : 'text-xs'"
    >
      {{ compact ? 'Alertes off' : 'Alertes bloquées' }}
    </span>

    <span
      v-else-if="status === 'unsupported'"
      class="font-mono uppercase tracking-wider text-[#7c705e]"
      :class="compact ? 'text-[9px] leading-none' : 'text-xs'"
    >
      {{ compact ? 'PWA requise' : 'Non supporté (installe la PWA)' }}
    </span>

    <p v-if="errorMsg && !compact" class="font-mono text-[11px] text-[#6e1b1b] mt-1">
      {{ errorMsg }}
    </p>
  </div>
</template>