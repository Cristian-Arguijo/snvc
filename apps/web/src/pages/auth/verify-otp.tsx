import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { otpSchema, type OtpInput } from "@sncv/shared";
import { verifyOtpRequest } from "@/api/auth";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { getApiErrorMessage } from "@/api/client";
import { cn } from "@/lib/cn";
import { useTranslation } from "@/i18n/i18n";

const OTP_LENGTH = 6;

// Pantalla de verificacion del codigo de 6 digitos que llega tras
// registrarse. Cada digito tiene su propio input para que se sienta
// como los codigos SMS que la gente ya conoce.
export function VerifyOtpPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { t } = useTranslation();
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const userId = (location.state as { userId?: string } | null)?.userId;

  useEffect(() => {
    if (!userId) {
      navigate("/register", { replace: true });
    }
  }, [userId, navigate]);

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: { userId: userId ?? "", code: "" },
  });

  const code = watch("code");

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  // Apenas se completan los 6 digitos, se manda el formulario solo
  // (el usuario no tiene que apretar un boton aparte)
  useEffect(() => {
    if (code.length === OTP_LENGTH) {
      handleSubmit((values) => mutation.mutate(values))();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const mutation = useMutation({
    mutationFn: verifyOtpRequest,
    onSuccess: (session) => {
      setSession(session);
      toast.success(t("verifyOtp.success", "Cuenta verificada"));
      navigate("/", { replace: true });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, t("verifyOtp.error_invalid", "Código inválido o expirado")));
      setValue("code", "");
      inputsRef.current[0]?.focus();
    },
  });

  // Reemplaza un digito puntual dentro del codigo sin tocar los demas
  const setCharAt = (index: number, value: string) => {
    const chars = (code.padEnd(OTP_LENGTH, " ")).split("");
    chars[index] = value || " ";
    const next = chars.join("").trimEnd();
    setValue("code", next, { shouldValidate: true });
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, "");
    if (!v) {
      setCharAt(index, "");
      return;
    }
    const ch = v[v.length - 1]!;
    setCharAt(index, ch);
    if (index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // Permite pegar el codigo completo (copiado del SMS o del correo)
  // en un solo paso, en vez de escribir digito por digito
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!text) return;
    setValue("code", text, { shouldValidate: true });
    const focusIdx = Math.min(text.length, OTP_LENGTH - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo width={140} />
        </div>

        <div className="card-surface p-8">
          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 mb-2">{t("verifyOtp.small", "Verificación")}</p>
          <h1 className="font-display text-2xl font-semibold text-neutral-900">{t("verifyOtp.title", "Ingresa tu código")}</h1>
          <p className="mt-1 text-sm text-neutral-600 font-body">{t("verifyOtp.desc", "Te enviamos un código de 6 dígitos al email con el que te registraste.")}</p>

          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-6" noValidate>
            <div className="flex justify-center gap-2" role="group" aria-label="Código OTP">
              {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputsRef.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={code[i] ?? ""}
                  onChange={(e) => handleChange(i, e)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={handlePaste}
                  className={cn(
                    "h-14 w-12 text-center text-2xl font-mono font-semibold rounded-md border bg-white",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600",
                    errors.code ? "border-danger-500" : "border-neutral-300",
                  )}
                      aria-label={t("verifyOtp.digit_label", `Dígito ${i + 1}`)}
                />
              ))}
            </div>
            {errors.code && <p className="mt-2 text-center text-sm text-danger-600 font-body">{errors.code.message}</p>}

            <Button
              type="submit"
              loading={isSubmitting || mutation.isPending}
              disabled={code.length !== OTP_LENGTH}
              fullWidth
              size="lg"
              className="mt-6"
            >
                  {t("verifyOtp.submit", "Verificar y entrar")}
            </Button>

            <p className="mt-4 text-center text-xs text-neutral-600 font-body">
                  {t("verifyOtp.no_code", "¿No recibiste el código?")}{" "}
                  <button type="button" className="text-primary-600 font-medium hover:underline">
                    {t("verifyOtp.resend", "Reenviar")}
                  </button>
            </p>

            <div className="mt-4 p-3 rounded-md border border-neutral-300 bg-tint-cyan">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-600 mb-1">{t("verifyOtp.dev_label", "Dev")}</p>
                  <p className="text-xs text-neutral-700 font-body">{t("verifyOtp.dev_hint", "El código OTP aparece en la consola del backend (pnpm api).")}</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
