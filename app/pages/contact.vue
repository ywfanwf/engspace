<script setup lang="ts">
useHead({
  title: 'Contact — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Contact GoGoSpace about your account, payments, generated designs, or privacy.',
    },
  ],
})
</script>

<template>
  <main>
    <header class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-8 sm:pb-10">
      <div class="mx-auto max-w-3xl text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Contact</p>
        <h1 class="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-tight tracking-tight text-[var(--ink)]">
          Contact GoGoSpace
        </h1>
        <p class="mt-4 mx-auto max-w-2xl text-[1.15rem] sm:text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Get in touch about your account, payments, generated designs, or privacy. We will reply as soon as we can.
        </p>
      </div>
    </header>

    <div class="section-rule mx-auto max-w-3xl" />

    <section class="px-4 sm:px-8 lg:px-12 section-pad pt-10 sm:pt-12">
      <div class="mx-auto max-w-3xl space-y-10 sm:space-y-12 text-center">
        <article class="anim-rise d1">
          <h2 class="font-display text-[1.55rem] sm:text-[1.75rem] tracking-tight text-[var(--ink)]">
            Email
          </h2>
          <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
            Email us with any question. For payment enquiries, include the email address used at checkout.
          </p>
          <a
            href="mailto:info@gogospace.ai"
            class="mt-4 inline-flex text-[1.15rem] font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors"
          >
            info@gogospace.ai
          </a>
        </article>

        <article class="anim-rise d2">
          <h2 class="font-display text-[1.55rem] sm:text-[1.75rem] tracking-tight text-[var(--ink)]">
            Instagram
          </h2>
          <a
            href="https://instagram.com/mustache_jackk"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4 inline-flex text-[1.15rem] font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors"
          >
            @mustache_jackk
          </a>
        </article>

        <article class="anim-rise d3">
          <h2 class="font-display text-[1.55rem] sm:text-[1.75rem] tracking-tight text-[var(--ink)]">
            Also see
          </h2>
          <div class="mt-4 flex flex-col items-center gap-2 text-[1.1rem]">
            <NuxtLink to="/terms" class="text-[var(--ink)] hover:text-[var(--brand)] transition-colors">
              Terms of Service
            </NuxtLink>
            <NuxtLink to="/policy" class="text-[var(--ink)] hover:text-[var(--brand)] transition-colors">
              Privacy Policy
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
