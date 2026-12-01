import type { ErrandDraft } from './types'

/**
 * Mock API layer. Every function here is the seam where the real backend plugs in.
 * Keep the signatures stable and replace only the bodies.
 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function checkServiceZone(address: string): Promise<{ inZone: boolean }> {
  await wait(400)
  // Placeholder rule. The real check must run on the server against configured zones.
  return { inZone: !/abuja|port harcourt|kano/i.test(address) }
}

export async function submitErrand(_draft: ErrandDraft): Promise<{ reference: string }> {
  await wait(700)
  // The server must re-validate the zone and every field, then create the request as "Submitted".
  return { reference: 'OJ-1042' }
}
