const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validateEmail = (email: string) =>
  EMAIL.test(email.trim()) ? undefined : 'Enter an email address like name@example.com.'

/** Mirrors the password policy planned for the Cognito user pool. */
export function validatePassword(password: string) {
  if (password.length < 12) return 'Use at least 12 characters.'
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) return 'Use both uppercase and lowercase letters.'
  if (!/\d/.test(password)) return 'Include at least one number.'
  return undefined
}

export const validateRequired = (value: string, message: string) => (value.trim() ? undefined : message)

export const MAX_RESUME_BYTES = 5 * 1024 * 1024

const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((byte, i) => bytes[i] === byte)

/** Checks size, extension and file signature. The server repeats these checks in Phase 2. */
export async function validateResumeFile(file: File): Promise<string | undefined> {
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension !== 'pdf' && extension !== 'docx') return 'Choose a PDF or DOCX file.'
  if (file.size === 0) return 'This file is empty. Choose another file.'
  if (file.size > MAX_RESUME_BYTES) return 'This file is larger than 5 MB. Choose a smaller file.'

  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer())
  const matches =
    extension === 'pdf' ? startsWith(bytes, [0x25, 0x50, 0x44, 0x46]) : startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])
  return matches ? undefined : `This file doesn't look like a valid ${extension.toUpperCase()}. Export it again and retry.`
}
