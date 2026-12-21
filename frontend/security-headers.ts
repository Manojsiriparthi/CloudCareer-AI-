/**
 * Content-Security-Policy used by `vite preview` so end-to-end tests run under
 * the same policy CloudFront applies. The deployed value lives in
 * infrastructure/modules/cloudfront/variables.tf; keep the two in step
 * (tests/security-headers.test.ts fails if they differ).
 */
export const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')
