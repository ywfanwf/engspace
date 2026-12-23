<script setup lang="ts">
definePageMeta({
  middleware: 'guest',
})

useHead({
  title: 'Interior Design AI - Gogospace',
})

const { register, triggerUpload } = useUploadAction()
const { scrollToSection } = useSectionNav()
const { loggedIn } = useAuth()
const { setPendingFile } = usePendingUpload()
const route = useRoute()

const heroUploadedName = ref('')
const heroFileInput = ref<HTMLInputElement | null>(null)
const sliderRef = ref<HTMLElement | null>(null)
const sliderPos = ref(50)
const dragging = ref(false)

const heroPhrases = ['Room Photo', 'Design Sketch', 'Space Photo', 'Concept Sketch']
const heroPhraseIndex = ref(0)
const phraseAnimClass = ref('is-in')
let heroPhraseTimer: ReturnType<typeof setInterval> | null = null
let heroPhraseOutTimer: ReturnType<typeof setTimeout> | null = null

function cycleHeroPhrase() {
  phraseAnimClass.value = 'is-out'
  if (heroPhraseOutTimer) clearTimeout(heroPhraseOutTimer)
  heroPhraseOutTimer = setTimeout(() => {
    heroPhraseIndex.value = (heroPhraseIndex.value + 1) % heroPhrases.length
    phraseAnimClass.value = 'is-in'
  }, 340)
}

const beforeImage = '/images/original.jpg'
const afterImage = '/images/minimalist.avif'

const featureStyles = [
  {
    name: 'Japandi',
    blurb: 'Warm wood, quiet lines, and layered calm — Japanese restraint meets Scandinavian ease.',
    before: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80',
    after: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Modern minimal',
    blurb: 'Clean planes, soft neutrals, and breathing room — less clutter, more light.',
    before: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1600&q=80',
    after: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Industrial',
    blurb: 'Raw textures, metal accents, and bold contrast for a loft-ready atmosphere.',
    before: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80',
    after: 'https://images.unsplash.com/photo-1615529328331-f8917597711f?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Scandinavian',
    blurb: 'Bright whites, pale timber, and cozy textiles that make small rooms feel open.',
    before: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1600&q=80',
    after: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=80',
  },
  {
    name: 'Warm modern',
    blurb: 'Soft curves, clay tones, and inviting light for a lived-in contemporary feel.',
    before: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80',
    after: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=80',
  },
]

const activeFeature = ref(featureStyles[0])
const featureWipe = ref(0)
const featureWipePaused = ref(false)
let featureWipeRaf: number | null = null
let featureWipeDir = 1
let featureWipeLast = 0
let featureStyleTimer: ReturnType<typeof setTimeout> | null = null

function runFeatureWipe(ts: number) {
  if (!featureWipeLast) featureWipeLast = ts
  const dt = Math.min(32, ts - featureWipeLast)
  featureWipeLast = ts

  if (!featureWipePaused.value && featureWipeDir !== 0) {
    featureWipe.value += featureWipeDir * (dt / 32) * 1.05

    if (featureWipe.value >= 100) {
      featureWipe.value = 100
      featureWipeDir = 0
      if (featureStyleTimer) clearTimeout(featureStyleTimer)
      featureStyleTimer = setTimeout(() => {
        const idx = featureStyles.findIndex((s) => s.name === activeFeature.value.name)
        activeFeature.value = featureStyles[(idx + 1) % featureStyles.length]
        featureWipe.value = 0
        featureWipeDir = 1
        featureWipeLast = 0
      }, 1600)
    }
  }

  featureWipeRaf = requestAnimationFrame(runFeatureWipe)
}

function selectFeatureStyle(style: (typeof featureStyles)[number]) {
  activeFeature.value = style
  featureWipe.value = 0
  featureWipeDir = 1
  featureWipeLast = 0
  if (featureStyleTimer) clearTimeout(featureStyleTimer)
}

