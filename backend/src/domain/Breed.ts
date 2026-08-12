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

export interface BreedInput {
  name: string;
  originCountry: string;
  description: string;
  characteristics: string;
  photoUrl: string;
}

interface BreedRow {
  id: string;
  name: string;
  origin_country: string;
  description: string;
  characteristics: string;
  photo_url: string;
  created_at: string;
  updated_at: string;
}

export function rowToBreed(row: BreedRow): Breed {
  return {
    id: row.id,
    name: row.name,
    originCountry: row.origin_country,
    description: row.description,
    characteristics: row.characteristics,
    photoUrl: row.photo_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function validateBreedInput(input: unknown): BreedInput {
  if (typeof input !== "object" || input === null) {
    throw new Error("Body must be an object");
  }
  const record = input as Record<string, unknown>;
  const fields: Array<keyof BreedInput> = [
    "name",
    "originCountry",
    "description",
    "characteristics",
    "photoUrl",
  ];
  for (const field of fields) {
    if (typeof record[field] !== "string" || record[field] === "") {
      throw new Error(`Field "${field}" is required and must be a non-empty string`);
    }
  }
  return {
    name: record.name as string,
    originCountry: record.originCountry as string,
    description: record.description as string,
    characteristics: record.characteristics as string,
    photoUrl: record.photoUrl as string,
  };
}
