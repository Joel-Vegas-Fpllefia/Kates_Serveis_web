// src/app/admin/page.js
import { auth } from "../../lib/auth.js";
import { prisma } from "../../lib/prisma.js";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import DeleteBookingButton from "../components/DeleteBookingButton.js"; 
import RoleSelect from "../components/RoleSelect.js";                 

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function AdminDashboardPage(props) {
  const session = await auth();

  // 1. CONTROL DE SEGURIDAD ESTRICTO
  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

  // Capturar parámetros de la URL para gestionar las ediciones en línea
  const searchParams = await props.searchParams;
  const editBookingId = searchParams?.edit;
  const editCommentId = searchParams?.editComment; 

  // ================= ACTIONS: GESTIÓN DE RESERVAS =================
  async function handleAdminDeleteBooking(formData) {
    "use server";
    const id = formData.get("id");
    await prisma.booking.delete({ where: { id } });
    revalidatePath("/admin");
  }

  async function handleAdminUpdateBooking(formData) {
    "use server";
    const id = formData.get("id");
    const startDate = new Date(formData.get("startDate"));
    const endDate = new Date(formData.get("endDate"));

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { camperModel: true }
    });

    if (!booking) return;

    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalPrice = totalDays > 0 ? totalDays * booking.camperModel.pricePerDay : booking.camperModel.pricePerDay;

    await prisma.booking.update({
      where: { id },
      data: { startDate, endDate, totalPrice }
    });

    redirect("/admin");
  }

  // ================= ACTIONS: CRUD DE COMENTARIOS PARA ADMIN =================
  // 1. CREAR COMENTARIO (Create)
  async function handleAdminCreateComment(formData) {
    "use server";
    const content = formData.get("content");
    const camperModelId = formData.get("camperModelId");

    await prisma.comment.create({
      data: {
        content,
        camperModelId,
        userId: session.user.id // Se publica bajo el perfil del administrador actual
      }
    });

    revalidatePath("/admin");
  }

  // 2. MODIFICAR COMENTARIO (Update)
  async function handleAdminUpdateComment(formData) {
    "use server";
    const id = formData.get("id");
    const content = formData.get("content");

    await prisma.comment.update({
      where: { id },
      data: { content }
    });

    redirect("/admin");
  }

  // 3. ELIMINAR COMENTARIO (Delete)
  async function handleAdminDeleteComment(formData) {
    "use server";
    const id = formData.get("id");
    await prisma.comment.delete({ where: { id } });
    revalidatePath("/admin");
  }

  // ================= ACTIONS: ROLES DE USUARIO =================
  async function handleAdminUpdateUserRole(formData) {
    "use server";
    const id = formData.get("id");
    const newRole = formData.get("role");
    await prisma.user.update({
      where: { id },
      data: { role: newRole }
    });
    revalidatePath("/admin");
  }

  // ================= QUERIES: CARGA RELACIONAL EN PARALELO =================
  const [allBookings, allComments, allUsers, allCampers] = await Promise.all([
    prisma.booking.findMany({
      include: { user: true, camperModel: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.comment.findMany({
      include: { user: true, camperModel: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.user.findMany({
      orderBy: { email: "asc" }
    }),
    prisma.camperModel.findMany({ 
      orderBy: { name: "asc" }
    })
  ]);

  return (
    <main className="pt-32 pb-20 px-10 bg-gray-900 min-h-screen text-white">
      <div className="max-w-[1400px] mx-auto space-y-16">
        
        {/* Cabecera Principal */}
        <div className="border-b border-white/10 pb-6">
          <h1 className="text-3xl font-light uppercase tracking-tighter">
            Panel de <span className="text-red-400 font-medium">Administración</span>
          </h1>
          <p className="text-xs text-zinc-400 uppercase tracking-widest mt-2">
            Consola central de operaciones de DunaCamper
          </p>
        </div>

        {/* DISTRIBUCIÓN DEL PANEL EN REJILLA */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-12 items-start">
          
          {/* COLUMNA 1 & 2: CONTROL GLOBAL DE RESERVAS */}
          <div className="xl:col-span-2 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h2 className="text-xs uppercase tracking-[0.3em] text-zinc-400 font-bold">
                Control Global de Reservas
              </h2>
              <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 font-mono">
                {allBookings.length} ACTIVAS
              </span>
            </div>

            <div className="space-y-4">
              {allBookings.length === 0 ? (
                <p className="text-xs text-zinc-500 uppercase tracking-wider italic">No hay reservas en el sistema.</p>
              ) : (
                allBookings.map((b) => {
                  const isEditing = editBookingId === b.id;

                  return (
                    <div key={b.id} className="bg-zinc-950/40 p-5 border border-white/5 flex flex-col space-y-4">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase tracking-wide text-white">
                              {b.camperModel?.name || "Modelo Eliminado"}
                            </span>
                            <span className="text-[9px] uppercase bg-zinc-800 text-zinc-400 px-2 py-0.5 font-mono">
                              ID: {b.id.slice(-6)}
                            </span>
                          </div>
                          <p className="text-[10px] text-zinc-400 mt-1">
                            Cliente: <span className="text-zinc-200 font-medium">{b.user?.name || b.user?.email}</span> 
                            <span className="mx-2">|</span> 
                            Fechas: <span className="text-zinc-200">{new Date(b.startDate).toLocaleDateString()} al {new Date(b.endDate).toLocaleDateString()}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                          <div className="text-left md:text-right">
                            <p className="text-[9px] text-zinc-500 uppercase tracking-wider">Facturación</p>
                            <p className="text-md font-mono text-emerald-400 font-bold">{b.totalPrice.toFixed(2)}€</p>
                          </div>

                          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
                            <a href={`/admin?edit=${b.id}`} className="text-blue-400 hover:underline">Editar</a>
                            <form action={handleAdminDeleteBooking} className="inline">
                              <input type="hidden" name="id" value={b.id} />
                              <DeleteBookingButton />
                            </form>
                          </div>
                        </div>
                      </div>

                      {isEditing && (
                        <form action={handleAdminUpdateBooking} className="bg-zinc-900 border border-white/5 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                          <input type="hidden" name="id" value={b.id} />
                          <div>
                            <label className="block text-[9px] uppercase text-zinc-500 mb-1">Entrada</label>
                            <input name="startDate" type="date" required defaultValue={new Date(b.startDate).toISOString().split('T')[0]} className="w-full bg-zinc-800 text-xs border border-white/10 p-2 text-white focus:outline-none" />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase text-zinc-500 mb-1">Salida</label>
                            <input name="endDate" type="date" required defaultValue={new Date(b.endDate).toISOString().split('T')[0]} className="w-full bg-zinc-800 text-xs border border-white/10 p-2 text-white focus:outline-none" />
                          </div>
                          <div className="flex gap-2 text-[10px] font-bold uppercase">
                            <button type="submit" className="bg-blue-600 text-white px-4 py-2 flex-1 hover:bg-blue-700 transition-colors">Actualizar</button>
                            <a href="/admin" className="bg-zinc-800 text-zinc-400 px-3 py-2 flex items-center justify-center hover:bg-zinc-700 transition-colors">Cancelar</a>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* COLUMNA 3: CONTROL DE ROLES Y CRUD COMPLETO DE COMENTARIOS */}
          <div className="space-y-12">
            
            {/* SUB-SECCIÓN: GESTIÓN DE ROLES DE USUARIO */}
            <div className="space-y-4">
              <div className="border-b border-white/5 pb-2">
                <h3 className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 font-bold">Roles de Usuario</h3>
              </div>
              <div className="space-y-2 max-h-[25vh] overflow-y-auto pr-2 scrollbar-thin">
                {allUsers.map((u) => (
                  <div key={u.id} className="bg-zinc-950/20 p-3 border border-white/5 flex justify-between items-center text-[11px]">
                    <div className="truncate max-w-[160px]">
                      <p className="text-zinc-200 font-mono truncate">{u.email}</p>
                      <p className="text-[9px] text-zinc-500 lowercase">{u.name || "Sin nombre"}</p>
                    </div>
                    <form action={handleAdminUpdateUserRole} className="flex gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <RoleSelect defaultRole={u.role} /> 
                    </form>
                  </div>
                ))}
              </div>
            </div>

            {/* SUB-SECCIÓN: CRUD Y MODERACIÓN DE RESEÑAS */}
            <div className="space-y-4">
              <div className="border-b border-white/5 pb-2">
                <h3 className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 font-bold">Moderación de Reseñas</h3>
              </div>

              {/* FORMULARIO DE CREACIÓN (CREATE) */}
              <form action={handleAdminCreateComment} className="bg-zinc-950/60 p-3 border border-white/5 space-y-2">
                <p className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold">＋ Publicar reseña oficial / aviso</p>
                <select name="camperModelId" required className="w-full bg-zinc-800 text-[10px] border border-white/10 p-1.5 text-zinc-300 focus:outline-none">
                  <option value="">Selecciona furgoneta...</option>
                  {allCampers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <textarea 
                  name="content" 
                  placeholder="Escribe el comentario aquí..." 
                  required 
                  rows="2" 
                  className="w-full bg-zinc-800 border border-white/10 p-2 text-xs text-white focus:outline-none rounded-sm placeholder-zinc-600"
                />
                <button type="submit" className="w-full bg-zinc-200 text-black font-bold uppercase text-[9px] py-1.5 hover:bg-white transition-colors">
                  Publicar Comentario
                </button>
              </form>

              {/* LISTADO DE COMENTARIOS (READ, UPDATE, DELETE) */}
              <div className="space-y-3 max-h-[35vh] overflow-y-auto pr-2 scrollbar-thin">
                {allComments.length === 0 ? (
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider italic">No hay reseñas registradas.</p>
                ) : (
                  allComments.map((c) => {
                    const isEditingComment = editCommentId === c.id;

                    return (
                      <div key={c.id} className="bg-zinc-950/20 p-3 border border-white/5 space-y-2">
                        <div className="flex justify-between text-[9px] uppercase tracking-wider text-zinc-500">
                          <span className="truncate max-w-[110px] text-zinc-300 font-medium">{c.user?.name || "Anónimo"}</span>
                          <span className="text-zinc-400">{c.camperModel?.name?.slice(0, 10)}..</span>
                        </div>

                        {!isEditingComment ? (
                          <>
                            <p className="text-xs text-zinc-400 font-light leading-snug">"{c.content}"</p>
                            <div className="flex justify-end gap-3 text-[9px] font-bold uppercase tracking-widest pt-1 border-t border-white/5">
                              <a href={`/admin?editComment=${c.id}`} className="text-blue-400 hover:underline">
                                Editar
                              </a>
                              <form action={handleAdminDeleteComment}>
                                <input type="hidden" name="id" value={c.id} />
                                <button type="submit" className="text-red-400 hover:text-red-500 transition-colors">
                                  Eliminar
                                </button>
                              </form>
                            </div>
                          </>
                        ) : (
                          /* FORMULARIO DE EDICIÓN EN LÍNEA (UPDATE) */
                          <form action={handleAdminUpdateComment} className="space-y-2 pt-1">
                            <input type="hidden" name="id" value={c.id} />
                            <textarea
                              name="content"
                              required
                              rows="2"
                              defaultValue={c.content}
                              className="w-full bg-zinc-900 border border-white/10 p-1.5 text-xs text-white focus:outline-none rounded-sm"
                            />
                            <div className="flex gap-2 text-[9px] font-bold uppercase">
                              <button type="submit" className="bg-blue-600 text-white px-2 py-1 hover:bg-blue-700 transition-colors">
                                Guardar
                              </button>
                              <a href="/admin" className="bg-zinc-800 text-zinc-400 px-2 py-1 flex items-center justify-center hover:bg-zinc-700 transition-colors">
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

          </div>
        </div>

      </div>
    </main>
  );
}