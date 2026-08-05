import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  formatIdentidad,
  type ForgotPasswordInput,
} from "@sncv/shared";
import { forgotPasswordRequest, resetPasswordRequest } from "@/api/auth";
import { apiClient, getApiErrorMessage } from "@/api/client";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Logo } from "@/components/ui/logo";
import { useTranslation } from "@/i18n/i18n";

// Tipo de cuenta que esta recuperando la contrasena (cambia que
// datos se piden para identificarla)
type Tipo = "identidad" | "empleado";
// solicitar: pide el codigo de recuperacion
// canjear: usa ese codigo para poner una contrasena nueva
type Step = "solicitar" | "canjear";

interface Centro {
  id: number;
  nombre: string;
  codigo: string;
}

function useCentrosPublicos() {
  return useQuery({
    queryKey: ["centros", "public"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ items: Centro[] }>("/centros");
      return data.items;
    },
  });
}

function formatCodigoEmpleado(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const letters = cleaned.slice(0, 3).replace(/[^A-Z]/g, "");
  const numbers = cleaned.slice(3, 6).replace(/[^0-9]/g, "");
  return numbers.length > 0 ? `${letters}-${numbers}` : letters;
}

// Recuperacion de contrasena en 2 pasos: primero se pide un codigo
// de un solo uso y despues se usa ese codigo para definir la
// contrasena nueva.
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();
  const centrosQuery = useCentrosPublicos();

  const [step, setStep] = useState<Step>("solicitar");
  const [tipo, setTipo] = useState<Tipo>("identidad");
  const [numeroIdentidad, setNumeroIdentidad] = useState("");
  const [codigoEmpleado, setCodigoEmpleado] = useState("");
  const [centroSaludId, setCentroSaludId] = useState("");
  const [step1Error, setStep1Error] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step2Errors, setStep2Errors] = useState<Record<string, string>>({});

  const solicitarMutation = useMutation({
    mutationFn: forgotPasswordRequest,
    onSuccess: ({ userId: id }) => {
      setUserId(id);
      setStep("canjear");
      toast.success(t("forgotPassword.generated", "Código generado. Revisa la consola del backend."));
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "No encontramos esa cuenta")),
  });

  const canjearMutation = useMutation({
    mutationFn: resetPasswordRequest,
    onSuccess: () => {
      toast.success(t("forgotPassword.updated", "Contraseña actualizada. Ya puedes iniciar sesión."));
      navigate("/login", { replace: true });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t("forgotPassword.update_error", "No se pudo actualizar la contraseña"))),
  });

  // Paso 1: pide el codigo de recuperacion segun el tipo de cuenta elegido
  const onSubmitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);

    const raw: ForgotPasswordInput =
      tipo === "identidad"
        ? { tipo: "identidad", numeroIdentidad }
        : { tipo: "empleado", codigoEmpleado, centroSaludId };

    const parsed = forgotPasswordSchema.safeParse(raw);
    if (!parsed.success) {
      setStep1Error(parsed.error.issues[0]?.message ?? "Datos inválidos");
      return;
    }
    solicitarMutation.mutate(parsed.data);
  };

  // Paso 2: valida el codigo recibido y actualiza la contrasena
  const onSubmitStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Errors({});

    const parsed = resetPasswordSchema.safeParse({
      userId: userId ?? "",
      codigo,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        errs[String(issue.path[0])] = issue.message;
      }
      setStep2Errors(errs);
      return;
    }
    canjearMutation.mutate(parsed.data);
  };

  const opcionesCentros = (centrosQuery.data ?? []).map((c) => ({
    value: String(c.id),
    label: c.nombre,
  }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo width={140} />
        </div>

        <div className="card-surface p-8">
          {step === "solicitar" ? (
            <>
              <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 mb-2">{t("forgotPassword.small", "Recuperar acceso")}</p>
              <h1 className="font-display text-2xl font-semibold text-neutral-900">{t("forgotPassword.title", "Olvidé mi contraseña")}</h1>
              <p className="mt-1 text-sm text-neutral-600 font-body">{t("forgotPassword.desc", "Te generaremos un código de un solo uso para crear una contraseña nueva.")}</p>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setTipo("identidad")}
                  className={`flex-1 h-10 rounded-md border text-sm font-body font-medium ${tipo === "identidad" ? "border-primary-600 bg-primary-50 text-primary-700" : "border-neutral-300 text-neutral-700"}`}
                >
                  {t("forgotPassword.type_parent", "Soy padre/encargado")}
                </button>
                <button
                  type="button"
                  onClick={() => setTipo("empleado")}
                  className={`flex-1 h-10 rounded-md border text-sm font-body font-medium ${tipo === "empleado" ? "border-primary-600 bg-primary-50 text-primary-700" : "border-neutral-300 text-neutral-700"}`}
                >
                  {t("forgotPassword.type_staff", "Soy personal/admin")}
                </button>
              </div>

              <form onSubmit={onSubmitStep1} className="mt-5" noValidate>
                {tipo === "identidad" ? (
                  <div className="mb-4">
                    <label htmlFor="fp-identidad" className="block text-sm font-body font-medium text-neutral-700 mb-2">
{t("forgotPassword.labels.identity", "Número de identidad")}
                    </label>
                    <Input
                      id="fp-identidad"
                      placeholder="0801-1990-12345"
                      autoComplete="off"
                      fullWidth
                      value={numeroIdentidad}
                      onChange={(e) => setNumeroIdentidad(formatIdentidad(e.target.value))}
                    />
                  </div>
                ) : (
                  <>
                    <div className="mb-4">
                      <label htmlFor="fp-codigo" className="block text-sm font-body font-medium text-neutral-700 mb-2">
                        {t("forgotPassword.labels.employee_code", "Código de empleado")}
                      </label>
                      <Input
                        id="fp-codigo"
                        placeholder="ENF-001"
                        autoCapitalize="characters"
                        autoComplete="off"
                        fullWidth
                        value={codigoEmpleado}
                        onChange={(e) => setCodigoEmpleado(formatCodigoEmpleado(e.target.value))}
                      />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="fp-centro" className="block text-sm font-body font-medium text-neutral-700 mb-2">
                        {t("forgotPassword.labels.center", "Centro de salud")}
                      </label>
                      <Select
                        value={centroSaludId}
                        onChange={setCentroSaludId}
                        options={opcionesCentros}
                        placeholder={centrosQuery.isLoading ? t("login.center.loading", "Cargando centros...") : t("login.center.placeholder", "Selecciona un centro")}
                        fullWidth
                        disabled={centrosQuery.isLoading}
                      />
                    </div>
                  </>
                )}

                {step1Error && <p className="mb-3 text-sm text-danger-600 font-body">{step1Error}</p>}

                <Button type="submit" loading={solicitarMutation.isPending} fullWidth size="lg">
                  Generar código
                </Button>
              </form>
            </>
          ) : (
            <>
              <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 mb-2">{t("forgotPassword.step2_small", "Paso 2 de 2")}</p>
              <h1 className="font-display text-2xl font-semibold text-neutral-900">{t("forgotPassword.step2_title", "Ingresa tu código y elige una contraseña nueva")}</h1>

              <form onSubmit={onSubmitStep2} className="mt-5" noValidate>
                <div className="mb-4">
                  <label htmlFor="rp-codigo" className="block text-sm font-body font-medium text-neutral-700 mb-2">
                    {t("forgotPassword.labels.code", "Código de 6 dígitos")}
                  </label>
                  <Input
                    id="rp-codigo"
                    inputMode="numeric"
                    placeholder="123456"
                    autoComplete="one-time-code"
                    maxLength={6}
                    fullWidth
                    className="text-center font-mono text-lg tracking-widest"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    error={step2Errors.codigo}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="rp-password" className="block text-sm font-body font-medium text-neutral-700 mb-2">
                    {t("forgotPassword.labels.new_password", "Contraseña nueva")}
                  </label>
                  <Input
                    id="rp-password"
                    type="password"
                    autoComplete="new-password"
                    fullWidth
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={step2Errors.password}
                  />
                </div>

                <div className="mb-2">
                  <label htmlFor="rp-confirm" className="block text-sm font-body font-medium text-neutral-700 mb-2">
                    {t("forgotPassword.labels.confirm_password", "Confirmar contraseña")}
                  </label>
                  <Input
                    id="rp-confirm"
                    type="password"
                    autoComplete="new-password"
                    fullWidth
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={step2Errors.confirmPassword}
                  />
                </div>

                <Button type="submit" loading={canjearMutation.isPending} fullWidth size="lg" className="mt-4">
                  {t("forgotPassword.actions.update_password", "Actualizar contraseña")}
                </Button>

                <button
                  type="button"
                  onClick={() => setStep("solicitar")}
                  className="mt-3 w-full text-center text-sm text-primary-600 font-body font-medium hover:underline"
                >
                  {t("forgotPassword.actions.request_new", "← Solicitar un código nuevo")}
                </button>

                <div className="mt-4 p-3 rounded-md border border-neutral-300 bg-tint-cyan">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-600 mb-1">Dev</p>
                  <p className="text-xs text-neutral-700 font-body">
                    El código aparece en la consola del backend (<span className="font-mono">pnpm api</span>), igual que el OTP de registro.
                  </p>
                </div>
              </form>
            </>
          )}

          <p className="mt-6 text-center text-sm text-neutral-600 font-body">
            <Link to="/login" className="text-primary-600 font-medium hover:underline">
              {t("forgotPassword.back_to_login", "← Volver a iniciar sesión")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
