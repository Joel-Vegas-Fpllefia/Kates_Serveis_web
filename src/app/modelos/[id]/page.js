// src/app/modelos/[id]/page.js
import { getCamperById } from "../../../lib/camperService";
import { notFound } from "next/navigation";
import { auth } from "../../../lib/auth.js";
import { prisma } from "../../../lib/prisma.js";
import { revalidatePath } from "next/cache";
import { handleClientBooking } from "../../admin/actions.js"; 

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function CamperDetailPage({ params }) {
  const { id } = await params;
  const camper = await getCamperById(id);

  if (!camper) notFound();

  const session = await auth();

  // 1. Cargamos los comentarios vinculados
  const comments = await prisma.comment.findMany({
    where: { camperModelId: id }, 
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  // 2. Cargamos las RESERVAS ACTIVAS de este modelo para mostrarlas en la UI
  // Traemos solo las reservas que terminan a partir de hoy para no mostrar historial viejo al cliente
  const activeBookings = await prisma.booking.findMany({
    where: { 
      camperModelId: id,
      endDate: { gte: new Date() }
    },
    orderBy: { startDate: "asc" }
  });

  async function handleAddComment(formData) {
    "use server";
    const content = formData.get("content");
    if (!session) return;

    await prisma.comment.create({
      data: {
        content,
        userId: session.user.id,
        camperModelId: id
      }
    });

    revalidatePath(`/modelos/${id}`);
  }

  return (
    <main className="pt-32 pb-20 bg-gray-900 text-white min-h-screen">
      <div className="max-w-[1400px] mx-auto px-10">
        
        {/* Graella Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          
          {/* Imatge Principal */}
          <div className="sticky top-32 h-[80vh]">
            <img
              src={camper.imageUrl}
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              alt={camper.name}
            />
          </div>

          {/* Informació de la Caravana */}
          <div className="flex flex-col justify-center py-20">
            <h1 className="text-6xl font-light tracking-tighter mb-6 uppercase text-white">
              {camper.name}
            </h1>
            <p className="text-2xl text-zinc-400 mb-12 italic font-serif tracking-tight">
              Desde {camper.pricePerDay}€ por jornada
            </p>

            <div className="space-y-12 mb-16 max-w-md">
              <div className="pt-8 border-t border-white/10">
                <h4 className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-4">
                  Descripción
                </h4>
                <p className="leading-relaxed text-zinc-300 font-light text-sm tracking-wide">
                  {camper.description}
                </p>
              </div>
            </div>

            {/* Característiques Tècniques */}
            <div className="grid grid-cols-2 gap-y-8 mt-12 border-t border-white/10 pt-10 mb-12">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Capacidad</h4>
                <p className="text-lg font-light text-zinc-200">4 Adultos</p>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Transmisión</h4>
                <p className="text-lg font-light text-zinc-200">Automática</p>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Combustible</h4>
                <p className="text-lg font-light text-zinc-200">Diésel (Euro 6)</p>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Licencia</h4>
                <p className="text-lg font-light text-zinc-200">Clase B</p>
              </div>
            </div>

            {/* ================= BLOC DE RESERVES INTERACTIU ================= */}
            <div className="border-t border-white/10 pt-8 max-w-md w-full space-y-6">
              
              {/* VISTA DE FECHAS OCUPADAS */}
              <div className="bg-zinc-950/40 p-4 border border-white/5">
                <h4 className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 mb-3 font-bold">
                  📅 Fechas no disponibles:
                </h4>
                {activeBookings.length === 0 ? (
                  <p className="text-[11px] text-emerald-400 font-light tracking-wide">
                    ¡Totalmente disponible! No hay reservas programadas.
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-24 overflow-y-auto pr-2 scrollbar-thin">
                    {activeBookings.map((b) => (
                      <li key={b.id} className="text-xs font-mono text-zinc-400 flex justify-between border-b border-white/5 pb-1">
                        <span>Del {new Date(b.startDate).toLocaleDateString()}</span>
                        <span className="text-zinc-600">al</span>
                        <span>{new Date(b.endDate).toLocaleDateString()}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {session ? (
                /* FORMULARIO */
                <form action={handleClientBooking} className="space-y-4">
                  <input type="hidden" name="camperModelId" value={camper.id} />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-zinc-400 mb-1">Recogida</label>
                      <input 
                        name="startDate" 
                        type="date" 
                        required 
                        min={new Date().toISOString().split('T')[0]} 
                        className="w-full bg-zinc-800 border border-white/10 p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-white/20" 
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-zinc-400 mb-1">Devolución</label>
                      <input 
                        name="endDate" 
                        type="date" 
                        required 
                        className="w-full bg-zinc-800 border border-white/10 p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-white/20" 
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-white text-black py-4 text-xs uppercase tracking-[0.4em] font-semibold hover:bg-zinc-200 transition-colors"
                  >
                    Confirmar Reserva
                  </button>
                </form>
              ) : (
                /* LOGIN REQUERIDO */
                <div className="bg-zinc-800/40 border border-white/5 p-6 text-center space-y-3">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                    🔒 Inicia sesión para comprobar disponibilidad
                  </p>
                  <a 
                    href="/login" 
                    className="block w-full bg-zinc-700 hover:bg-zinc-600 text-white py-3 text-xs font-bold uppercase tracking-widest transition-colors text-center"
                  >
                    Iniciar Sesión
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* --- SECCIÓ DE COMENTARIS --- */}
        <div className="max-w-3xl mt-32 border-t border-white/10 pt-16">
          <h2 className="text-xs uppercase tracking-[0.3em] text-zinc-400 mb-12">
            Opiniones de la comunidad
          </h2>

          <div className="space-y-8 mb-12">
            {comments.length === 0 ? (
              <p className="text-[10px] uppercase tracking-widest opacity-40">
                No hay valoraciones para este modelo todavía.
              </p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="border-b border-white/5 pb-6">
                  <div className="flex justify-between text-[9px] uppercase tracking-[0.2em] opacity-40 mb-2">
                    <span className="font-semibold text-white">{comment.user?.name || comment.user?.email}</span>
                    <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-zinc-300 font-light">{comment.content}</p>
                </div>
              ))
            )}
          </div>

          {session ? (
            <form action={handleAddComment} className="space-y-4 max-w-xl">
              <label className="block text-[10px] uppercase tracking-widest text-zinc-400">
                Escribe una reseña
              </label>
              <textarea
                name="content"
                required
                rows="4"
                className="w-full rounded-sm bg-zinc-800/50 p-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/30 border border-white/10 placeholder-zinc-600"
                placeholder="Comparte tu experiencia con este vehículo..."
              ></textarea>
              <button
                type="submit"
                className="bg-white text-black px-6 py-3 text-[10px] uppercase tracking-widest font-bold hover:bg-zinc-200 transition-colors"
              >
                Publicar comentario
              </button>
            </form>
          ) : (
            <div className="bg-white/5 border border-white/10 p-6 text-center rounded-sm text-[10px] uppercase tracking-[0.2em] text-zinc-400">
              🔒 Para dejar una opinión, debes{" "}
              <a href="/login" className="underline text-white font-bold hover:opacity-70 transition-opacity">
                iniciar sesión
              </a>.
            </div>
          )}
        </div>

      </div>
    </main>
  );
}