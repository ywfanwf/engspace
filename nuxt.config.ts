// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxtjs/tailwindcss'],

  runtimeConfig: {
    appEnv: '',
    supabaseUrl: '',
    supabaseAnonKey: '',
    supabaseServiceRoleKey: '',
    openrouterApiKey: '',
    resendApiKey: '',
    resendFrom: 'GoGoSpace <beth.t@example.com>',
    stripeSecretKey: '',
    stripeWebhookSecret: '',
    paymentNotifyEmail: 'info@gogospace.ai',
    public: {
      siteUrl: 'http://localhost:3000',
    },
  },

  nitro: {
    maxRequestBodySize: '12mb',
  },

  app: {
    head: {
      title: 'Interior Design AI - Gogospace',
      titleTemplate: (titleChunk) => {
        const homeTitle = 'Interior Design AI - Gogospace'
        const suffix = ' - Gogospace'
        if (!titleChunk || titleChunk === homeTitle || titleChunk === 'Interior Design AI') {
          return homeTitle
        }
        return titleChunk.endsWith(suffix) ? titleChunk : `${titleChunk}${suffix}`
      },
      meta: [
        {
          name: 'description',
          content:
            'Upload a photo of your space, choose a style, and let GoGoSpace redesign it in seconds.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Open+Sans:wght@600;700;800&display=swap',
        },
      ],
      script: [
        {
          key: 'gtm',
          src: 'https://www.googletagmanager.com/gtm.js?id=GTM-5B599TMB',
          async: true,
          tagPosition: 'head',
          tagPriority: 'critical',
        },
        {
          key: 'gtm-init',
          innerHTML:
            'window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag(\'js\', new Date());',
          tagPosition: 'head',
          tagPriority: 'critical',
        },
      ],
    },
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    config: {
      theme: {
        extend: {
          colors: {
            border: 'hsl(var(--border))',
            input: 'hsl(var(--input))',
            ring: 'hsl(var(--ring))',
            background: 'hsl(var(--background))',
            foreground: 'hsl(var(--foreground))',
            primary: {
              DEFAULT: 'hsl(var(--primary))',
              foreground: 'hsl(var(--primary-foreground))',
            },
            secondary: {
              DEFAULT: 'hsl(var(--secondary))',
              foreground: 'hsl(var(--secondary-foreground))',
            },
            muted: {
              DEFAULT: 'hsl(var(--muted))',
              foreground: 'hsl(var(--muted-foreground))',
            },
            accent: {
              DEFAULT: 'hsl(var(--accent))',
              foreground: 'hsl(var(--accent-foreground))',
            },
            card: {
              DEFAULT: 'hsl(var(--card))',
              foreground: 'hsl(var(--card-foreground))',
            },
          },
          fontFamily: {
            display: ['Open Sans', 'sans-serif'],
            sans: ['Figtree', 'sans-serif'],
          },
          borderRadius: {
            lg: 'var(--radius)',
            md: 'calc(var(--radius) - 2px)',
            sm: 'calc(var(--radius) - 4px)',
          },
        },
      },
    },
  },
})
