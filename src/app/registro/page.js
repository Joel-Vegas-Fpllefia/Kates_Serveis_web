// src/app/registro/page.js
import { prisma } from "../../lib/prisma.js";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs"; // Cambiado a bcryptjs para evitar errores de compilación nativa

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function RegistroPage(props) {
  // Capturamos posibles errores de la URL para mostrárselos al usuario en la UI
  const searchParams = await props.searchParams;
  const errorParam = searchParams?.error;

  // --- SERVER ACTION: PROCESAR REGISTRO ---
  async function handleRegister(formData) {
    "use server";

    const name = formData.get("name")?.trim();
    const email = formData.get("email")?.toLowerCase().trim();
    const password = formData.get("password");

    // 1. Validaciones básicas de campos vacíos
    if (!name || !email || !password) {
      redirect("/registro?error=missing-fields");
    }

    try {
      // 2. Encriptamos la contraseña de forma segura (Salt rounds = 10)
      const hashedPassword = await bcrypt.hash(password, 10);

      // 3. Intentamos guardar el nuevo usuario en Neon como "USER"
      await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: "USER" // Rol por defecto seguro
        }
      });

    } catch (error) {
      // Si la base de datos dice que el email ya está duplicado (Error P2002)
      if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        redirect("/registro?error=email-exists");
      }
      
      // Si ocurre cualquier otra excepción inesperada
      console.error("Error crítico en el registro:", error);
      redirect("/registro?error=unknown");
    }

    // 4. ÉXITO: Redirigimos fuera del try/catch hacia el login
    redirect("/login?success=registered");
  }

  return (
    <main className="pt-32 pb-20 px-6 bg-gray-900 min-h-screen text-white flex items-center justify-center">
      <div className="w-full max-w-md bg-zinc-950/40 border border-white/5 p-8 space-y-6">
        
        {/* Cabecera */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-light uppercase tracking-tighter">
            Crear <span className="text-zinc-500">Cuenta</span>
          </h1>
          <p className="text-xs text-zinc-400 uppercase tracking-widest">
            Únete a la comunidad DunaCamper
          </p>
        </div>

        {/* FEEDBACK DE ERRORES EN LA UI */}
        {errorParam === "email-exists" && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center uppercase tracking-wider font-mono">
            El correo electrónico ya está registrado.
          </div>
        )}
        {errorParam === "missing-fields" && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs text-center uppercase tracking-wider font-mono">
            Por favor, rellena todos los campos.
          </div>
        )}
        {errorParam === "unknown" && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center uppercase tracking-wider font-mono">
            Error del servidor. Inténtalo de nuevo.
          </div>
        )}

        {/* FORMULARIO */}
        <form action={handleRegister} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase text-zinc-400 tracking-wider mb-1.5">Nombre Completo</label>
            <input 
              name="name" 
              type="text" 
              required 
              placeholder="Joel"
              className="w-full bg-zinc-900 text-xs border border-white/10 p-3 text-white focus:outline-none focus:border-zinc-500 transition-colors placeholder-zinc-600" 
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase text-zinc-400 tracking-wider mb-1.5">Correo Electrónico</label>
            <input 
              name="email" 
              type="email" 
              required 
              placeholder="ejemplo@correo.com"
              className="w-full bg-zinc-900 text-xs border border-white/10 p-3 text-white focus:outline-none focus:border-zinc-500 transition-colors placeholder-zinc-600" 
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase text-zinc-400 tracking-wider mb-1.5">Contraseña</label>
            <input 
              name="password" 
              type="password" 
              required 
              placeholder="••••••••"
              className="w-full bg-zinc-900 text-xs border border-white/10 p-3 text-white focus:outline-none focus:border-zinc-500 transition-colors placeholder-zinc-600" 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-white text-black font-bold uppercase text-xs py-3 mt-2 hover:bg-zinc-200 transition-colors tracking-widest"
          >
            Registrarse
          </button>
        </form>

        {/* Enlace alternativo */}
        <div className="text-center pt-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
            ¿Ya tienes cuenta?{' '}
            <a href="/login" className="text-white hover:underline font-bold">
              Inicia Sesión
            </a>
          </p>
        </div>

      </div>
    </main>
  );
}