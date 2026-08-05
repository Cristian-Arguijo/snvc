import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  loginIdentidadSchema,
  type AuthSession,
  type LoginIdentidadInput,
} from "@sncv/shared";
import { formatIdentidad } from "@sncv/shared";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/i18n/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/api/client";
import { loginConIdentidad } from "@/api/auth";

interface LoginIdFormProps {
  onSuccess: (session: AuthSession) => void | Promise<void>;
  onForgotPassword?: () => void;
}

export function LoginIdForm({ onSuccess, onForgotPassword }: LoginIdFormProps) {
  const toast = useToast();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginIdentidadInput>({
    resolver: zodResolver(loginIdentidadSchema),
    defaultValues: { numeroIdentidad: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: loginConIdentidad,
    onSuccess: (session) => onSuccess(session),
    onError: (err) => toast.error(getApiErrorMessage(err, "No pudimos iniciar sesión")),
  });

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="w-full max-w-sm flex flex-col">
      <h1 className="text-3xl md:text-4xl font-display font-semibold text-primary-600 mb-8 text-center">
        {t("login.title", "Iniciar Sesión")}
      </h1>

      <div className="mb-4">
        <label htmlFor="numeroIdentidad" className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2">
          {t("login.identity.label", "Número de identidad")}
        </label>
        <Input
          id="numeroIdentidad"
          placeholder={t("login.identity.placeholder", "Ingrese su identidad")}
          autoCapitalize="none"
          autoComplete="off"
          error={errors.numeroIdentidad?.message}
          fullWidth
          className="text-center"
          value={watch("numeroIdentidad") ?? ""}
          {...register("numeroIdentidad", {
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              const formatted = formatIdentidad(e.target.value)
              setValue("numeroIdentidad", formatted, { shouldValidate: true })
            },
          })}
        />
      </div>

      <div className="mb-2">
        <label htmlFor="password-id" className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2">
          {t("login.password", "Contraseña")}
        </label>
        <Input
          id="password-id"
          type="password"
          placeholder="Ingrese su contraseña"
          error={errors.password?.message}
          fullWidth
          className="text-center"
          {...register("password")}
        />
      </div>

      <button type="button" onClick={onForgotPassword} className="self-end text-sm md:text-base font-display font-semibold text-danger-600 hover:underline mb-6">
        {t("login.forgot", "Olvidé mi contraseña")}
      </button>

      <Button type="submit" loading={isSubmitting || mutation.isPending} fullWidth size="lg">
        {t("login.submit", "Iniciar Sesión")}
      </Button>

      <p className="mt-6 text-center text-sm text-neutral-600 font-body">
        {t("login.no_account", "¿No tiene una cuenta?")}{" "}
        <Link to="/register" className="text-primary-600 font-medium">
          {t("login.create_account", "Crear cuenta")}
        </Link>
      </p>
    </form>
  );
}
