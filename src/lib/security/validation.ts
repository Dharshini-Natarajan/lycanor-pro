export interface PasswordStrengthResult {
  valid: boolean;
  score: number; // 0-4
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 12,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const varietyCount = [
    checks.hasUpper,
    checks.hasLower,
    checks.hasDigit,
    checks.hasSymbol,
  ].filter(Boolean).length;

  let score = 0;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (varietyCount >= 3) score += 1;
  if (varietyCount === 4) score += 1;

  const labels: PasswordStrengthResult['label'][] = [
    'Too weak',
    'Weak',
    'Fair',
    'Strong',
    'Very strong',
  ];

  const valid = checks.minLength && varietyCount >= 3;

  return {
    valid,
    score,
    label: labels[score] ?? 'Too weak',
    checks,
  };
}

export function calculateAgeYears(dateOfBirth: string, now = new Date()): number | null {
  const parsed = new Date(`${dateOfBirth}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;

  let age = now.getUTCFullYear() - parsed.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - parsed.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < parsed.getUTCDate())) {
    age -= 1;
  }
  return age;
}

export function checkAgeEligibility(dateOfBirth: string, now = new Date()): {
  eligible: boolean;
  age: number | null;
  requiresGuardianConsent: boolean;
  error?: string;
} {
  const age = calculateAgeYears(dateOfBirth, now);
  if (age === null || age < 0 || age > 120) {
    return {
      eligible: false,
      age: null,
      requiresGuardianConsent: false,
      error: 'Please enter a valid date of birth.',
    };
  }
  if (age < 16) {
    return {
      eligible: false,
      age,
      requiresGuardianConsent: false,
      error: 'Minimum registration age on LYCANOR is 16 years.',
    };
  }
  return {
    eligible: true,
    age,
    requiresGuardianConsent: age < 18,
  };
}

export function sanitizePlainText(input: string, maxLength = 5000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeFileName(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  return base.slice(0, 120) || 'upload';
}

export const ALLOWED_STUDY_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
]);

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp4',
  'audio/wav',
  'audio/webm',
]);

export function verifyFileMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length === 0) return false;

  if (mimeType === 'application/pdf') {
    // %PDF-
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    // ZIP PK\x03\x04
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  }
  if (mimeType === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/gif') {
    return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46;
  }
  if (mimeType === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mimeType === 'text/plain' || mimeType === 'text/markdown') {
    // Reject binary control characters in text files
    const sample = bytes.slice(0, Math.min(bytes.length, 512));
    for (const b of sample) {
      if (b === 0) return false;
    }
    return true;
  }
  if (ALLOWED_VIDEO_MIMES.has(mimeType) || ALLOWED_AUDIO_MIMES.has(mimeType)) {
    return bytes.length > 16;
  }
  return false;
}
