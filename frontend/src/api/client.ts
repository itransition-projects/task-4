import axios, { AxiosError } from 'axios';

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ProblemDetails>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(
          error.message || 'Network error. Please check your connection.',
          0,
          'NETWORK_ERROR',
        ),
      );
    }

    const { status, data } = error.response;
    const firstValidationCode = data?.errors
      ? Object.values(data.errors).flat()[0]
      : undefined;
    const code = firstValidationCode ?? data?.title ?? 'UNKNOWN_ERROR';
    const message = data?.detail ?? data?.title ?? error.message;

    return Promise.reject(new ApiError(message, status, code, data?.errors));
  },
);
