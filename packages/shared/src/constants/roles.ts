export const ROLES = {
  ADMINISTRADOR: "administrador",
  PERSONAL_SALUD: "personal_salud",
  PERSONAL_VALIDACION: "personal_validacion",
  PADRE_ENCARGADO: "padre_encargado",
  PADRE: "padre_encargado",
  ADMIN_CENTRO: "administrador",
} as const;

export type Rol = (typeof ROLES)[keyof typeof ROLES];

export const ROLES_LABELS: Record<Rol, string> = {
  administrador: "Administrador",
  personal_salud: "Personal de salud",
  personal_validacion: "Personal de validación",
  padre_encargado: "Padre / Encargado",
};

export const ROLES_WEB: Rol[] = [ROLES.PERSONAL_SALUD, ROLES.PERSONAL_VALIDACION, ROLES.ADMINISTRADOR];

export function esRolWeb(rol: string | undefined | null): rol is Rol {
  if (!rol) return false;
  return (ROLES_WEB as readonly string[]).includes(rol);
}
