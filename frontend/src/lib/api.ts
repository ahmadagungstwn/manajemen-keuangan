const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  errors?: unknown;
};

const buildUrl = (path: string, query?: Record<string, string | number | undefined>) => {
  const url = new URL(path, API_BASE_URL);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
};

const readErrorMessage = async (response: Response) => {
  try {
    const payload = await response.json();
    return payload.message || payload.error || 'Request failed';
  } catch {
    return 'Request failed';
  }
};

export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {},
  query?: Record<string, string | number | undefined>
) => {
  const response = await fetch(buildUrl(path, query), {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const payload = (await response.json()) as ApiResponse<T>;
  return payload.data;
};

export const authRequest = async <T>(path: string, body?: unknown) => {
  const response = await fetch(buildUrl(`/api/auth${path}`), {
    method: body ? 'POST' : 'GET',
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
};

export const downloadFile = async (
  path: string,
  filename: string,
  query?: Record<string, string | number | undefined>
) => {
  const response = await fetch(buildUrl(path, query), {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
