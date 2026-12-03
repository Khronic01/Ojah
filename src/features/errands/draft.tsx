import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { emptyDraft } from './types'
import type { ErrandDraft } from './types'

const KEY = 'ojah.errandDraft'

type Ctx = { draft: ErrandDraft; update: (patch: Partial<ErrandDraft>) => void; clear: () => void }
const DraftContext = createContext<Ctx | null>(null)

function load(): ErrandDraft {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return emptyDraft
    const saved = JSON.parse(raw) as Partial<ErrandDraft> & { whatsapp?: unknown }
    delete saved.whatsapp
    return { ...emptyDraft, ...saved }
  } catch {
    return emptyDraft
  }
}

function save(d: ErrandDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* storage unavailable: the draft just lives in memory */
  }
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ErrandDraft>(load)
  const update = (patch: Partial<ErrandDraft>) =>
    setDraft((d) => {
      const next = { ...d, ...patch }
      save(next)
      return next
    })
  const clear = () => {
    setDraft(emptyDraft)
    save(emptyDraft)
  }
  return <DraftContext value={{ draft, update, clear }}>{children}</DraftContext>
}

export function useDraft() {
  const ctx = useContext(DraftContext)
  if (!ctx) throw new Error('useDraft must be used inside DraftProvider')
  return ctx
}
