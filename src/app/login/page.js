// src/app/login/page.js
import { signIn } from "../../lib/auth.js";
import { redirect } from "next/navigation";
import Link from "next/link"; // <--- Afegim l'import per a la navegació neta

export default async function LoginPage({ searchParams }) {
  
  const resolvedSearchParams = await searchParams;
  const error = resolvedSearchParams?.error;

  async function handleLogin(formData) {
    "use server";
    const email = formData.get("email");
    const password = formData.get("password");

    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo: "/", 
      });
    } catch (err) {
      if (err.message?.includes("NEXT_REDIRECT") || err.__next_redirect) {
        throw err;
      }
      redirect("/login?error=CredentialsSignin");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-6">
      <div className="w-full max-w-md space-y-6 rounded-lg bg-gray-800 p-8 shadow-xl mt-24">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight uppercase">Iniciar Sesión</h1>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">DunaCamper Auth</p>
        </div>

        {error && (
          <div className="rounded bg-red-500/10 p-3 text-xs text-red-400 border border-red-500/20 text-center uppercase tracking-wider">
            Credenciales incorrectas. Inténtalo de nuevo.
          </div>
        )}

        <form action={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1 uppercase tracking-wider">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded bg-gray-700 px-4 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-white/50"
              placeholder="admin@itc.cat"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1 uppercase tracking-wider">Contraseña</label>
            <input
              name="password"
              type="password"
              required
              className="w-full rounded bg-gray-700 px-4 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-white/50"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded bg-white py-2.5 font-semibold text-black transition hover:bg-gray-200 text-xs uppercase tracking-widest"
          >
            Entrar
          </button>
        </form>

        {/* --- NOU BLOC ENLLAÇ DE REGISTRE --- */}
        <div className="text-center pt-2">
          <p className="text-[11px] text-zinc-400 uppercase tracking-wider">
            ¿No tienes cuenta?{" "}
            <Link 
              href="/registro" 
              className="text-white font-bold underline hover:opacity-70 transition-opacity ml-1"
            >
              Regístrate aquí
            </Link>
          </p>
        </div>

        <div className="text-[9px] text-gray-500 text-center space-y-1 pt-4 border-t border-white/10">
          <p className="font-bold">💡 Credenciales del Seed:</p>
          <p>admin@itc.cat | password123</p>
        </div>
      </div>
    </div>
  );
}