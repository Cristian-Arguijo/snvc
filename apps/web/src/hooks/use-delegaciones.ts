import { useMutation } from "@tanstack/react-query";
import { verificarDelegacion } from "@/api/delegaciones";

export function useVerificarDelegacion() {
  return useMutation({ mutationFn: verificarDelegacion });
}
