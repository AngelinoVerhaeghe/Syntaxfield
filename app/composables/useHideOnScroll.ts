import type { MaybeRefOrGetter, Ref } from 'vue'

interface Options {
  // Keep the element in view while this is true, e.g. while a menu it holds is open
  pinned?: MaybeRefOrGetter<boolean>
  // Never hide within this many pixels of the top of the page
  topZone?: number
  // How far to scroll in one direction before reacting, so small trackpad jitters are ignored
  tolerance?: number
}

// Hides an element (the site header) while the visitor scrolls down and brings it back as soon
// as they scroll up. It stays visible near the top of the page, while `pinned` is true and while
// keyboard focus is inside it, and comes back after navigating to another page.
export function useHideOnScroll(target: Ref<HTMLElement | null>, options: Options = {}) {
  const { pinned = false, topZone = 120, tolerance = 12 } = options
  const route = useRoute()

  const scrolledDown = ref(false)
  const focusInside = ref(false)

  const hidden = computed(() => scrolledDown.value && !focusInside.value && !toValue(pinned))

  let lastY = 0
  let travel = 0
  let frame = 0

  function update() {
    frame = 0
    const y = Math.max(window.scrollY, 0)
    const delta = y - lastY
    lastY = y

    if (y <= topZone) {
      scrolledDown.value = false
      travel = 0
      return
    }

    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta

    if (travel > tolerance) scrolledDown.value = true
    else if (travel < -tolerance) scrolledDown.value = false
  }

  function onScroll() {
    frame ||= requestAnimationFrame(update)
  }

  // Only keyboard focus counts: a mouse click also focuses the link, and that focus stays after navigating
  function onFocusIn(event: FocusEvent) {
    focusInside.value = (event.target as Element).matches(':focus-visible')
  }

  function onFocusOut(event: FocusEvent) {
    focusInside.value = target.value?.contains(event.relatedTarget as Node | null) ?? false
  }

  watch(() => route.path, () => {
    scrolledDown.value = false
    travel = 0
  })

  onMounted(() => {
    lastY = Math.max(window.scrollY, 0)
    window.addEventListener('scroll', onScroll, { passive: true })
    target.value?.addEventListener('focusin', onFocusIn)
    target.value?.addEventListener('focusout', onFocusOut)
  })

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame)
    window.removeEventListener('scroll', onScroll)
    target.value?.removeEventListener('focusin', onFocusIn)
    target.value?.removeEventListener('focusout', onFocusOut)
  })

  return { hidden }
}
