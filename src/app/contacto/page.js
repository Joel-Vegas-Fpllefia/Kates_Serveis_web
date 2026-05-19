// src/app/contacto/page.js
import { prisma } from "../../lib/prisma.js";
import { redirect } from "next/navigation";

export default async function ContactoPage({ searchParams }) {
  // Desembolicquem searchParams per a Next.js 15
  const resolvedSearchParams = await searchParams;
  const status = resolvedSearchParams?.status;

  // Server Action per processar el formulari
  // src/app/contacto/page.js

    async function handleContact(formData) {
    "use server";
    const name = formData.get("name");
    const email = formData.get("email");
    const message = formData.get("message");

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
        redirect("/contacto?status=error-fields");
    }

    try {
        // 1. Es desa correctament a Neon
        await prisma.contactRequest.create({
        data: {
            name,
            email,
            message,
        },
        });
        
        // 2. Intent de redirecció de Next.js
        redirect("/contacto?status=success");
    } catch (error) {
        // CRUCIAL: Si l'error és la redirecció interna de Next.js, la tornem a llançar
        // perquè el framework pugui canviar la URL a ?status=success correctament
        if (error.message?.includes("NEXT_REDIRECT") || error.__next_redirect) {
        throw error;
        }

        // Només si la base de dades realment falla, gestionem l'error aquí
        console.error("Error real al desar el contacte:", error);
        redirect("/contacto?status=error-server");
    }
    }

  return (
    <main className="min-h-screen bg-gray-900 text-white pt-32 pb-20 px-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl bg-gray-800 p-8 rounded-lg shadow-xl border border-white/5">
        <div className="text-center mb-8 space-y-2">
          <h1 className="text-4xl font-light tracking-tighter uppercase">Contacto</h1>
          <p className="text-[10px] text-zinc-400 uppercase tracking-[0.3em]">Planifica tu próxima aventura</p>
        </div>

        {/* --- CONTROL VISUAL DE FEEDBACK (UC-03 i UC-04) --- */}
        {status === "success" && (
          <div className="mb-6 p-4 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs uppercase tracking-wider text-center">
            ✓ Mensaje enviado con éxito. Nos pondremos en contacto contigo pronto.
          </div>
        )}

        {status === "error-fields" && (
          <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/25 text-red-400 text-xs uppercase tracking-wider text-center">
            ⚠ Todos los campos son obligatorios y no pueden contener solo espacios.
          </div>
        )}

        {status === "error-server" && (
          <div className="mb-6 p-4 rounded bg-red-500/10 border border-red-500/25 text-red-400 text-xs uppercase tracking-wider text-center">
            ⚠ Hubo un error en el servidor. Inténtalo de nuevo más tarde.
          </div>
        )}

        {/* Formari connectat al Server Action */}
        <form action={handleContact} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">Nombre Completo</label>
            <input
              name="name"
              type="text"
              required
              className="w-full bg-gray-700 rounded px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-white/30 transition-all placeholder-zinc-500"
              placeholder="Joel Gómez"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">Correo Electrónico</label>
            <input
              name="email"
              type="email"
              required
              className="w-full bg-gray-700 rounded px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-white/30 transition-all placeholder-zinc-500"
              placeholder="tuemail@itc.cat"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">Mensaje o Consulta</label>
            <textarea
              name="message"
              required
              rows="5"
              className="w-full bg-gray-700 rounded px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-white/30 transition-all placeholder-zinc-500"
              placeholder="¿En qué fechas estás pensando alquilar la camper?..."
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-white text-black py-4 font-semibold text-xs uppercase tracking-[0.3em] hover:bg-zinc-200 transition-colors rounded-sm"
          >
            Enviar Solicitud
          </button>
        </form>
      </div>
    </main>
  );
}