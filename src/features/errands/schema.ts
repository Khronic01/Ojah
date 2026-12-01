import { z } from 'zod'

export const detailsSchema = z.object({
  category: z.enum(['shopping', 'pickup', 'personal', 'business', 'other']),
  description: z.string().trim().min(3, 'Tell us what you need done'),
  shop: z.string().trim(),
  budget: z.string().trim().regex(/^\d*$/, 'Use numbers only'),
  substitution: z.enum(['ask', 'similar', 'skip']),
})

// Accepts +234XXXXXXXXXX or 0XXXXXXXXXX for Nigerian mobile numbers.
const nigerianMobile = /^(\+234|0)[789][01]\d{8}$/

export const locationSchema = z.object({
  address: z.string().trim().min(5, 'Enter the street and area'),
  landmark: z.string().trim().min(3, 'Add a landmark so the runner can find you'),
  when: z.enum(['asap', 'scheduled']),
  scheduledFor: z.string(),
  whatsapp: z.string().trim().regex(nigerianMobile, 'Enter a valid Nigerian WhatsApp number'),
}).superRefine(({ when, scheduledFor }, ctx) => {
  const scheduledAt = Date.parse(`${scheduledFor}:00+01:00`)
  if (when === 'scheduled' && (!scheduledFor || Number.isNaN(scheduledAt) || scheduledAt <= Date.now())) {
    ctx.addIssue({
      code: 'custom',
      path: ['scheduledFor'],
      message: 'Choose a future date and time',
    })
  }
})

export const reviewSchema = z.object({
  acceptedTerms: z.boolean().refine((v) => v, 'Please accept the terms to continue'),
})

export type DetailsValues = z.infer<typeof detailsSchema>
export type LocationValues = z.infer<typeof locationSchema>
export type ReviewValues = z.infer<typeof reviewSchema>
