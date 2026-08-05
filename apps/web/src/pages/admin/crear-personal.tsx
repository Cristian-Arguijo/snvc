import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiClient } from "@/api/client";
import { useToast } from "@/components/ui/toast";
import { useTranslation } from "@/i18n/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { useCrearPersonal } from "@/hooks/use-admin";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/hooks/use-auth"

interface Centro {
  id: number;
  nombre: string;
  codigo: string;
}

// Reglas de validacion del formulario de nuevo personal. Cada campo
// tiene su propio mensaje de error para mostrar debajo del input.
const crearSchema = z.object({
  numeroIdentidad: z
    .string()
    .min(13, "Formato: 0801-1990-12345")
    .regex(/^\d{4}-\d{4}-\d{5}$/, "Formato: 0801-1990-12345"),
  nombres: z.string().min(2, "Mínimo 2 caracteres"),
  apellidos: z.string().min(2, "Mínimo 2 caracteres"),
  telefono: z.string().min(8, "Teléfono debe tener 8 dígitos").regex(/^\d{8}$/, "Solo dígitos"),
  sexo: z.enum(["M", "F", "O"]),
  fechaNacimiento: z.string().min(1, "Fecha obligatoria"),
  codigoEmpleado: z.string().regex(/^[A-Z]{3}-\d{3}$/, "Formato: XXX-001"),
  centroSaludId: z.string().min(1, "Selecciona un centro"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  confirmPassword: z.string().min(8, "Mínimo 8 caracteres"),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type CrearForm = z.infer<typeof crearSchema>;

function formatIdentidad(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 13)
  const part1 = digits.slice(0, 4)
  const part2 = digits.slice(4, 8)
  const part3 = digits.slice(8, 13)
  if (digits.length > 8) return `${part1}-${part2}-${part3}`
  if (digits.length > 4) return `${part1}-${part2}`
  return part1
}

function formatTelefono(value: string): string {
  return value.replace(/\D/g, "").slice(0, 8)
}

function formatCodigoEmpleado(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "")
  const letters = cleaned.slice(0, 3).replace(/[^A-Z]/g, "")
  const numbers = cleaned.slice(3, 6).replace(/[^0-9]/g, "")
  if (numbers.length > 0) return `${letters}-${numbers}`
  return letters
}

// Formulario para que el administrador cree una cuenta nueva de
// personal de salud (enfermera o enfermero) en uno de sus centros.
export function AdminCrearPersonalPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { status } = useAuth()

  // Centros donde el admin puede crear personal (solo se piden si ya hay sesion)
  const centrosQuery = useQuery({
    queryKey: ["centros", "me"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ items: Centro[] }>("/me/centros")
      return data.items
    },
    enabled: status === "authed"
  })
  const opcionesCentros = (centrosQuery.data ?? []).map((c) => ({
    value: String(c.id),
    label: c.nombre,
  }))

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CrearForm>({
    resolver: zodResolver(crearSchema),
    defaultValues: {
      numeroIdentidad: "",
      nombres: "",
      apellidos: "",
      telefono: "",
      sexo: "M",
      fechaNacimiento: "",
      codigoEmpleado: "",
      centroSaludId: "",
      password: "",
      confirmPassword: "",
    },
  })

  const crear = useCrearPersonal();

  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => () => setServerError(null), []);

  // Envia el formulario a la API. Si el backend responde con error
  // (ej. codigo de empleado repetido) se muestra arriba del formulario.
  const onSubmit = (values: CrearForm) => {
    setServerError(null);
    crear.mutate(
      {
        numeroIdentidad: values.numeroIdentidad,
        nombres: values.nombres,
        apellidos: values.apellidos,
        telefono: values.telefono,
        sexo: values.sexo,
        fechaNacimiento: values.fechaNacimiento,
        codigoEmpleado: values.codigoEmpleado,
        centroSaludId: Number(values.centroSaludId),
        password: values.password,
      },
      {
        onSuccess: () => {
          toast.success(t("admin.createStaff.create_success", "Personal creado"));
          navigate("/admin/personal", { replace: true });
        },
        onError: (err) => {
          const msg = getApiErrorMessage(err, t("admin.createStaff.create_error", "No se pudo crear el personal"));
          setServerError(msg);
          toast.error(msg);
        },
      }
    );
  };

  return (
    <div>
      <div className="mb-3 md:hidden">
        <Link to="/admin/personal" className="text-sm text-primary-600 font-body font-medium hover:underline">
          {t("admin.createStaff.back", "← Personal")}
        </Link>
      </div>

      <header className="mb-4 md:mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-neutral-900 leading-tight">
          {t("admin.createStaff.title", "Crear nuevo personal")}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 font-body">
          {t(
            "admin.createStaff.description",
            "La enfermera o enfermero podrá iniciar sesión con el código y contraseña que definas.",
          )}
        </p>
      </header>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={t("admin.createStaff.identity", "Número de identidad")}
              placeholder={t("admin.createStaff.identity_placeholder", "0801-1990-12345")}
              value={watch("numeroIdentidad") ?? ""}
              {...register("numeroIdentidad", {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  setValue("numeroIdentidad", formatIdentidad(e.target.value), { shouldValidate: true })
                },
              })}
              error={errors.numeroIdentidad?.message}
              fullWidth
            />
            <Input
              label={t("admin.createStaff.employee_code", "Código de empleado")}
              placeholder={t("admin.createStaff.employee_code_placeholder", "ENF-001")}
              {...register("codigoEmpleado", {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  const formatted = formatCodigoEmpleado(e.target.value)
                  setValue("codigoEmpleado", formatted, { shouldValidate: true })
                }
              })}
              error={errors.codigoEmpleado?.message}
              fullWidth
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label={t("admin.createStaff.names", "Nombres")} {...register("nombres")} error={errors.nombres?.message} fullWidth />
            <Input label={t("admin.createStaff.lastnames", "Apellidos")} {...register("apellidos")} error={errors.apellidos?.message} fullWidth />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label={t("admin.createStaff.phone", "Teléfono")}
              placeholder={t("admin.createStaff.phone_placeholder", "9999-9999")}
              value={watch("telefono") ?? ""}
              {...register("telefono", {
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  setValue("telefono", formatTelefono(e.target.value), { shouldValidate: true })
                },
              })}
              error={errors.telefono?.message}
              fullWidth
            />
            <Select
              label={t("admin.createStaff.sex", "Sexo")}
              value={watch("sexo")}
              onChange={(v) => setValue("sexo", v as "M" | "F" | "O")}
              options={[
                { value: "M", label: t("admin.createStaff.sex_male", "Masculino") },
                { value: "F", label: t("admin.createStaff.sex_female", "Femenino") },
                { value: "O", label: t("admin.createStaff.sex_other", "Otro") },
              ]}
              error={errors.sexo?.message}
              fullWidth
            />
            <Input
              label={t("admin.createStaff.birthdate", "Fecha de nacimiento")}
              type="date"
              {...register("fechaNacimiento")}
              error={errors.fechaNacimiento?.message}
              fullWidth
            />
          </div>

          <Select
            label={t("admin.createStaff.center", "Centro de salud")}
            placeholder={centrosQuery.isLoading ? 
              t("admin.createStaff.center_loading", "Cargando centros...") 
              : centrosQuery.data?.length === 0
                ? t("admin.createStaff.center_empty", "No tienes centros vinculados.")  
              : t("admin.createStaff.center", "Selecciona un centro")}
            value={watch("centroSaludId") ?? ""}
            onChange={(v) => setValue("centroSaludId", v, { shouldValidate: true })}
            options={opcionesCentros}
            error={
              centrosQuery.data?.length === 0
                ? t("admin.createStaff.center_empty_help", "Contacta al super admin para vincularte a un centro.")
                : errors.centroSaludId?.message}
            disabled={centrosQuery.isLoading}
            fullWidth
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Input
                label={t("admin.createStaff.password", "Contraseña")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                error={errors.password?.message}
                hint={t("admin.createStaff.password_hint", "Mínimo 8 caracteres")}
                fullWidth
                trailingSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-xs text-primary-600 font-medium hover:underline"
                  >
                    {showPassword ? t("admin.createStaff.hide_password", "Ocultar") : t("admin.createStaff.show_password", "Ver")}
                  </button>
                }
              />
            </div>
            <Input
              label={t("admin.createStaff.confirm_password", "Repetir contraseña")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
              fullWidth
            />
          </div>

          {serverError && (
            <div className="border-l-4 border-l-danger-500 bg-tint-red px-3 py-2 text-sm text-danger-600 font-body rounded-md">
              {serverError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => navigate("/admin/personal")}>
              {t("admin.createStaff.cancel", "Cancelar")}
            </Button>
            <Button type="submit" loading={isSubmitting || crear.isPending}>
              {t("admin.createStaff.submit", "Crear personal")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
