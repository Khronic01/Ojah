import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Icon } from '../../components/Icon'

export function MarketplaceDialog({
  titleId,
  onClose,
  children,
}: {
  titleId: string
  onClose: () => void
  children: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-[26px] border-[1.5px] border-line bg-ground p-0 text-ink shadow-2xl backdrop:bg-ink/50"
    >
      <div className="relative p-5 sm:p-6">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full border border-line bg-white text-muted hover:text-ink"
        >
          <Icon name="close" size={18} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
