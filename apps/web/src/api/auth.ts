import { apiClient } from "./client";
import type {
  AuthSession,
  LoginInput,
  LoginIdentidadInput,
  LoginEmpleadoInput,
  OtpInput,
  RegisterStep1Input,
  RegisterStep2Input,
  RegisterStep3Input,
  ForgotPasswordInput,
  ResetPasswordInput,
  User,
} from "@sncv/shared";

export { getApiErrorMessage } from "./client";

// Mantener loginRequest por compatibilidad con auth-context (no se toca)
export async function loginRequest(input: LoginInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/login", input);
  return data;
}

// Nuevas funciones para los 2 tabs de método de acceso del Figma mobile
export async function loginConIdentidad(input: LoginIdentidadInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/login", {
    tipo: "identidad",
    numeroIdentidad: input.numeroIdentidad,
    password: input.password,
  });
  return data;
}

export async function loginConEmpleado(input: LoginEmpleadoInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/login", {
    tipo: "empleado",
    codigoEmpleado: input.codigoEmpleado,
    centroSaludId: input.centroSaludId,
    password: input.password,
  });
  return data;
}

export interface RegisterRequest extends RegisterStep1Input, RegisterStep2Input, RegisterStep3Input { }

export async function registerRequest(
  input: RegisterRequest,
): Promise<{ userId: string; otpSentTo: string }> {
  const payload = {
    numeroIdentidad: input.numeroIdentidad ?? "",
    nombres: input.nombres ?? "",
    apellidos: input.apellidos ?? "",
    codigoArea: input.codigoArea,
    telefono: input.telefono ?? "",
    sexo: input.sexo,
    fechaNacimiento: input.fechaNacimiento,
    password: input.password,
    rol: "padre_encargado",
    centroId: input.centroId ?? null,
  }

  const { data } = await apiClient.post<{ userId: string; otpSentTo: string }>('/auth/register', payload);
  return data;
}

export async function verifyOtpRequest(input: OtpInput): Promise<AuthSession> {
  const { data } = await apiClient.post<AuthSession>("/auth/verify-otp", input);
  return data;
}

export async function refreshRequest(): Promise<{ token: string; expiresAt: string }> {
  const { data } = await apiClient.post<{ token: string; expiresAt: string }>("/auth/refresh");
  return data;
}

export async function fetchMe(): Promise<User> {
  const { data } = await apiClient.get<{ user: User }>("/auth/me");
  return data.user;
}

export async function forgotPasswordRequest(
  input: ForgotPasswordInput,
): Promise<{ userId: string }> {
  const { data } = await apiClient.post<{ userId: string }>("/auth/forgot-password", input);
  return data;
}

export async function resetPasswordRequest(
  input: ResetPasswordInput,
): Promise<{ ok: true }> {
  const { data } = await apiClient.post<{ ok: true }>("/auth/reset-password", {
    userId: input.userId,
    codigo: input.codigo,
    password: input.password,
  });
  return data;
}
