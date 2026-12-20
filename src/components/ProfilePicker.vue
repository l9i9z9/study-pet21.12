<script setup>
import { ref } from 'vue'
import PetAvatar from './PetAvatar.vue'

defineProps({ profiles: { type: Array, required: true }, error: { type: String, default: '' } })
const emit = defineEmits(['create', 'select', 'delete'])
const name = ref('')
</script>

<template>
  <div class="profile-screen">
    <section class="panel profile-picker">
      <div class="profile-brand">
        <span class="brand-icon">✿</span><strong>study<span>pet</span></strong>
      </div>
      <p class="eyebrow">ТВОЁ ПРОСТРАНСТВО ПОДГОТОВКИ</p>
      <h1>С кого начнём?</h1>
      <p class="muted">Выбери свой профиль или начни новую историю с питомцем</p>

      <div v-if="profiles.length" class="profile-list" aria-label="Сохранённые профили">
        <div v-for="profile in profiles" :key="profile.id" class="profile-card">
          <button class="profile-open" @click="emit('select', profile.id)">
            <div class="profile-picture">
              <PetAvatar v-if="profile.data.pet.adopted" :type="profile.data.pet.type" />
              <span v-else class="profile-initial">{{ profile.name.slice(0, 1) }}</span>
            </div>
            <div class="grow">
              <strong>{{ profile.name }}</strong><small>{{
                profile.data.pet.adopted ? profile.data.pet.name : 'Питомец ещё не выбран'
              }}</small>
            </div>
            <span class="profile-arrow" aria-hidden="true">→</span>
          </button>
          <button
            class="profile-delete"
            :aria-label="`Удалить профиль ${profile.name}`"
            @click="emit('delete', profile.id)"
          >
            Удалить
          </button>
        </div>
      </div>

      <form class="profile-form" @submit.prevent="emit('create', name)">
        <h2>{{ profiles.length ? 'Или создай новый профиль' : 'Создай первый профиль' }}</h2>
        <label class="field"
          >Твоё имя<input
            v-model="name"
            required
            maxlength="24"
            autocomplete="nickname"
            placeholder="Как тебя зовут?"
        /></label>
        <p v-if="error" class="profile-error" role="alert">{{ error }}</p>
        <button class="button primary wide" type="submit">Создать профиль <span>→</span></button>
        <p class="small muted">Новый профиль — новый питомец и чистый учебный план</p>
      </form>
      <p class="small muted profile-note">
        Без паролей · профили сохраняются только в этом браузере
      </p>
    </section>
  </div>
</template>

<style scoped>
.profile-screen {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 18px;
  background: radial-gradient(ellipse at 30% 20%, #eee7f6, transparent 60%), #f7f4ec;
}
.profile-picker {
  width: 100%;
  max-width: 600px;
  padding: 36px;
}
.profile-brand {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}
.profile-brand strong {
  font-size: 29px;
  letter-spacing: -1px;
}
.profile-brand strong > span {
  color: #8f82b3;
  font-weight: 500;
}
.eyebrow,
h1,
.profile-picker > p {
  text-align: center;
}
h1 {
  margin: 10px 0 14px;
  font-size: 34px;
}
.profile-picker > .muted {
  font-size: 12px;
}
.profile-list {
  display: grid;
  gap: 10px;
  margin: 28px 0;
}
.profile-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 16px 10px 10px;
  text-align: left;
  background: #f8f5ee;
  border: 1px solid #e8e0d4;
  border-radius: 12px;
  color: inherit;
}
.profile-open {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
}
.profile-delete {
  border: 0;
  background: transparent;
  color: #a55e60;
  padding: 10px 0 10px 8px;
  font-size: 11px;
}
.profile-card:hover {
  background: #eee8f8;
  border-color: #b6a4d5;
}
.profile-card strong {
  display: block;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.profile-card small {
  display: block;
  margin-top: 6px;
  color: var(--muted);
  font-size: 11px;
}
.profile-picture {
  width: 72px;
  flex-shrink: 0;
}
.profile-initial {
  width: 54px;
  height: 54px;
  display: grid;
  place-items: center;
  margin: auto;
  border-radius: 15px;
  background: #eee8f8;
  color: var(--purple);
  font-size: 25px;
}
.profile-arrow {
  color: var(--purple);
  font-size: 23px;
}
.profile-form {
  display: grid;
  gap: 17px;
  margin-top: 28px;
}
.profile-form h2 {
  font-size: 17px;
}
.profile-form > p.small {
  text-align: center;
}
.profile-note {
  margin-top: 28px;
  font-size: 10px;
}
.profile-error {
  color: #a55e60;
  font-size: 12px;
}
@media (max-width: 500px) {
  .profile-picker {
    padding: 26px 20px;
  }
  h1 {
    font-size: 29px;
  }
}
</style>
