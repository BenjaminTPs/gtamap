<script setup>
import { onMounted, ref } from 'vue';
import { useCoupleStore } from '../stores/couple.js';

const store = useCoupleStore();
const newTitle = ref('');
const adding = ref(false);

onMounted(async () => {
  try {
    await store.fetchTodos();
  } catch {
    // Erreur gérée dans store.error
  }
});

async function handleAddTodo() {
  const title = newTitle.value.trim();
  if (!title || adding.value) return;

  adding.value = true;
  try {
    await store.addTodo(title);
    newTitle.value = '';
  } finally {
    adding.value = false;
  }
}

async function handleToggle(todo) {
  await store.setTodoDone(todo.id, !todo.is_done);
}

async function handleDelete(id) {
  await store.removeTodo(id);
}
</script>

<template>
  <div class="space-y-5">
    <header>
      <h1 class="text-xl font-bold text-stone-800">Idées</h1>
      <p class="text-xs text-stone-500">Nos idées, sorties et projets communs</p>
    </header>

    <form @submit.prevent="handleAddTodo" class="flex gap-2">
      <input
        v-model="newTitle"
        type="text"
        maxlength="200"
        placeholder="Ajouter une idée..."
        class="flex-1 px-4 py-3 text-sm bg-white rounded-2xl border border-rose-200 focus:outline-none focus:border-rose-400"
      />
      <button
        type="submit"
        :disabled="adding || !newTitle.trim()"
        class="px-4 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-sm font-semibold transition"
      >
        Ajouter
      </button>
    </form>

    <p v-if="store.error" class="text-sm text-rose-600 bg-rose-100/70 px-4 py-2.5 rounded-2xl">
      {{ store.error }}
    </p>

    <div v-if="store.todos.length === 0 && !store.loading" class="text-center py-10 text-sm text-stone-400">
      Aucune idée pour le moment. Ajoutez la première !
    </div>

    <ul class="space-y-2.5">
      <li
        v-for="todo in store.todos"
        :key="todo.id"
        class="bg-white rounded-2xl px-4 py-3 border border-rose-100 flex items-center justify-between gap-3"
      >
        <label class="flex items-start gap-3 flex-1 cursor-pointer select-none">
          <input
            type="checkbox"
            :checked="Boolean(todo.is_done)"
            @change="handleToggle(todo)"
            class="mt-1 h-4 w-4 accent-rose-500 rounded"
          />
          <div class="min-w-0">
            <p
              class="text-sm font-medium break-words"
              :class="todo.is_done ? 'line-through text-stone-400' : 'text-stone-800'"
            >
              {{ todo.title }}
            </p>
            <p v-if="todo.created_by_name" class="text-[11px] text-stone-400 mt-0.5">
              Ajouté par {{ todo.created_by_name }}
            </p>
          </div>
        </label>

        <button
          type="button"
          @click="handleDelete(todo.id)"
          aria-label="Supprimer"
          class="text-xs text-stone-400 hover:text-rose-600 px-2 py-1 transition"
        >
          ✕
        </button>
      </li>
    </ul>
  </div>
</template>