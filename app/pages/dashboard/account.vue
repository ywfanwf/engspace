<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'Edit account — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Change the password for your GoGoSpace account.',
    },
  ],
})

const { user, profile, changePassword, pending } = useAuth()

const accountEmail = computed(() => profile.value?.email || user.value?.email || '')

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')
const successMessage = ref('')

async function onSubmit() {
  errorMessage.value = ''
  successMessage.value = ''

  if (newPassword.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  try {
    await changePassword(currentPassword.value, newPassword.value)
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    successMessage.value = 'Password updated.'
  } catch (error: unknown) {
    const err = error as {
      statusMessage?: string
      data?: { statusMessage?: string; message?: string }
    }
    errorMessage.value =
      err?.data?.statusMessage ||
      err?.data?.message ||
      err?.statusMessage ||
      'Could not update password'
  }
}
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <p class="dashboard-eyebrow">
        <NuxtLink to="/dashboard/payments">Payments & Settings</NuxtLink>
      </p>
      <h1 class="dashboard-page-title">Edit account</h1>
      <p class="dashboard-page-desc">
        Change the password for your GoGoSpace account.
      </p>
    </header>

    <section class="dashboard-settings-panel dashboard-account-panel">
      <h2>Account</h2>
      <p>
        Signed in as <strong>{{ accountEmail }}</strong>.
      </p>

      <form class="dashboard-account-form" @submit.prevent="onSubmit">
        <label class="block">
          <span class="dashboard-account-label">Current password</span>
          <input
            v-model="currentPassword"
            type="password"
            name="currentPassword"
            autocomplete="current-password"
            required
            placeholder="••••••••"
            class="auth-field mt-2"
          >
        </label>

        <label class="block">
          <span class="dashboard-account-label">New password</span>
          <input
            v-model="newPassword"
            type="password"
            name="newPassword"
            autocomplete="new-password"
            required
            minlength="8"
            placeholder="••••••••"
            class="auth-field mt-2"
          >
        </label>

        <label class="block">
          <span class="dashboard-account-label">Confirm new password</span>
          <input
            v-model="confirmPassword"
            type="password"
            name="confirmPassword"
            autocomplete="new-password"
            required
            minlength="8"
            placeholder="••••••••"
            class="auth-field mt-2"
          >
        </label>

        <p
          v-if="errorMessage"
          class="dashboard-account-error"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <p
          v-if="successMessage"
          class="dashboard-account-success"
          role="status"
        >
          {{ successMessage }}
        </p>

        <div class="dashboard-account-actions">
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="pending"
          >
            {{ pending ? 'Saving…' : 'Update password' }}
          </button>
          <NuxtLink to="/dashboard/payments" class="dashboard-settings-btn">
            Back
          </NuxtLink>
        </div>
      </form>
    </section>
  </main>
</template>
