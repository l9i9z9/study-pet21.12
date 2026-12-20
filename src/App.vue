<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useStudyStore } from './stores/study'
import AdoptionForm from './components/AdoptionForm.vue'
import ProfilePicker from './components/ProfilePicker.vue'
import BaseModal from './components/BaseModal.vue'
const store = useStudyStore()
const profileToDelete = ref(null)
function confirmDeleteProfile() {
  store.deleteProfile(profileToDelete.value.id)
  profileToDelete.value = null
}
const route = useRoute()
const router = useRouter()
function createProfile(name) {
  if (store.createProfile(name)) router.replace('/')
}
function selectProfile(id) {
  if (store.selectProfile(id)) router.replace('/')
}
function logout() {
  store.logoutProfile()
  router.replace('/')
}
const links = [
  { to: '/', label: 'Сегодня', icon: '◷' },
  { to: '/subjects', label: 'Предметы', icon: '▤' },
  { to: '/plan', label: 'План подготовки', icon: '▦' },
  { to: '/focus', label: 'Фокус', icon: '◉' },
]
onMounted(store.startClock)
onUnmounted(store.stopClock)
watch(
  () => route.meta.title,
  (title) => {
    document.title = `${title || 'Подготовка'} · Study Pet`
  },
  { immediate: true },
)
</script>
<template>
  <ProfilePicker
    v-if="!store.activeProfile"
    :profiles="store.profiles"
    :error="store.profileError || store.saveError"
    @create="createProfile"
    @select="selectProfile"
    @delete="profileToDelete = store.profiles.find((profile) => profile.id === $event)"
  />
  <div v-else-if="!store.state.pet.adopted" class="onboarding-layout">
    <header class="onboarding-profile">
      <span
        >Профиль: <strong>{{ store.activeProfile.name }}</strong></span
      >
      <button class="text-button" @click="logout">Выйти</button>
    </header>
    <p v-if="store.saveError" class="notice error" role="alert">{{ store.saveError }}</p>
    <AdoptionForm @adopt="store.adopt" />
  </div>
  <div v-else class="app-shell">
    <aside class="sidebar">
      <RouterLink to="/" class="brand"
        ><span class="brand-icon">✿</span
        ><span
          >study<span class="brand-light">pet</span><small>К СЕССИИ — ВМЕСТЕ</small></span
        ></RouterLink
      >
      <p class="nav-caption">ТВОЁ ПРОСТРАНСТВО</p>
      <nav aria-label="Основная навигация">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :exact-active-class="'nav-active'"
          ><span class="nav-icon" aria-hidden="true">{{ link.icon }}</span
          >{{ link.label
          }}<span v-if="link.to === '/focus' && store.focusRunning" class="live-dot"></span
        ></RouterLink>
      </nav>
      <div class="sidebar-note">
        <span>✦</span>
        <p>Маленькие шаги<br />Большие результаты</p>
        <small>Ты справишься, а {{ store.state.pet.name }} будет рядом</small>
      </div>
      <div class="sidebar-bottom">
        <span class="avatar">{{ store.state.pet.name.slice(0, 1) }}</span>
        <div>
          <strong>{{ store.activeProfile.name }}</strong><small
            >{{ store.state.pet.name }} рядом</small
          >
        </div>
      </div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <span>{{ route.meta.title }} <span class="muted">/ Study Pet</span></span>
        <div class="actions">
          <span class="account-name">{{ store.activeProfile.name }}</span>
          <span v-if="store.state.pet.vacation" class="badge">Режим отдыха</span
          ><span class="coin-pill">✦ {{ store.state.coins }} <span>монет</span></span>
          <button class="text-button" @click="logout">Выйти</button>
        </div>
      </header>
      <div v-if="store.saveError" class="notice error" role="alert">{{ store.saveError }}</div>
      <RouterLink
        v-if="store.state.focus && route.path !== '/focus'"
        to="/focus"
        class="running-banner"
        >{{ store.focusRunning ? 'Питомец спит — идёт занятие' : 'Занятие на паузе' }} ·
        {{ Math.floor(store.secondsLeft / 60) }}:{{
          String(store.secondsLeft % 60).padStart(2, '0')
        }}
        <span>Вернуться →</span></RouterLink
      >
      <main class="page"><RouterView /></main>
      <footer class="footer">
        <span>Study Pet · Учись в своём ритме</span
        ><span>Прогресс сохраняется в этом браузере</span>
      </footer>
    </div>
  </div>
  <BaseModal v-if="profileToDelete" title="Удалить профиль?" @close="profileToDelete = null">
    <p>
      Профиль «{{ profileToDelete.name }}», его питомец, предметы и история занятий будут удалены
      без возможности восстановления
    </p>
    <div class="actions" style="margin-top: 24px">
      <button class="button secondary" @click="profileToDelete = null">Отмена</button>
      <button class="button primary" @click="confirmDeleteProfile">Удалить профиль</button>
    </div>
  </BaseModal>
  <Transition name="toast"
    ><div v-if="store.toast" class="toast-message" role="status">{{ store.toast }}</div></Transition
  >
</template>

<style scoped>
.onboarding-layout {
  background: #f7f4ec;
  min-height: 100vh;
}
.onboarding-profile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 760px;
  margin: 0 auto;
  padding: 18px 24px;
  color: #8a8982;
  font-size: 12px;
}
.onboarding-layout :deep(.welcome-wrap) {
  min-height: calc(100vh - 68px);
}
.account-name {
  max-width: 130px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 700;
}
@media (max-width: 580px) {
  .account-name {
    display: none;
  }
}
</style>
