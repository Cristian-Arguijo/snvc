interface QrScannerProps {
  onCancel: () => void;
  onUseId: () => void;
}

export function QrScanner({ onCancel, onUseId }: QrScannerProps) {
  return (
    <div className="w-full max-w-md relative">
      <button
        type="button"
        onClick={onCancel}
        aria-label="Cerrar escáner"
        className="absolute -top-2 right-0 md:-right-4 md:-top-6 h-10 w-10 md:h-12 md:w-12 text-danger-600 font-display font-semibold text-2xl md:text-3xl leading-none hover:opacity-80"
      >
        ×
      </button>

      <div className="bg-neutral-200 rounded-md p-6 md:p-8 flex flex-col items-center">
        <p className="text-center text-sm md:text-base font-body font-semibold text-neutral-900 mb-6 md:mb-8 max-w-xs">
          Por favor, coloque el QR dentro del recuadro
        </p>

        <div className="w-48 h-48 md:w-64 md:h-64 border-4 border-brand-500 rounded-md flex items-center justify-center bg-white/30">
          <span className="text-5xl md:text-6xl text-neutral-300" aria-hidden>
            ▦
          </span>
        </div>
      </div>

      <p className="mt-6 text-center text-sm md:text-base font-display font-semibold text-danger-600">
        Si no tiene QR, use ID
      </p>
      <button
        type="button"
        onClick={onUseId}
        className="block mx-auto mt-1 text-sm md:text-base font-display font-semibold text-primary-600 hover:underline"
      >
        Cambiar a USAR ID →
      </button>
    </div>
  );
}
