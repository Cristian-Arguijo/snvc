import { apiClient } from "./client";
import type { CentroSalud } from "@sncv/shared"

export async function fetchCentros(): Promise<CentroSalud[]> {
  const { data } = await apiClient.get<{ items: CentroSalud[] }>("/me/centros")
  return data.items
}
