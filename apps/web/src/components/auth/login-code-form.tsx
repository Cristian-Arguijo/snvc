import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  loginEmpleadoSchema,
  type AuthSession,
  type LoginEmpleadoInput,
} from "@sncv/shared";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getApiErrorMessage } from "@/api/client";
import { loginConEmpleado } from "@/api/auth";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";

interface Centro {
  id: number;
  nombre: string;
  codigo: string;
}

function useCentros() {
  return useQuery({
    queryKey: ["centros", "public"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ items: Centro[] }>("/centros");
      return data.items;
    },
  });
}

function formatCodigoEmpleado(value: string): string {
  // Convertir a mayúsculas, eliminar no-alfanuméricos
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "")
  // Tomar máximo 3 letras + 3 números
  const letters = cleaned.slice(0, 3).replace(/[^A-Z]/g, "")
  const numbers = cleaned.slice(3, 6).replace(/[^0-9]/g, "")
  // Aplicar formato XXX-NNN
  if (numbers.length > 0) return `${letters}-${numbers}`
  return letters
}

interface LoginCodeFormProps {
  onSuccess: (session: AuthSession) => void | Promise<void>;
  onForgotPassword?: () => void;
}

export function LoginCodeForm({ onSuccess, onForgotPassword }: LoginCodeFormProps) {
  const toast = useToast();
  const centrosQuery = useCentros();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginEmpleadoInput>({
    resolver: zodResolver(loginEmpleadoSchema),
    defaultValues: { codigoEmpleado: "", centroSaludId: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: loginConEmpleado,
    onSuccess: (session) => onSuccess(session),
    onError: (err) => toast.error(getApiErrorMessage(err, "No pudimos iniciar sesión")),
  });

  const selectedCentro = watch("centroSaludId");

  const opcionesCentros = (centrosQuery.data ?? []).map((c) => ({
    value: String(c.id),
    label: c.nombre,
  }));
  const centrosError = centrosQuery.isError
    ? "No pudimos cargar los centros de salud"
    : undefined;
  const centrosLoading = centrosQuery.isLoading;

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="w-full max-w-sm flex flex-col">
      <h1 className="text-3xl md:text-4xl font-display font-semibold text-primary-600 mb-8 text-center">
        Iniciar Sesión
      </h1>

      <div className="mb-4">
        <label
          htmlFor="codigoEmpleado"
          className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2"
        >
          Número de empleado
        </label>
        <Input
          id="codigoEmpleado"
          placeholder="ENF-001"
          autoCapitalize="characters"
          autoComplete="off"
          value={watch("codigoEmpleado") ?? ""}
          {...register("codigoEmpleado", {
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              const formatted = formatCodigoEmpleado(e.target.value)
              setValue("codigoEmpleado", formatted, { shouldValidate: true })
            },
          })}
          error={errors.codigoEmpleado?.message}
          fullWidth
          className="text-center" />
      </div>

      <div className="mb-2">
        <label
          htmlFor="centroSaludId"
          className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2"
        >
          Centro de salud
        </label>
        <Select
          value={selectedCentro}
          onChange={(v) => setValue("centroSaludId", v, { shouldValidate: true })}
          options={opcionesCentros}
          placeholder={centrosLoading
            ? "Cargando centros..."
            : "Selecciona un centro"
          }
          error={centrosError ?? errors.centroSaludId?.message}
          fullWidth
          className="text-left"
          disabled={centrosLoading}
        />
      </div>
      <div className="mb-6">
        <label
          htmlFor="password"
          className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2"
        >
          Contraseña
        </label>

        <Input
          id="password"
          type="password"
          placeholder="********"
          autoComplete="current-password"
          error={errors.password?.message}
          fullWidth
          className="text-center"
          {...register("password")}
        />
      </div>

      <div className="mb-2">
        <label
          htmlFor="password-code"
          className="block text-center text-sm md:text-base font-body font-semibold text-primary-600 mb-2"
        >
          Contraseña
        </label>
        <Input
          id="password-code"
          type="password"
          placeholder="Ingrese su contraseña"
          autoComplete="current-password"
          error={errors.password?.message}
          fullWidth
          className="text-center"
          {...register("password")}
        />
      </div>

      <button
        type="button"
        onClick={onForgotPassword}
        className="self-end text-sm md:text-base font-display font-semibold text-danger-600 hover:underline mb-6 mt-2"
      >
        Olvidé mi contraseña
      </button>

      <Button type="submit" loading={isSubmitting || mutation.isPending} fullWidth size="lg">
        Iniciar Sesión
      </Button>

      <p className="mt-6 text-center text-sm text-neutral-600 font-body">
        ¿No tiene una cuenta?{" "}
        <Link to="/register" className="text-primary-600 font-medium">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}
