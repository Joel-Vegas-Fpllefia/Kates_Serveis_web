// src/lib/auth.js
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma.js"; // Revisa que la teva instància de prisma estigui aquí
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contrasenya", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Busquem l'usuari a Neon pel seu email
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        // Si no existeix o no té contrasenya (usuari d'OAuth), deneguem
        if (!user || !user.password) return null;

        // Comprovem si la contrasenya escrita coincideix amb el hash del Seed
        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        // Retornem l'usuari amb el seu rol per injectar-lo a la sessió
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login", // Li diem a Auth.js on estarà el nostre formulari visual
  },
  secret: process.env.NEXTAUTH_SECRET, // Defineix una variable qualsevol al teu .env
});