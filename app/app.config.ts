// Nuxt UI components restyled to match the comic look (colors come from main.css)
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'violet',
      neutral: 'zinc'
    },
    button: {
      slots: {
        base: 'font-comic font-normal tracking-wider rounded-xl transition'
      },
      variants: {
        variant: {
          solid: 'border-3 border-line shadow-comic-sm hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
          outline: 'border-3 border-line ring-0 bg-panel text-ink shadow-comic-sm hover:-translate-y-0.5 hover:bg-peach active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
          soft: 'border-3 border-line text-ink hover:-translate-y-0.5'
        },
        size: {
          xs: { base: 'text-sm' },
          sm: { base: 'text-base' },
          md: { base: 'text-lg' },
          lg: { base: 'text-xl px-4 py-2' },
          xl: { base: 'text-2xl' }
        }
      }
    },
    input: {
      slots: { base: 'rounded-xl' },
      variants: { variant: { outline: 'bg-panel ring-2 ring-line focus-visible:shadow-comic-sm' } }
    },
    textarea: {
      slots: { base: 'rounded-xl' },
      variants: { variant: { outline: 'bg-panel ring-2 ring-line focus-visible:shadow-comic-sm' } }
    },
    select: {
      slots: {
        base: 'rounded-xl',
        content: 'border-3 border-line rounded-2xl shadow-comic ring-0 bg-panel',
        item: 'rounded-lg data-highlighted:not-data-disabled:before:bg-lavender'
      },
      variants: { variant: { outline: 'bg-panel ring-2 ring-line focus-visible:shadow-comic-sm' } }
    },
    formField: {
      slots: {
        label: 'font-semibold text-ink',
        help: 'text-ink-soft'
      }
    },
    badge: {
      slots: { base: 'rounded-md font-bold -rotate-[1.5deg] border-2 border-line' }
    },
    table: {
      slots: {
        thead: 'bg-lavender',
        th: 'font-comic font-normal text-lg tracking-wider text-ink',
        tr: 'transition-colors hover:bg-lemon',
        td: 'text-ink',
        separator: 'bg-line h-[3px]'
      }
    },
    toast: {
      slots: {
        root: 'border-3 border-line ring-0 rounded-2xl shadow-comic bg-panel',
        title: 'font-comic font-normal text-xl tracking-wider text-ink'
      }
    },
    avatar: {
      slots: { root: 'ring-[2.5px] ring-line shadow-comic-sm' }
    }
  }
})
