const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Request failed. Please try again.');
  return payload as T;
}

export type RSVPRecord = {
  _id: string;
  name: string;
  email: string;
  attendance: 'yes' | 'no';
  guests: number;
  note: string;
  createdAt: string;
};

export type RSVPStats = {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  confirmedGuests: number;
};

export const submitRSVP = (data: {
  name: string;
  email: string;
  attendance: 'yes' | 'no';
  guests: number;
  note: string;
}) => request<{ message: string; id: string }>('/rsvps', {
  method: 'POST',
  body: JSON.stringify(data),
});

export const loginAdmin = (email: string, password: string) =>
  request<{ token: string; email: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const getRSVPs = (token: string) =>
  request<{ responses: RSVPRecord[]; stats: RSVPStats }>('/rsvps', {}, token);

export const deleteRSVP = (id: string, token: string) =>
  request<{ message: string }>(`/rsvps/${id}`, { method: 'DELETE' }, token);
