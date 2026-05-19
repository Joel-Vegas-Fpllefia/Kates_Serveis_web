// src/app/layout.js
import Link from "next/link";
import "./globals.css";
import { auth, signOut } from "../lib/auth.js"; 

export const metadata = {
  title: "DunaCamper | Alquiler de Furgonetas Camper",
  description: "Flota premium de furgonetas camper para tus escapadas.",
};

export default async function RootLayout({ children }) {
  const session = await auth();

  async function handleLogout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <html lang="es" className="scroll-smooth">
      <body className="font-sans italic-none bg-gray-900 text-white">
        <nav className="fixed top-0 w-full z-50 mix-blend-difference py-8 px-10 flex justify-between items-center text-white">
          <Link href="/" className="text-xl font-medium tracking-tighter uppercase">
            Duna<span className="font-light opacity-50">Camper</span>
          </Link>
          
          <div className="flex gap-12 text-[10px] uppercase tracking-[0.3em] font-medium items-center">
            <Link href="/#modelos" className="hover:opacity-50 transition-opacity">
              Flota
            </Link>
            <Link href="/contacto" className="hover:opacity-50 transition-opacity">
              Contacto
            </Link>

            {session ? (
              // EMBOLCALLAT CORRECTAMENT: Tot el contingut d'usuari loguejat en un sol node arrel
              <div className="flex items-center gap-6 border-l border-white/20 pl-6">
                
                {/* ================= APARTADO MIS RESERVAS ================= */}
                <Link href="/mis-reservas" className="text-white hover:opacity-50 transition-opacity font-bold">
                  Mis Reservas
                </Link>

                {/* Enllaç dinàmic per a l'Admin */}
                {session.user.role === "ADMIN" && (
                  <Link href="/admin" className="text-red-400 hover:opacity-70 transition-opacity font-bold">
                    Admin
                  </Link>
                )}
                
                {/* Enllaç dinàmic per a l'Editor */}
                {(session.user.role === "EDITOR" || session.user.role === "ADMIN") && (
                  <Link href="/editor" className="text-blue-400 hover:opacity-70 transition-opacity font-bold">
                    Editor
                  </Link>
                )}

                <span className="opacity-40 text-[9px] lowercase tracking-normal">
                  {session.user.name} ({session.user.role})
                </span>
                
                <form action={handleLogout} className="inline">
                  <button type="submit" className="hover:opacity-50 transition-opacity uppercase font-bold tracking-[0.3em] text-red-400">
                    Salir
                  </button>
                </form>
              </div>
            ) : (
              <Link href="/login" className="hover:opacity-50 transition-opacity bg-white text-black px-4 py-2 rounded-sm font-semibold tracking-normal normal-case text-xs">
                Entrar
              </Link>
            )}
            
          </div>
        </nav>

        {children}
      </body>
    </html>
  );
}