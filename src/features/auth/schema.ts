import { z } from 'zod'

const emailSchema = z.string().trim().email('Enter a valid email address')
const nigerianPhoneSchema = z.string().trim().regex(
  /^(\+234|0)[789][01][0-9]{8}$/,
  'Enter a Nigerian number starting with +234 or 0.',
)
const documentSchema = z.custom<File>(
  (value) => typeof File !== 'undefined' && value instanceof File,
  'Choose an identity document.',
).refine((file) => file.size <= 10 * 1024 * 1024, 'Choose a file smaller than 10 MB.')
  .refine((file) => ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type), 'Use a JPG, PNG or PDF file.')
const selfieSchema = z.custom<File>(
  (value) => typeof File !== 'undefined' && value instanceof File,
  'Choose a selfie photo.',
).refine((file) => file.size <= 10 * 1024 * 1024, 'Choose a photo smaller than 10 MB.')
  .refine((file) => ['image/jpeg', 'image/png'].includes(file.type), 'Use a JPG or PNG photo.')

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
})

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: emailSchema,
  password: z.string().min(8, 'Use at least 8 characters'),
  accountType: z.enum(['customer', 'business', 'runner']),
})

export const passwordResetRequestSchema = z.object({
  email: emailSchema,
})

export const passwordUpdateSchema = z.object({
  password: z.string().min(8, 'Use at least 8 characters.'),
  confirmPassword: z.string().min(8, 'Enter the same password again.'),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
})

export const accountApplicationSchema = z.object({
  accountType: z.enum(['customer', 'business', 'runner']),
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  contactPhone: nigerianPhoneSchema,
  businessName: z.string().trim().optional(),
  businessAddress: z.string().trim().optional(),
  cacRegistered: z.boolean(),
  cacRegistrationNumber: z.string().trim().optional(),
  cacDocument: documentSchema.optional(),
  ownerName: z.string().trim().optional(),
  governmentIdNumber: z.string().trim().optional(),
  governmentIdDocument: documentSchema.optional(),
  selfie: selfieSchema.optional(),
  homeAddress: z.string().trim().optional(),
}).superRefine((values, context) => {
  function requireText(value: string | undefined, field: keyof typeof values, message: string) {
    if (!value?.trim()) context.addIssue({ code: 'custom', path: [field], message })
  }

  function requireFile(value: File | undefined, field: keyof typeof values, message: string) {
    if (!value) context.addIssue({ code: 'custom', path: [field], message })
  }

  if (values.accountType === 'runner') {
    requireText(values.governmentIdNumber, 'governmentIdNumber', 'Enter your government ID number.')
    requireFile(values.governmentIdDocument, 'governmentIdDocument', 'Upload your government-issued ID.')
    requireFile(values.selfie, 'selfie', 'Upload a clear selfie.')
    requireText(values.homeAddress, 'homeAddress', 'Enter your home address.')
  }

  if (values.accountType === 'business') {
    requireText(values.businessName, 'businessName', 'Enter your business name.')
    requireText(values.businessAddress, 'businessAddress', 'Enter your business address.')
    requireText(values.ownerName, 'ownerName', 'Enter the owner or director name.')
    requireText(values.governmentIdNumber, 'governmentIdNumber', 'Enter the owner or director government ID number.')
    requireFile(values.governmentIdDocument, 'governmentIdDocument', 'Upload the owner or director government-issued ID.')
    requireFile(values.selfie, 'selfie', 'Upload a clear selfie of the owner or director.')
    if (values.cacRegistered) {
      requireText(values.cacRegistrationNumber, 'cacRegistrationNumber', 'Enter the CAC registration number.')
      requireFile(values.cacDocument, 'cacDocument', 'Upload the CAC registration document.')
    }
  }
})

export type SignInValues = z.infer<typeof signInSchema>
export type SignUpValues = z.infer<typeof signUpSchema>
export type PasswordResetRequestValues = z.infer<typeof passwordResetRequestSchema>
export type PasswordUpdateValues = z.infer<typeof passwordUpdateSchema>
export type AccountApplicationValues = z.infer<typeof accountApplicationSchema>
