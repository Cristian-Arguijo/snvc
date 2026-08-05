import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  formatFecha,
  verificarEmpleadoSchema,
  type VerificarEmpleadoInput,
  type EmpleadoVerificado,
  type InfanteBusqueda,
} from "@sncv/shared";
import {
  useVerificarEmpleado,
  useBuscarInfante,
  useInfantePendientes,
  useRegistrarVacuna,
} from "@/hooks/use-vacunas";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton, EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/api/client";

type Step = "identidad" | "buscar" | "formulario";

function doseLabel(n: number): string {
  if (n === 1) return "1ra dosis";
  if (n === 2) return "2da dosis";
  if (n === 3) return "3ra dosis";
  return `${n}ta dosis`;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function RegistrarVacunaPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState<Step>("identidad");
  const [empleado, setEmpleado] = useState<EmpleadoVerificado | null>(null);
  const [infante, setInfante] = useState<InfanteBusqueda | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [carnetId, setCarnetId] = useState("");
  const [lote, setLote] = useState("");
  const [fechaAplicacion, setFechaAplicacion] = useState(todayISO());

  const verificarEmpleado = useVerificarEmpleado();
  const infantesQuery = useBuscarInfante(debouncedSearch);
  const pendientesQuery = useInfantePendientes(infante?.id ?? null);
  const registrar = useRegistrarVacuna();

  const identidadForm = useForm<VerificarEmpleadoInput>({
    resolver: zodResolver(verificarEmpleadoSchema),
    defaultValues: { codigoEmpleado: "" },
  });

  const onVerificar = (values: VerificarEmpleadoInput) => {
    verificarEmpleado.mutate(values, {
      onSuccess: (data) => {
        setEmpleado(data);
        setStep("buscar");
      },
      onError: (err) => toast.error(getApiErrorMessage(err, "No pudimos verificar tu identidad")),
    });
  };

  const onSeleccionarInfante = (item: InfanteBusqueda) => {
    setInfante(item);
    setCarnetId("");
    setLote("");
    setFechaAplicacion(todayISO());
    setStep("formulario");
  };

  const onGuardar = () => {
    if (!empleado || !infante || !carnetId || !lote.trim() || !fechaAplicacion) {
      toast.error("Completa todos los campos");
      return;
    }
    registrar.mutate(
      {
        codigoEmpleado: empleado.codigoEmpleado,
        carnetId: Number(carnetId),
        lote: lote.trim(),
        fechaAplicacion,
      },
      {
        onSuccess: () => {
          toast.success("Vacuna registrada. Queda pendiente de verificación.");
          navigate("/vacunas");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "No se pudo registrar la vacuna")),
      },
    );
  };

  const goBack = () => {
    if (step === "formulario") {
      setStep("buscar");
      return;
    }
    if (step === "buscar") {
      setStep("identidad");
      setEmpleado(null);
      return;
    }
    navigate("/dashboard");
  };

  const pendienteOptions = (pendientesQuery.data ?? []).map((p) => ({
    value: p.carnetId,
    label: `${p.vacunaNombre} (${doseLabel(p.numeroDosis)})`,
  }));

  return (
    <div className="max-w-md mx-auto py-6 md:py-10">
      <button
        type="button"
        onClick={goBack}
        aria-label="Volver"
        className="mb-6 text-danger-500 text-2xl leading-none hover:opacity-80"
      >
        ←
      </button>

      <h1 className="text-3xl font-display font-semibold text-primary-600 text-center mb-8">
        Registrar vacuna
      </h1>

      {step === "identidad" && (
        <div>
          <h2 className="text-lg font-display font-semibold text-neutral-900 mb-1">
            Verificación de identidad
          </h2>
          <p className="text-sm text-neutral-600 font-body mb-5">
            Ingrese su código de empleado para habilitar el registro de vacunas
          </p>
          <form onSubmit={identidadForm.handleSubmit(onVerificar)} noValidate>
            <Input
              label="Código de empleado"
              placeholder="ENF-2025-"
              autoCapitalize="characters"
              autoComplete="off"
              error={identidadForm.formState.errors.codigoEmpleado?.message}
              fullWidth
              {...identidadForm.register("codigoEmpleado")}
            />
            <Button
              type="submit"
              fullWidth
              size="lg"
              className="mt-5"
              loading={verificarEmpleado.isPending}
            >
              Verificar identidad
            </Button>
          </form>
        </div>
      )}

      {step !== "identidad" && empleado && (
        <div className="rounded-md bg-tint-cyan p-4 mb-4">
          <p className="text-sm font-body font-semibold text-primary-700">
            Enf. {empleado.nombres} {empleado.apellidos}
          </p>
          <p className="text-xs text-primary-700/80 font-body mt-0.5">
            Centro de Salud - {empleado.centro.nombre}
          </p>
        </div>
      )}

      {step === "buscar" && (
        <div>
          <h2 className="text-lg font-display font-semibold text-neutral-900 mb-1">
            Buscar niño
          </h2>
          <p className="text-sm text-neutral-600 font-body mb-4">
            Busca por número de identidad o nombre del menor
          </p>
          <Input
            placeholder="Número de identidad o nombre"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            autoFocus
          />

          <div className="mt-4 space-y-2">
            {search.trim().length < 2 ? (
              <p className="text-sm text-neutral-500 font-body text-center py-6">
                Escribe al menos 2 caracteres para buscar.
              </p>
            ) : infantesQuery.isLoading ? (
              <Skeleton className="h-14 w-full" />
            ) : (infantesQuery.data ?? []).length === 0 ? (
              <p className="text-sm text-neutral-500 font-body text-center py-6">
                No encontramos niños con esos datos en este centro.
              </p>
            ) : (
              infantesQuery.data!.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSeleccionarInfante(item)}
                  className="w-full text-left rounded-md border border-neutral-300 bg-white p-3 hover:border-primary-600 hover:bg-tint-cyan transition-colors"
                >
                  <p className="font-body font-medium text-neutral-900">
                    {item.nombres} {item.apellidos}
                  </p>
                  <p className="text-xs text-neutral-600 font-mono mt-0.5">
                    {item.numeroIdentidad ?? "Sin identidad"} · {item.edad}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {step === "formulario" && infante && (
        <div>
          <div className="rounded-md bg-neutral-100 p-4 mb-4">
            <p className="text-sm font-body font-semibold text-neutral-900">
              {infante.nombres} {infante.apellidos}
            </p>
            <p className="text-xs text-neutral-600 font-body mt-0.5">
              Nac. {formatFecha(infante.fechaNacimiento)} - {infante.edad}
            </p>
          </div>

          {pendientesQuery.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : pendienteOptions.length === 0 ? (
            <EmptyState
              title="Sin vacunas pendientes"
              description="Este niño no tiene dosis pendientes de aplicar en su esquema."
            />
          ) : (
            <div className="space-y-4">
              <Select
                label="Vacuna aplicada"
                value={carnetId}
                onChange={setCarnetId}
                options={pendienteOptions}
                placeholder="Selecciona una vacuna"
                fullWidth
              />
              <Input
                label="Número de lote"
                placeholder="Ej. VPI-2026-089"
                value={lote}
                onChange={(e) => setLote(e.target.value)}
                fullWidth
              />
              <Input
                label="Fecha de aplicación"
                type="date"
                value={fechaAplicacion}
                max={todayISO()}
                onChange={(e) => setFechaAplicacion(e.target.value)}
                fullWidth
              />
              <Button
                fullWidth
                size="lg"
                onClick={onGuardar}
                loading={registrar.isPending}
              >
                Guardar Registro
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