function pauseFeatureWipe() {
  featureWipePaused.value = true
}

function resumeFeatureWipe() {
  featureWipePaused.value = false
  featureWipeLast = 0
}

const howSteps = [
  {
    n: '01',
    title: 'Upload your space',
    text: 'Snap a clear photo of your living room, bedroom, or any corner — phone photos work great.',
    image: '/images/howtouse1.avif',
  },
  {
    n: '02',
    title: 'Choose a design style',
    text: 'Pick Japandi, modern minimal, industrial, Scandinavian, and more — or mix the mood you want.',
    image: '/images/howtouse2.avif',
  },
  {
    n: '03',
    title: 'Get your redesign',
    text: 'Receive a photorealistic restyle you can compare, refine, and share before you buy a thing.',
    image: '/images/howtouse3.avif',
  },
]

const gogoPros = [
  'Results in minutes from a single photo',
  'Try multiple styles without extra fees per visit',
  'Keep your real layout, windows, and proportions',
  'Compare before & after instantly',
  'Ideal for renters, homeowners, and quick decisions',
]

const traditionalCons = [
  'Weeks of meetings before you see a concept',
  'High retainers and hourly design fees',
  'Hard to visualize changes until late in the process',
  'Revisions can slow the project for days',
  'Less flexible if you just want fast inspiration',
]

const faqs = [
  {
    q: 'Do I need a professional photo?',
    a: 'No. A well-lit phone photo that shows two walls and a window is enough for GoGoSpace to redesign your room.',
  },
  {
    q: 'Will the redesign match my real layout?',
    a: 'Yes. GoGoSpace keeps your room’s structure — walls, openings, and proportions — while restyling materials, furniture, and atmosphere.',
  },
  {
    q: 'How is this different from hiring a designer?',
    a: 'Traditional design is great for full-service projects. GoGoSpace is built for fast visual exploration so you can decide a direction before spending on consultants or furniture.',
  },
  {
    q: 'Can I try more than one style?',
    a: 'Absolutely. Upload once and explore Japandi, minimal, industrial, Scandinavian, warm modern, and more until something feels right.',
  },
  {
    q: 'Is this only for living rooms?',
    a: 'No. Bedrooms, kitchens, offices, dining rooms, and studios all work — any space you can photograph clearly.',
  },
]

const openFaq = ref<number | null>(0)

const latestDesigns = [
  {
    label: 'Living · Japandi',
    size: 't-a',
    src: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Bedroom · Soft minimal',
    size: 't-b',
    src: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Kitchen · Warm modern',
    size: 't-c',
    src: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Lounge · Mid-century',
    size: 't-d',
    src: 'https://images.unsplash.com/photo-1615529328331-f8917597711f?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Studio · Scandinavian',
    size: 't-e',
    src: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Dining · Coastal',
    size: 't-f',
    src: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Reading nook',
    size: 't-g',
    src: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Open living',
    size: 't-h',
    src: '/images/minimalist.avif',
  },
]

const testimonials = [
  {
    id: 1,
    name: 'Maya Chen',
    role: 'Apartment owner · Brooklyn',
    rating: 5,
    quote: 'I uploaded a messy living room photo and got a calm Japandi layout I actually want to live in.',
  },
  {
    id: 2,
    name: 'Jonas Berg',
    role: 'First-time renovator',
    rating: 5,
    quote: 'Saved me weeks of second-guessing furniture. The before/after made decisions feel obvious.',
  },
  {
    id: 3,
    name: 'Priya Nair',
    role: 'Remote worker',
    rating: 5,
    quote: 'Turned my dull spare room into a warm, focused office. The lighting suggestions were spot on.',
  },
  {
    id: 4,
    name: 'Elena Rossi',
    role: 'Home stylist',
    rating: 4,
    quote: 'Great for client moodboards. I can show three directions from one snapshot in a single sitting.',
  },
  {
    id: 5,
    name: 'Sam Okonkwo',
    role: 'Condo owner · Austin',
    rating: 5,
    quote: 'The coastal redesign looked real — not AI-weird. We bought the sofa it suggested the next week.',
  },
  {
    id: 6,
    name: 'Hana Suzuki',
    role: 'Renter',
    rating: 5,
    quote: 'Perfect for rental-friendly ideas. Soft changes that still make the space feel completely new.',
  },
  {
    id: 7,
    name: 'Chris Patel',
    role: 'New parents',
    rating: 4,
    quote: 'We needed a nursery that still felt grown-up. GoGoSpace nailed the palette on the first try.',
  },
  {
    id: 8,
    name: 'Amelia Ford',
    role: 'Airbnb host',
    rating: 5,
    quote: 'Guests keep asking who designed the living room. It started as a phone photo on a Sunday afternoon.',
  },
]

