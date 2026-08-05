import { apiClient } from "./client";

export interface DelegacionVerificada {
  id: string;
  expiresAt: string;
  infante: {
    id: string;
    nombres: string;
    apellidos: string;
    numeroIdentidad?: string | null;
  };
  tutor: string;
}

export async function verificarDelegacion(qrPayload: string): Promise<DelegacionVerificada> {
  const { data } = await apiClient.post<{ delegation: DelegacionVerificada }>(
    "/vacunas/delegaciones/verificar",
    { qr_payload: qrPayload.trim() },
  );
  return data.delegation;
}
