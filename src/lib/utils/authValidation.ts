export const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsername(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return { valid: false, normalized, error: 'Username is required.' };
  }
  if (normalized.length < 3 || normalized.length > 24) {
    return { valid: false, normalized, error: 'Username must be between 3 and 24 characters.' };
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Username may only contain lowercase letters, numbers, and underscores.',
    };
  }
  return { valid: true, normalized };
}

export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }
  if (password.length > 128) {
    return { valid: false, error: 'Password must be at most 128 characters long.' };
  }
  return { valid: true };
}

/**
 * Generates a deterministic, application-controlled internal alias for Supabase Auth
 * using the RFC 2606 reserved example.com domain (valid DNS, never belongs to real users).
 * Users never see or interact with this alias.
 */
export function toInternalAuthEmail(normalizedUsername: string): string {
  return `${normalizedUsername}@example.com`;
}

export function toLegacyInternalAuthEmail(normalizedUsername: string): string {
  return `${normalizedUsername}@destinagdss.app`;
}
