// src/app/mis-reservas/page.js
import { auth } from "../../lib/auth.js";
import { prisma } from "../../lib/prisma.js";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import CancelButton from "../components/CancelButton.js";

export default async function MisReservasPage(props) {
  const session = await auth();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const searchParams = await props.searchParams;
  const editBookingId = searchParams?.edit;

  // CANCELAR RESERVA (Delete)
  async function handleCancelBooking(formData) {
    "use server";
    const id = formData.get("id");
    
    await prisma.booking.deleteMany({
      where: {
        id,
        userId: session.user.id
      }
    });

    revalidatePath("/mis-reservas");
  }

  // MODIFICAR FECHAS (Update)
  async function handleUpdateClientBooking(formData) {
    "use server";
    const id = formData.get("id");
    const startDate = new Date(formData.get("startDate"));
    const endDate = new Date(formData.get("endDate"));

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { camperModel: true }
    });

    if (!booking || booking.userId !== session.user.id) return;

    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalPrice = totalDays > 0 ? totalDays * booking.camperModel.pricePerDay : booking.camperModel.pricePerDay;

    await prisma.booking.update({
      where: { id },
      data: { startDate, endDate, totalPrice }
    });

    redirect("/mis-reservas");
  }

  const myBookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { camperModel: true },
    orderBy: { startDate: "asc" }
  });

  return (
    <main className="pt-32 pb-20 px-10 bg-gray-900 min-h-screen text-white">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-light uppercase tracking-tighter">
          Mis <span className="text-zinc-500">Reservas</span>
        </h1>
        
        <div className="space-y-4">
          {myBookings.length === 0 ? (
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Aún no tienes ningún viaje programado.</p>
          ) : (
            myBookings.map(b => {
              const isEditing = editBookingId === b.id;

              return (
                <div key={b.id} className="bg-gray-800 p-5 border border-white/5 flex flex-col space-y-4">
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wide text-zinc-200">{b.camperModel?.name}</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Del {new Date(b.startDate).toLocaleDateString()} al {new Date(b.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] text-zinc-500 uppercase">Precio Total</p>
                        <p className="text-lg font-mono text-emerald-400 font-bold">{b.totalPrice.toFixed(2)}€</p>
                      </div>

                      <div className="flex gap-3 text-[10px] font-bold uppercase tracking-wider">
                        <a href={`/mis-reservas?edit=${b.id}`} className="text-blue-400 hover:underline">
                          Modificar
                        </a>
                        
                        {/* FORMULARIO CORREGIDO: Sin onSubmit de cliente */}
                        <form action={handleCancelBooking}>
                          <input type="hidden" name="id" value={b.id} />
                          <CancelButton /> {/* ← El botón controla la interacción de forma segura */}
                        </form>
                      </div>
                    </div>
                  </div>

                  {isEditing && (
                    <form action={handleUpdateClientBooking} className="bg-zinc-900/60 p-4 border border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <input type="hidden" name="id" value={b.id} />
                      <div>
                        <label className="block text-[9px] uppercase text-zinc-400 mb-1">Nueva fecha inicio</label>
                        <input 
                          name="startDate" 
                          type="date" 
                          required 
                          defaultValue={new Date(b.startDate).toISOString().split('T')[0]} 
                          className="w-full bg-zinc-800 text-xs border border-white/10 p-2 text-white focus:outline-none" 
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase text-zinc-400 mb-1">Nueva fecha fin</label>
                        <input 
                          name="endDate" 
                          type="date" 
                          required 
                          defaultValue={new Date(b.endDate).toISOString().split('T')[0]} 
                          className="w-full bg-zinc-800 text-xs border border-white/10 p-2 text-white focus:outline-none" 
                        />
                      </div>
                      <div className="flex gap-2 text-[10px] font-bold uppercase">
                        <button type="submit" className="bg-emerald-500 text-black px-4 py-2 flex-1 hover:bg-emerald-600 transition-colors">
                          Guardar
                        </button>
                        <a href="/mis-reservas" className="bg-zinc-700 text-white px-3 py-2 flex items-center justify-center hover:bg-zinc-600 transition-colors">
                          X
                        </a>
                      </div>
                    </form>
                  )}

                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}