const perView = ref(4)
const testimonialIndex = ref(0)
const testimonialPaused = ref(false)
let testimonialTimer: ReturnType<typeof setInterval> | null = null
let resetTimer: ReturnType<typeof setTimeout> | null = null

const testimonialLoop = computed(() => [
  ...testimonials,
  ...testimonials.slice(0, 4),
])

const testimonialPages = computed(() =>
  Array.from(
    { length: Math.ceil(testimonials.length / perView.value) },
    (_, i) => i,
  ),
)

const currentTestimonialPage = computed(() => {
  const pages = testimonialPages.value.length || 1
  return Math.floor(testimonialIndex.value / perView.value) % pages
})

function updatePerView() {
  const w = window.innerWidth
  if (w < 640) perView.value = 1
  else if (w < 1024) perView.value = 2
  else perView.value = 4
}

function advanceTestimonials() {
  if (testimonialPaused.value) return
  testimonialIndex.value += perView.value

  if (testimonialIndex.value >= testimonials.length) {
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      const track = document.querySelector('.testimonial-track') as HTMLElement | null
      if (track) track.style.transition = 'none'
      testimonialIndex.value = 0
      void track?.offsetHeight
      if (track) track.style.transition = ''
    }, 720)
  }
}

function goToTestimonialPage(page: number) {
  testimonialIndex.value = page * perView.value
}

function pauseTestimonials() {
  testimonialPaused.value = true
}

function resumeTestimonials() {
  testimonialPaused.value = false
}

function startTestimonialTimer() {
  if (testimonialTimer) clearInterval(testimonialTimer)
  testimonialTimer = setInterval(advanceTestimonials, 4000)
}

function triggerHeroUpload() {
  heroFileInput.value?.click()
}

async function onHeroFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  heroUploadedName.value = file.name
  if (loggedIn.value) {
    setPendingFile(file)
    await navigateTo('/dashboard/new')
    return
  }
  await navigateTo('/design')
}

function updateSlider(clientX: number) {
  const el = sliderRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const ratio = (clientX - rect.left) / rect.width
  sliderPos.value = Math.min(100, Math.max(0, ratio * 100))
}

function startSlide(e: PointerEvent) {
  dragging.value = true
  sliderRef.value?.setPointerCapture?.(e.pointerId)
  updateSlider(e.clientX)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  updateSlider(e.clientX)
}

function onPointerUp() {
  dragging.value = false
}

register(triggerHeroUpload)

function scrollFromHash() {
  const hash = route.hash?.replace('#', '')
  if (!hash) return
  scrollToSection(hash)
}

onMounted(() => {
  updatePerView()
  window.addEventListener('resize', updatePerView)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  startTestimonialTimer()
  featureWipeRaf = requestAnimationFrame(runFeatureWipe)
  heroPhraseTimer = setInterval(cycleHeroPhrase, 2600)
  scrollFromHash()
})

watch(() => route.hash, () => {
  scrollFromHash()
})

