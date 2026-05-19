'use client'; // Los componentes de error deben ser Client Components

import { useEffect } from 'react';

export default function BookingError({ error, reset }) {
  useEffect(() => {
    // Opcional: Podrías loguear el error en un servicio como Sentry
    console.error(error);
  }, [error]);

  return (
    <main className="pt-40 pb-20 bg-gray-900 text-white min-h-screen flex items-center justify-center px-10">
      <div className="max-w-md w-full bg-gray-800 border border-red-500/20 p-8 text-center space-y-6 rounded-sm">
        <h2 className="text-xs uppercase tracking-[0.3em] text-red-400 font-bold">
          ❌ Error en la Reserva
        </h2>
        <p className="text-sm text-zinc-300 leading-relaxed font-light">
          {error.message || "No se ha podido procesar la reserva debido a un conflicto de fechas o disponibilidad."}
        </p>
        <div className="pt-4 flex gap-4">
          <button
            onClick={() => reset()}
            className="flex-1 bg-white text-black py-3 text-xs uppercase tracking-widest font-bold hover:bg-zinc-200 transition-colors"
          >
            Reintentar
          </button>
          <a
            href="/#modelos"
            className="flex-1 bg-zinc-700 text-white py-3 text-xs uppercase tracking-widest font-bold hover:bg-zinc-600 transition-colors block text-center"
          >
            Ver Flota
          </a>
        </div>
      </div>
    </main>
  );
}
#joel