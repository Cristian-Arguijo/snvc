import { useReducer, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "@/i18n/i18n";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  ROLES,
  registerStep1Schema,
  registerStep2Schema,
  registerStep3Schema,
  type RegisterStep1Input,
  type RegisterStep2Input,
  type RegisterStep3Input,
} from "@sncv/shared";
import { formatIdentidad } from "@sncv/shared";
import { registerRequest } from "@/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { Logo } from "@/components/ui/logo";
import { getApiErrorMessage } from "@/api/client";
import { cn } from "@/lib/cn";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";

interface CentroBasico {
  id: number;
  nombre: string;
  codigo: string;
}

function useCentros() {
  return useQuery({
    queryKey: ["centros", "public"],
    queryFn: async () => {
      const { data } = await apiClient.get<{ items: CentroBasico[] }>("/centros");
      return data.items;
    },
  });
}

const CODIGOS_AREA = [
  { value: "+504", label: "Honduras (+504)" },
  { value: "+502", label: "Guatemala (+502)" },
  { value: "+503", label: "El Salvador (+503)" },
  { value: "+505", label: "Nicaragua (+505)" },
  { value: "+52", label: "México (+52)" },
  { value: "+1", label: "EE. UU./Canadá (+1)" },
]

function AreaCodeSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (codigoArea: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative w-full">
      <label className="field-label">Código de área</label>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="h-10 w-full rounded-md border border-neutral-300 bg-white px-3 pr-9 text-left text-sm font-body text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
      >
        {value}
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-neutral-500" aria-hidden>
          ▾
        </span>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md border border-neutral-300 bg-white py-1 shadow-lg"
        >
          {CODIGOS_AREA.map((codigo) => (
            <li key={codigo.value} role="option" aria-selected={codigo.value === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(codigo.value)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm font-body text-neutral-900 hover:bg-primary-50 focus-visible:bg-primary-50 focus-visible:outline-none"
              >
                {codigo.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function formatTelefono(value: string, codigoArea: string): string {
  const digits = value.replace(/\D/g, "")

  if (codigoArea === "+1") {
    const number = digits.slice(0, 10)
    if (number.length <= 3) return number ? `(${number}` : ""
    if (number.length <= 6) return `(${number.slice(0, 3)}) ${number.slice(3)}`
    return `(${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6)}`
  }

  if (codigoArea === "+52") {
    const number = digits.slice(0, 10)
    return [number.slice(0, 3), number.slice(3, 6), number.slice(6)].filter(Boolean).join(" ")
  }

  const number = digits.slice(0, 8)
  return number.length > 4 ? `${number.slice(0, 4)}-${number.slice(4)}` : number
}

type Step = 1 | 2 | 3;

// Guarda en que paso vamos y los datos que se acumulan de cada paso
// (los 3 pasos juntos arman el body que se manda al registrar)
interface State {
  step: Step;
  data: Partial<RegisterStep1Input & RegisterStep2Input & RegisterStep3Input>;
}

type Action =
  | { type: "next"; data: Partial<State["data"]> }
  | { type: "back" }
  | { type: "goto"; step: Step };

// Reducer del wizard de registro: avanza guardando lo que se lleno,
// retrocede sin perder los datos ya cargados
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "next":
      return { step: Math.min(3, state.step + 1) as Step, data: { ...state.data, ...action.data } };
    case "back":
      return { ...state, step: Math.max(1, state.step - 1) as Step };
    case "goto":
      return { ...state, step: action.step };
  }
}

// Registro de un padre/encargado nuevo, en 3 pasos: datos
// personales, contrasena y centro de salud. Al final se manda todo
// junto y se pide el codigo OTP para activar la cuenta.
export function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(reducer, { step: 1, data: {} });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const centrosQuery = useCentros();
  const opcionesCentros = (centrosQuery.data ?? []).map((c) => ({
    value: String(c.id),
    label: c.nombre,
  }));

  const mutation = useMutation({
    mutationFn: registerRequest,
    onSuccess: (data) => {
      toast.success(t("register.success_toast", "Te enviamos un código de verificación"));
      navigate("/verify-otp", {
        replace: true,
        state: { userId: data.userId }
      });
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, "No pudimos completar el registro");
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  return (
    <div className="min-h-screen flex bg-white relative">
      <button type="button" onClick={() => navigate("/login", { replace: true })} aria-label={t("common.back", "Volver")} className="absolute top-5 left-5 z-10 h-11 w-11 flex items-center justify-center text-danger-600 hover:bg-neutral-100 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <Logo width={120} />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-widest text-neutral-600 mb-2">{t("register.small", "Registro")}</p>
          <h1 className="font-display text-3xl font-semibold text-primary-600 leading-tight">{t("register.title", "Crear cuenta")}</h1>
          <p className="mt-2 text-sm text-neutral-600 font-body">
            {t("register.step_progress", "Paso {step} de 3 · {title}")
              .replace("{step}", String(state.step))
              .replace("{title}", t(`register.step_titles.${state.step}`, stepTitle(state.step)))}
          </p>

          <Stepper currentStep={state.step} />

          <div className="mt-6 card-surface p-6">
            {state.step === 1 && <Step1 onNext={(d) => dispatch({ type: "next", data: d })} initial={state.data} />}
            {state.step === 2 && (
              <Step2 onBack={() => dispatch({ type: "back" })} onNext={(d) => dispatch({ type: "next", data: d })} />
            )}
            {state.step === 3 && (
              <Step3
                initial={state.data}
                onBack={() => dispatch({ type: "back" })}
                centrosQuery={centrosQuery}
                opcionesCentros={opcionesCentros}
                onSubmit={(d) => {
                  setErrorMessage(null);
                  mutation.mutate({ ...(state.data as RegisterStep1Input & RegisterStep2Input), ...d });
                }}
                isSubmitting={mutation.isPending}
                errorMessage={errorMessage}
              />
            )}
          </div>

          <p className="mt-6 text-sm text-neutral-700 font-body text-center">
            {t("register.already", "¿Ya tienes cuenta?\nInicia sesión").split("\n")[0]} {" "}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">
              {t("register.already", "¿Ya tienes cuenta?\nInicia sesión").split("\n")[1]}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function stepTitle(step: Step): string {
  return { 1: "Datos personales", 2: "Contraseña", 3: "Rol y centro" }[step];
}

function Stepper({ currentStep }: { currentStep: Step }) {
  const { t } = useTranslation();
  const labels: Array<{ step: Step; title: string }> = [
    { step: 1, title: t("register.stepper.1", "Datos") },
    { step: 2, title: t("register.stepper.2", "Contraseña") },
    { step: 3, title: t("register.stepper.3", "Rol y centro") },
  ];
  return (
    <ol className="mt-6 flex items-center gap-2">
      {labels.map((l, i) => {
        const isActive = l.step === currentStep;
        const isDone = l.step < currentStep;
        return (
          <li key={l.step} className="flex items-center gap-2 flex-1">
            <span
              className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono font-semibold border",
                isDone && "bg-primary-600 text-white border-primary-600",
                isActive && "bg-white text-primary-600 border-primary-600",
                !isDone && !isActive && "bg-white text-neutral-500 border-neutral-300",
              )}
            >
              {isDone ? "✓" : l.step}
            </span>
            <span
              className={cn(
                "text-xs font-body",
                isActive ? "text-neutral-900 font-medium" : "text-neutral-600",
              )}
            >
              {l.title}
            </span>
            {i < labels.length - 1 && <span className="flex-1 h-px bg-neutral-300" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function Step1({
  onNext,
  initial,
}: {
  onNext: (d: RegisterStep1Input) => void;
  initial: Partial<RegisterStep1Input>;
}) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterStep1Input>({
    resolver: zodResolver(registerStep1Schema),
    defaultValues: {
      numeroIdentidad: initial.numeroIdentidad ?? "",
      nombres: initial.nombres ?? "",
      apellidos: initial.apellidos ?? "",
      codigoArea: initial.codigoArea ?? "+504",
      telefono: initial.telefono ?? "",
      sexo: initial.sexo,
      fechaNacimiento: initial.fechaNacimiento ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4" noValidate>
      <Input label={t("register.labels.identity", "Número de identidad")} placeholder={t("register.labels.identity_placeholder", "0801-1990-12345")} value={watch("numeroIdentidad") ?? ""} {...register("numeroIdentidad", {
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            const formatted = formatIdentidad(e.target.value)
            setValue("numeroIdentidad", formatted, { shouldValidate: true })
          },
        })} error={errors.numeroIdentidad?.message} />
      <Input label={t("register.labels.names", "Nombres")} {...register("nombres")} error={errors.nombres?.message} />
      <Input label={t("register.labels.lastnames", "Apellidos")} {...register("apellidos")} error={errors.apellidos?.message} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AreaCodeSelect
          value={watch("codigoArea") ?? ""}
          onChange={(codigoArea) => {
            setValue("codigoArea", codigoArea as RegisterStep1Input["codigoArea"], { shouldValidate: true })
            setValue("telefono", "", { shouldValidate: true })
          }}
        />
        <input type="hidden" {...register("codigoArea")} />
        <Input
          label={t("register.labels.phone", "Teléfono")}
          placeholder={watch("codigoArea") === "+1" ? "(999) 999-9999" : watch("codigoArea") === "+52" ? "999 999 9999" : t("register.labels.phone_placeholder", "9999-9999")}
          value={watch("telefono") ?? ""}
          className="sm:col-span-2"
          {...register("telefono", {
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              const formatted = formatTelefono(e.target.value, watch("codigoArea") ?? "+504")
              setValue("telefono", formatted, { shouldValidate: true })
            },
          })}
          error={errors.telefono?.message}
          fullWidth
        />
      </div>
      <Select label={t("register.labels.sex", "Sexo")} value={watch("sexo")} onChange={(v) => {if (v !== "") {setValue("sexo", v as "M" | "F" | "O")}}} options={[{ value: "", label: t("register.labels.sex_placeholder", "Selecciona") },{ value: "M", label: t("register.labels.male", "Masculino") }, { value: "F", label: t("register.labels.female", "Femenino") }, { value: "O", label: t("register.labels.other", "Otro") }]} error={errors.sexo?.message} fullWidth />
      <Input label={t("register.labels.birthdate", "Fecha de nacimiento")} max={new Date().toISOString().split("T")[0]} type="date" {...register("fechaNacimiento")} error={errors.fechaNacimiento?.message} fullWidth />
      <div className="flex justify-end pt-2">
        <Button type="submit">{t("register.actions.continue", "Continuar →")}</Button>
      </div>
    </form>
  );
}

function Step2({ onBack, onNext }: { onBack: () => void; onNext: (d: RegisterStep2Input) => void }) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterStep2Input>({
    resolver: zodResolver(registerStep2Schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4" noValidate>
      <Input
        label={t("register.labels.password", "Contraseña")}
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        hint={t("register.hints.password_min", "Mínimo 8 caracteres")}
        fullWidth
        autoFocus
        {...register("password")}
      />
      <Input
        label={t("register.labels.confirm_password", "Repetir contraseña")}
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        fullWidth
        {...register("confirmPassword")}
      />
      <div className="flex justify-between pt-2">
        <Button type="button" variant="ghost" onClick={onBack}>
          {t("common.back", "Volver")}
        </Button>
        <Button type="submit">Continuar →</Button>
      </div>
    </form>
  );
}

function Step3({
  initial,
  onBack,
  onSubmit,
  isSubmitting,
  errorMessage,
  centrosQuery,
  opcionesCentros,
}: {
  initial: Partial<RegisterStep3Input>;
  onBack: () => void;
  onSubmit: (d: RegisterStep3Input) => void;
  isSubmitting: boolean;
  errorMessage: string | null;
  centrosQuery: ReturnType<typeof useCentros>;
  opcionesCentros: { value: string; label: string }[];
}) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterStep3Input>({
    resolver: zodResolver(registerStep3Schema),
    defaultValues: {
      rol: ROLES.PADRE_ENCARGADO,
      centroId: initial.centroId ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <input type="hidden" {...register("rol")} value={ROLES.PADRE_ENCARGADO} />
      <Select
        label={t("register.labels.center", "Centro de salud")}
        placeholder={centrosQuery.isLoading ? t("login.center.loading", "Cargando centros...") : t("login.center.placeholder", "Selecciona un centro")}
        value={watch("centroId")}
        onChange={(v) => setValue("centroId", v)}
        options={opcionesCentros}
        error={errors.centroId?.message}
        disabled={centrosQuery.isLoading}
        fullWidth
      />
      <input type="hidden" {...register("centroId")} />

      {errorMessage && (
        <div className="border-l-4 border-l-danger-500 bg-tint-red px-3 py-2 text-sm text-danger-600 font-body rounded-md">
          {errorMessage}
        </div>
      )}

      <div className="flex justify-between pt-2">
        <Button type="button" variant="ghost" onClick={onBack} disabled={isSubmitting}>
          {t("common.back", "Volver")}
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {t("register.actions.create", "Crear cuenta y enviar OTP")}
        </Button>
      </div>
    </form>
  );
}
