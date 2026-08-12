export interface Breed {
  id: string;
  name: string;
  originCountry: string;
  description: string;
  characteristics: string;
  photoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export const API_URL = import.meta.env.PUBLIC_API_URL ?? 'http://localhost:3000';

export async function fetchBreeds(): Promise<Breed[]> {
  const res = await fetch(`${API_URL}/api/breeds`);
  if (!res.ok) {
    throw new Error(`Failed to load breeds: ${res.status}`);
  }
  return res.json();
}

export async function fetchBreed(id: string): Promise<Breed | null> {
  const res = await fetch(`${API_URL}/api/breeds/${id}`);
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`Failed to load breed: ${res.status}`);
  }
  return res.json();
}
