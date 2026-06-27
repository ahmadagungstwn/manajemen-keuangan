export const getErrorMessage = (error: unknown, fallback = 'Terjadi kesalahan.') => {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
};
