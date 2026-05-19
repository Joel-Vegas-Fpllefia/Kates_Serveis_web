import { NextResponse } from 'next/server';
import { prisma } from "../../../lib/prisma.js";
import { auth } from "../../../lib/auth.js";

export async function POST(request) {
    try {
        // 1. Validar autenticació
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: 'No autoritzat. Inicia sessió.' }, { status: 401 });
        }

        // 2. Validació de dades del body
        const body = await request.json();
        const { text, modelId } = body;

        if (!text || text.trim() === '' || !modelId) {
            return NextResponse.json({ error: 'Camps obligatoris absents o buits' }, { status: 400 });
        }

        // 3. Insertar a la BBDD vinculant l'usuari de la sessió
        const nouComentari = await prisma.comentari.create({
            data: {
                text,
                modelId,
                userId: session.user.id // ID de l'usuari autenticat
            }
        });

        return NextResponse.json(nouComentari, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Error al crear el comentari' }, { status: 500 });
    }
}