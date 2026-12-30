import { AdminConfirmDialog } from '#components'

interface ConfirmOptions {
  title: string
  text: string
  note?: string
  image?: string
  confirmLabel?: string
}

/** Asks for a confirmation in a dialog: `if (!await confirm({ … })) return` */
export function useConfirm() {
  const overlay = useOverlay()
  let cancel: (() => void) | undefined

  // Going to another page (with the back button, say) leaves the question behind
  onBeforeUnmount(() => cancel?.())

  return async (options: ConfirmOptions) => {
    const dialog = overlay.create(AdminConfirmDialog, { destroyOnClose: true })
    cancel = () => dialog.close(false)
    const confirmed = await dialog.open(options)
    cancel = undefined
    return confirmed === true
  }
}
