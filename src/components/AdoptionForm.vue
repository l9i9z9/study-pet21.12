<script setup>
import { ref } from 'vue'
import PetAvatar from './PetAvatar.vue'
const props = defineProps({ pet: { type: Object, default: null }, editing: Boolean })
const emit = defineEmits(['adopt', 'save'])
const selected = ref(props.pet?.type || 'cat')
const name = ref(props.pet?.name || '')
const pets = [
  { type: 'cat', label: 'Кот' },
  { type: 'dog', label: 'Собака' },
  { type: 'turtle', label: 'Черепаха' },
]
function submit() {
  emit(props.editing ? 'save' : 'adopt', selected.value, name.value)
}
</script>
<template>
  <div :class="editing ? 'pet-edit' : 'welcome-wrap'">
    <section :class="editing ? 'pet-edit-content' : 'welcome panel'">
      <span v-if="!editing" class="eyebrow">ТВОЯ МАЛЕНЬКАЯ КОМАНДА</span>
      <h1 v-if="!editing">К сессии — вместе</h1>
      <p v-if="!editing" class="muted">
        Выбери напарника для подготовки — пусть маленькие победы радуют вас обоих
      </p>
      <form @submit.prevent="submit">
        <div class="pet-choices">
          <button
            v-for="pet in pets"
            :key="pet.type"
            type="button"
            class="pet-choice"
            :class="{ selected: selected === pet.type }"
            :aria-pressed="selected === pet.type"
            @click="selected = pet.type"
          >
            <PetAvatar :type="pet.type" /><strong>{{ pet.label }}</strong>
          </button>
        </div>
        <label class="field"
          >Как зовут питомца?<input v-model="name" maxlength="24" placeholder="Например, Бублик"
        /></label>
        <button class="button primary wide" type="submit">
          {{ editing ? 'Сохранить изменения' : 'Начать нашу историю' }} <span>→</span>
        </button>
      </form>
      <p class="small muted">
        {{
          editing
            ? 'Предметы, монеты и прогресс останутся с тобой'
            : 'Здесь можно отдыхать — забота всегда вернёт питомцу хорошее настроение'
        }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.pet-edit .pet-choices {
  margin-top: 0;
  gap: 8px;
}
.pet-edit .field {
  margin-bottom: 20px;
}
.pet-edit > section > p {
  margin-top: 18px;
  text-align: center;
}
</style>
