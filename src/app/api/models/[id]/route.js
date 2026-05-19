import { NextResponse } from 'next/server';
import { prisma } from "../../../../lib/prisma.js";

export async function GET(request, { params }) {
    const { id } = params;
    try {
        const model = await prisma.model.findUnique({
            where: { id: id } // o parseInt(id) si és un Enter autonumèric
        });

        if (!model) {
            return NextResponse.json({ error: 'Model no trobat' }, { status: 404 });
        }

        return NextResponse.json(model, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: 'Error al consultar el model' }, { status: 500 });
    }
}