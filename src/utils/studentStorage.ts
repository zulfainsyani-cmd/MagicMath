import { StudentIdentity } from '../types';

export const TEACHER_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbzcxkf8huj6_RSmiAw6BavJFiAOtGyz5EyiC2GGPRyHVP_LBzs-ENgOivafy1_JB5cg/exec';

const IDENTITY_STORAGE_KEY = 'magic_math_student_identity';

export const EMPTY_IDENTITY: StudentIdentity = {
  nama: '',
  kelas: '',
  noAbsen: '',
};

export function isValidStudentIdentity(identity: StudentIdentity): boolean {
  return (
    identity.nama.trim().length > 0 &&
    identity.kelas.trim().length > 0 &&
    identity.noAbsen.trim().length > 0 &&
    !Number.isNaN(Number(identity.noAbsen)) &&
    Number(identity.noAbsen) > 0
  );
}

function clearLegacyLocalIdentity(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(IDENTITY_STORAGE_KEY);
    }
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function loadStudentIdentity(): StudentIdentity {
  clearLegacyLocalIdentity();
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return EMPTY_IDENTITY;
    }
    const raw = window.sessionStorage.getItem(IDENTITY_STORAGE_KEY);
    if (!raw) return EMPTY_IDENTITY;
    const parsed = JSON.parse(raw) as Partial<StudentIdentity>;
    return {
      nama: typeof parsed.nama === 'string' ? parsed.nama : '',
      kelas: typeof parsed.kelas === 'string' ? parsed.kelas : '',
      noAbsen: typeof parsed.noAbsen === 'string' ? parsed.noAbsen : '',
    };
  } catch {
    return EMPTY_IDENTITY;
  }
}

export function saveStudentIdentity(identity: StudentIdentity): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(
      IDENTITY_STORAGE_KEY,
      JSON.stringify({
        nama: identity.nama.trim(),
        kelas: identity.kelas.trim(),
        noAbsen: identity.noAbsen.trim(),
      })
    );
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export function clearStudentIdentity(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(IDENTITY_STORAGE_KEY);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}
