import { useAuthStore } from './store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  code: string;
  timestamp?: string;
}

export interface ApiError {
  success: false;
  message: string;
  code: string;
  statusCode?: number;
}

interface ApiResponseLike {
  message?: string;
  code?: string;
}

export class ApiClientError extends Error {
  code: string;
  statusCode?: number;

  constructor(message: string, code: string, statusCode?: number) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

type RequestBody = BodyInit | Record<string, unknown> | null | undefined;

function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'message' in error;
}

function shouldRetry(statusCode?: number): boolean {
  return statusCode === undefined || statusCode >= 500;
}

function isApiResponseLike(value: unknown): value is ApiResponseLike {
  return typeof value === 'object' && value !== null;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL.replace(/\/$/, '');
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Auto-attach JWT token if available
    const token = useAuthStore.getState().token;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type') || '';
    let data: unknown;

    if (contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    } else {
      const text = await response.text();
      data = text ? { message: text } : null;
    }

    const parsedData = isApiResponseLike(data) ? data : undefined;

    if (!response.ok) {
      // If 401, clear auth and redirect
      if (response.status === 401) {
        useAuthStore.getState().logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/auth/login';
        }
      }

      throw new ApiClientError(
        parsedData?.message || response.statusText || 'An error occurred',
        parsedData?.code || 'ERROR',
        response.status,
      );
    }

    return (data as ApiResponse<T>) ?? {
      success: true,
      message: 'OK',
      code: 'OK',
    };
  }

  private async request<T>(endpoint: string, init: RequestInit): Promise<ApiResponse<T>> {
    const maxRetries = init.method === 'GET' ? 2 : 0;
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
          ...init,
          headers: {
            Accept: 'application/json',
            ...init.headers,
          },
        });

        return await this.handleResponse<T>(response);
      } catch (error) {
        lastError = error;
        const statusCode = error instanceof ApiClientError ? error.statusCode : undefined;
        if (attempt >= maxRetries || !shouldRetry(statusCode)) {
          throw error;
        }

        const delayMs = 250 * (attempt + 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }

    throw lastError;
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'GET',
      headers: this.getHeaders(),
    });
  }

  async post<T>(endpoint: string, body: RequestBody): Promise<ApiResponse<T>> {
    // Handle FormData separately
    const headers = this.getHeaders();
    let requestBody: BodyInit | null | undefined = body as BodyInit | null | undefined;

    if (body instanceof FormData) {
      // Remove Content-Type for FormData (browser will set it)
      delete headers['Content-Type'];
      requestBody = body;
    } else {
      requestBody = body == null ? null : JSON.stringify(body);
    }

    return this.request<T>(endpoint, {
      method: 'POST',
      headers,
      body: requestBody,
    });
  }

  async put<T>(endpoint: string, body: RequestBody): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: body == null ? null : JSON.stringify(body),
    });
  }

  async patch<T>(endpoint: string, body: RequestBody): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: body == null ? null : JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

// Helper for making API calls with try-catch
export async function makeApiCall<T>(
  fn: () => Promise<ApiResponse<T>>,
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const response = await fn();
    if (response.success) {
      return { success: true, data: response.data! };
    } else {
      return { success: false, error: response.message };
    }
  } catch (error: unknown) {
    const message =
      error instanceof ApiClientError
        ? error.message
        : isApiError(error)
          ? error.message
          : 'An error occurred';
    return { success: false, error: message };
  }
}
