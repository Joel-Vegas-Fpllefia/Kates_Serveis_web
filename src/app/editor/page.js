import { auth } from "../../lib/auth.js";
import { prisma } from "../../lib/prisma.js";
import { redirect } from "next/navigation";
import { 
  handleCreateCamper, 
  handleUpdateCamper, 
  handleDeleteCamper 
} from "../admin/actions.js"; // Importación limpia desde el archivo de acciones

export default async function EditorDashboard(props) {
  const session = await auth();
  const searchParams = await props.searchParams;
  const editCamperId = searchParams?.editCamper;
  
  if (session?.user?.role !== "EDITOR" && session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  // Buscar datos de la caravana seleccionada para el Update
  const camperToEdit = editCamperId 
    ? await prisma.camperModel.findUnique({ where: { id: editCamperId } })
    : null;

  const campers = await prisma.camperModel.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="pt-32 pb-20 px-10 bg-gray-900 min-h-screen text-white grid grid-cols-1 lg:grid-cols-2 gap-12">
      
      {/* FORMULARIO: CREATE / UPDATE */}
      <section className="bg-gray-800 p-8 border border-white/5 h-fit space-y-6">
        <h2 className="text-xs uppercase tracking-widest text-zinc-400 border-b border-white/10 pb-2">
          {camperToEdit ? `Modificar Modelo: ${camperToEdit.name} (Update)` : "Añadir Nuevo Modelo (Create)"}
        </h2>
        
        <form action={camperToEdit ? handleUpdateCamper : handleCreateCamper} className="space-y-4">
          {camperToEdit && <input type="hidden" name="id" value={camperToEdit.id} />}
          
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-zinc-400 mb-1">Nombre</label>
            <input name="name" type="text" defaultValue={camperToEdit?.name || ""} required className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none" />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-zinc-400 mb-1">Precio por día (€)</label>
            <input name="pricePerDay" type="number" step="0.01" defaultValue={camperToEdit?.pricePerDay || ""} required className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none" />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-zinc-400 mb-1">URL de la Imagen</label>
            <input name="imageUrl" type="url" defaultValue={camperToEdit?.imageUrl || ""} className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none" />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-zinc-400 mb-1">Descripción</label>
            <textarea name="description" defaultValue={camperToEdit?.description || ""} required rows="4" className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none"></textarea>
          </div>
          
          <div className="flex gap-4">
            <button type="submit" className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${camperToEdit ? "bg-blue-500 text-white hover:bg-blue-600" : "bg-white text-black hover:bg-zinc-200"}`}>
              {camperToEdit ? "Actualizar Registro" : "Guardar en Base de Datos"}
            </button>
            {camperToEdit && (
              <a href="/editor" className="bg-zinc-700 text-white px-4 py-2 text-xs font-bold uppercase tracking-widest flex items-center">
                Cancelar
              </a>
            )}
          </div>
        </form>
      </section>

      {/* INVENTARIO: READ / DELETE */}
      <section className="bg-gray-800 p-8 border border-white/5 space-y-6">
        <h2 className="text-xs uppercase tracking-widest text-zinc-400 border-b border-white/10 pb-2">
          Inventario de Caravanas Activas ({campers.length})
        </h2>
        <div className="space-y-4">
          {campers.map(camper => (
            <div key={camper.id} className="flex justify-between items-center p-4 bg-zinc-900/50 border border-white/5">
              <div>
                <p className="text-sm font-bold uppercase tracking-tight">{camper.name}</p>
                <p className="text-[10px] text-zinc-400">{camper.pricePerDay}€ / día</p>
              </div>
              <div className="flex gap-4 items-center">
                <a href={`/editor?editCamper=${camper.id}`} className="text-[10px] uppercase font-bold text-blue-400 hover:underline">
                  Editar
                </a>
                <form action={handleDeleteCamper}>
                  <input type="hidden" name="id" value={camper.id} />
                  <button type="submit" className="text-[10px] uppercase font-bold text-red-400 hover:text-red-600 transition-colors">
                    Eliminar
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}