onBeforeUnmount(() => {
  if (testimonialTimer) clearInterval(testimonialTimer)
  if (heroPhraseTimer) clearInterval(heroPhraseTimer)
  if (resetTimer) clearTimeout(resetTimer)
  if (featureStyleTimer) clearTimeout(featureStyleTimer)
  if (heroPhraseOutTimer) clearTimeout(heroPhraseOutTimer)
  if (featureWipeRaf) cancelAnimationFrame(featureWipeRaf)
  window.removeEventListener('resize', updatePerView)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
})
</script>

<template>
  <div>
    <header id="top" class="hero-shell relative">
      <div class="relative overflow-hidden">
        <div class="relative z-10 mx-auto max-w-5xl px-4 sm:px-8 pt-8 sm:pt-14 pb-6 sm:pb-8 text-center">
          <h1 class="hero-title font-display text-[clamp(1.85rem,8.2vw,4.75rem)] tracking-[-0.03em] text-[var(--ink)] anim-rise d1">
            <span class="hero-title-inner">
              <span class="hero-static">Upload a</span>
              <span class="hero-phrase" aria-live="polite">
                <span class="hero-phrase-sizer" aria-hidden="true">Concept Sketch</span>
                <span class="hero-phrase-text" :class="phraseAnimClass">{{ heroPhrases[heroPhraseIndex] }}</span>
              </span>
            </span>
          </h1>
          <p class="mt-4 sm:mt-5 mx-auto max-w-2xl text-[clamp(1.05rem,3.6vw,1.5rem)] text-[hsl(var(--muted-foreground))] leading-relaxed anim-rise d2 px-1">
            Upload a photo of your space and turn it into a beautifully styled interior in minutes.
          </p>

          <div class="mt-7 sm:mt-9 anim-rise d3 flex justify-center px-1">
            <input ref="heroFileInput" type="file" accept="image/*" class="hidden" @change="onHeroFile" />
            <button type="button" class="btn btn-upload" @click="triggerHeroUpload">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M12 16V4" />
                <path d="M7 9l5-5 5 5" />
                <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
              {{ heroUploadedName || 'Upload your space' }}
            </button>
          </div>

          <div class="hero-stats mt-6 sm:mt-7 text-[1rem] sm:text-[1.15rem] text-[var(--ink)] anim-rise d4">
            <p><span aria-hidden="true">⭐</span> <strong>4.8</strong> user rating</p>
            <p><span aria-hidden="true">🏠</span> <strong>231+</strong> spaces transformed</p>
          </div>
        </div>

        <div class="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 pb-12 sm:pb-24 anim-rise d5">
          <div
            ref="sliderRef"
            class="hero-slider relative overflow-hidden rounded-[0.9rem] sm:rounded-[1.1rem] aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] bg-[var(--mist)]"
            @pointerdown="startSlide"
          >
            <img
              :src="afterImage"
              alt="Minimalist redesigned space"
              class="absolute inset-0 h-full w-full object-cover pointer-events-none"
              draggable="false"
            />
            <div class="hero-slider-reveal" :style="{ width: sliderPos + '%' }">
              <img
                :src="beforeImage"
                alt="Original space"
                class="pointer-events-none"
                draggable="false"
              />
            </div>

            <div class="hero-slider-handle" :style="{ left: sliderPos + '%' }">
              <div class="hero-slider-line" />
              <div class="hero-slider-knob" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M8 12H4" />
                  <path d="M20 12h-4" />
                  <path d="M7 9l-3 3 3 3" />
                  <path d="M17 9l3 3-3 3" />
                </svg>
              </div>
            </div>

            <span class="absolute left-3 sm:left-4 top-3 sm:top-4 z-[6] rounded-md bg-black/40 px-2.5 sm:px-3 py-1 sm:py-1.5 text-sm sm:text-base font-semibold text-white">Before</span>
            <span class="absolute right-3 sm:right-4 top-3 sm:top-4 z-[6] rounded-md bg-black/40 px-2.5 sm:px-3 py-1 sm:py-1.5 text-sm sm:text-base font-semibold text-white">After</span>
          </div>
          <p class="mt-3 sm:mt-4 text-center text-[0.95rem] sm:text-[1.05rem] text-[hsl(var(--muted-foreground))] px-2">
            Drag the handle to compare before and after
          </p>
        </div>
      </div>
    </header>

    <section id="features" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-6xl text-center">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Features</p>
        <h2 class="mt-3 mx-auto font-display text-[clamp(2.1rem,4.2vw,3.4rem)] leading-tight tracking-tight text-[var(--ink)] max-w-3xl">
          Pick a style, reshape the whole room.
        </h2>
        <p class="mt-5 mx-auto max-w-2xl text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Keep your layout and lighting. Swap materials, furniture, and mood — watch the old room become the new one.
        </p>

        <div class="mt-8 flex flex-wrap justify-center gap-2.5">
          <button
            v-for="style in featureStyles"
            :key="style.name"
            type="button"
            class="feature-chip"
            :class="{ 'is-active': activeFeature.name === style.name }"
            @click="selectFeatureStyle(style)"
          >
            {{ style.name }}
          </button>
        </div>

        <div
          class="feature-wipe relative mt-10 overflow-hidden rounded-[1.1rem] aspect-[16/10] sm:aspect-[16/9] bg-[var(--mist)]"
          @mouseenter="pauseFeatureWipe"
          @mouseleave="resumeFeatureWipe"
        >
          <img
            :src="activeFeature.after"
            :alt="activeFeature.name + ' redesign'"
            class="absolute inset-0 h-full w-full object-cover"
          />
          <div
            class="absolute inset-0"
            :style="{ clipPath: `inset(0 0 0 ${featureWipe}% )` }"
          >
            <img
              :src="activeFeature.before"
              alt="Original room"
              class="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div class="feature-wipe-handle" :style="{ left: featureWipe + '%' }">
            <div class="feature-wipe-line" />
            <div class="feature-wipe-knob" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M8 12H4" />
                <path d="M20 12h-4" />
                <path d="M7 9l-3 3 3 3" />
                <path d="M17 9l3 3-3 3" />
              </svg>
            </div>
          </div>

          <span class="absolute left-4 top-4 z-[6] rounded-md bg-black/40 px-3 py-1.5 text-base font-semibold text-white">Before</span>
          <span class="absolute right-4 top-4 z-[6] rounded-md bg-black/40 px-3 py-1.5 text-base font-semibold text-white">After</span>

          <div class="absolute inset-x-0 bottom-0 z-[6] bg-gradient-to-t from-black/55 via-black/25 to-transparent px-5 sm:px-7 pb-5 sm:pb-7 pt-16">
            <p class="font-display text-2xl sm:text-3xl text-white tracking-tight">{{ activeFeature.name }}</p>
            <p class="mt-1.5 max-w-xl text-base sm:text-lg text-white/85 leading-relaxed">{{ activeFeature.blurb }}</p>
          </div>
        </div>
      </div>
    </section>

    <div class="section-rule mx-auto max-w-6xl" />

    <section id="testimonials" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-6xl text-center">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Testimonials</p>
        <h2 class="mt-3 mx-auto font-display text-[clamp(2.1rem,4vw,3.1rem)] leading-tight tracking-tight text-[var(--ink)] max-w-2xl">
          Loved by people redesigning their homes.
        </h2>
        <p class="mt-4 mx-auto max-w-xl text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Real feedback from homeowners who turned ordinary rooms into spaces they love.
        </p>

        <div
          class="testimonial-viewport mt-12"
          @mouseenter="pauseTestimonials"
          @mouseleave="resumeTestimonials"
        >
          <div
            class="testimonial-track"
            :style="{ transform: `translateX(-${testimonialIndex * (100 / perView)}%)` }"
          >
            <article
              v-for="(item, i) in testimonialLoop"
              :key="item.id + '-' + i"
              class="testimonial-card"
              :style="{ width: (100 / perView) + '%' }"
            >
              <div class="testimonial-card-inner text-left">
                <p class="star-row" :aria-label="item.rating + ' out of 5 stars'">
                  <span v-for="n in 5" :key="n">{{ n <= item.rating ? '★' : '☆' }}</span>
                </p>
                <p class="mt-4 text-[1.15rem] leading-relaxed text-[var(--ink)]">
                  “{{ item.quote }}”
                </p>
                <div class="mt-6">
                  <p class="font-semibold text-[1.1rem] text-[var(--ink)]">{{ item.name }}</p>
                  <p class="mt-0.5 text-base text-[hsl(var(--muted-foreground))]">{{ item.role }}</p>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div class="mt-8 flex items-center justify-center gap-2">
          <button
            v-for="page in testimonialPages"
            :key="page"
            type="button"
            class="h-2.5 rounded-full transition-all duration-300"
            :class="currentTestimonialPage === page ? 'w-8 bg-[var(--brand)]' : 'w-2.5 bg-[var(--mist)]'"
            :aria-label="'Go to testimonials page ' + (page + 1)"
            @click="goToTestimonialPage(page)"
          />
        </div>
      </div>
    </section>

    <div class="section-rule mx-auto max-w-6xl" />

    <section id="how" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-6xl text-center">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">How it works</p>
        <h2 class="mt-3 mx-auto font-display text-[clamp(2.1rem,4.2vw,3.4rem)] leading-tight tracking-tight text-[var(--ink)] max-w-2xl">
          Three steps to a redesigned space.
        </h2>
        <p class="mt-4 mx-auto max-w-xl text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          From a phone photo to a polished interior proposal — no meetings, no moodboard chaos.
        </p>

        <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          <article v-for="step in howSteps" :key="step.n" class="how-step text-center">
            <div class="how-step-media overflow-hidden rounded-[calc(var(--radius)+4px)] aspect-[4/3] bg-[var(--mist)]">
              <img :src="step.image" :alt="step.title" class="h-full w-full object-cover" loading="lazy" />
            </div>
            <p class="mt-5 text-sm font-semibold tracking-[0.12em] uppercase text-[var(--brand)]">Step {{ step.n }}</p>
            <h3 class="mt-2 text-2xl font-semibold text-[var(--ink)]">{{ step.title }}</h3>
            <p class="mt-2 text-[1.15rem] text-[hsl(var(--muted-foreground))] leading-relaxed">{{ step.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <div class="section-rule mx-auto max-w-6xl" />

    <section id="compare" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-6xl text-center">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Compare</p>
        <h2 class="mt-3 mx-auto font-display text-[clamp(2.1rem,4vw,3.1rem)] leading-tight tracking-tight text-[var(--ink)] max-w-xl">
          GoGoSpace vs. traditional interior design
        </h2>
        <p class="mt-4 mx-auto max-w-2xl text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          See how AI-powered redesign stacks up against the classic studio process.
        </p>

        <div class="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 text-left">
          <div class="compare-panel compare-panel--pro">
            <div class="flex items-center gap-3 mb-6">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[var(--brand)] text-white font-display font-700">G</span>
              <div>
                <p class="text-xl font-semibold text-[var(--ink)]">GoGoSpace</p>
                <p class="text-base text-[var(--brand)] font-medium">Pros</p>
              </div>
            </div>
            <ul class="space-y-4">
              <li v-for="item in gogoPros" :key="item" class="flex gap-3 text-[1.1rem] leading-relaxed text-[var(--ink)]">
                <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[rgba(4,77,180,0.12)] text-[var(--brand)] text-sm font-bold">✓</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>

          <div class="compare-panel compare-panel--con">
            <div class="flex items-center gap-3 mb-6">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#e8ecf2] text-[var(--ink)] font-display font-700">T</span>
              <div>
                <p class="text-xl font-semibold text-[var(--ink)]">Traditional design</p>
                <p class="text-base text-[hsl(var(--muted-foreground))] font-medium">Cons</p>
              </div>
            </div>
            <ul class="space-y-4">
              <li v-for="item in traditionalCons" :key="item" class="flex gap-3 text-[1.1rem] leading-relaxed text-[var(--ink)]">
                <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f3e8e8] text-[#b42318] text-sm font-bold">✕</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <div class="section-rule mx-auto max-w-6xl" />

    <section id="faq" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-3xl">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)] text-center">FAQ</p>
        <h2 class="mt-3 font-display text-[clamp(2.1rem,4vw,3.1rem)] leading-tight tracking-tight text-[var(--ink)] text-center">
          Questions, answered.
        </h2>
        <p class="mt-4 text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed text-center">
          Everything you need to know before you upload your first room.
        </p>

        <div class="mt-12 divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))]">
          <div v-for="(item, i) in faqs" :key="item.q" class="faq-item">
            <button
              type="button"
              class="faq-trigger flex w-full items-center justify-between gap-4 py-5 text-left"
              :aria-expanded="openFaq === i"
              @click="openFaq = openFaq === i ? null : i"
            >
              <span class="text-xl font-semibold text-[var(--ink)]">{{ item.q }}</span>
              <span
                class="faq-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[hsl(var(--border))] text-[var(--brand)] text-xl leading-none transition-transform duration-300"
                :class="{ 'rotate-45': openFaq === i }"
              >+</span>
            </button>
            <div class="faq-panel" :class="{ 'is-open': openFaq === i }">
              <p class="pb-5 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="section-rule mx-auto max-w-6xl" />

    <section id="latest" class="relative px-4 sm:px-8 lg:px-12 section-pad">
      <div class="mx-auto max-w-6xl text-center">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Latest designs</p>
        <h2 class="mt-3 mx-auto font-display text-[clamp(2.1rem,4vw,3.1rem)] leading-tight tracking-tight text-[var(--ink)] max-w-2xl">
          Fresh spaces from the GoGoSpace studio.
        </h2>
        <p class="mt-4 mx-auto max-w-xl text-[1.25rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          A mix of recent redesigns — living rooms, kitchens, bedrooms, and quiet corners.
        </p>

        <div class="latest-grid mt-12">
          <figure
            v-for="item in latestDesigns"
            :key="item.label"
            class="latest-tile"
            :class="item.size"
          >
            <img :src="item.src" :alt="item.label" loading="lazy" />
            <figcaption class="label">{{ item.label }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section id="cta" class="relative px-4 sm:px-8 lg:px-12 pb-14 sm:pb-28">
      <div
        class="mx-auto max-w-6xl overflow-hidden rounded-[calc(var(--radius)+8px)] relative text-center"
        style="background: linear-gradient(135deg, rgb(4, 77, 180) 0%, rgb(3, 52, 130) 55%, rgb(8, 40, 110) 100%);"
      >
        <div class="relative z-10 px-6 sm:px-12 py-14 sm:py-24 mx-auto max-w-2xl">
          <h2 class="font-display text-[clamp(2rem,3.5vw,3.1rem)] leading-tight tracking-tight text-white">
            Ready to see your space redesigned?
          </h2>
          <p class="mt-4 text-white/75 text-[1.25rem] leading-relaxed">
            Upload a photo, pick a style, and get a polished interior concept in minutes — not months.
          </p>
          <button
            type="button"
            class="btn mt-8 !bg-white !text-[var(--brand)] hover:!bg-[#f0f5ff] px-7 py-4 text-lg font-semibold rounded-[var(--radius)] inline-flex"
            @click="triggerUpload"
          >
            Redesign my space
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
