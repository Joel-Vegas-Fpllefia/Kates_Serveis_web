"use server";

import { prisma } from "../../lib/prisma.js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth.js"; // Assegura't d'importar auth si no hi és

// ================= ACTIONS: CRUD USUARIOS (ADMIN) =================
export async function handleUpdateRole(formData) {
  const userId = formData.get("userId");
  const newRole = formData.get("role");
  
  await prisma.user.update({ where: { id: userId }, data: { role: newRole } });
  revalidatePath("/admin");
}

export async function handleDeleteUser(formData) {
  const userId = formData.get("userId");
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin");
}

// ================= ACTIONS: CRUD COMENTARIOS (ADMIN) =================
export async function handleCreateCommentAdmin(formData) {
  const content = formData.get("content");
  const camperModelId = formData.get("camperModelId");
  const userId = formData.get("userId");

  await prisma.comment.create({
    data: {
      content,
      camperModelId,
      userId
    }
  });
  revalidatePath("/admin");
}

export async function handleUpdateComment(formData) {
  const id = formData.get("id");
  const content = formData.get("content");

  await prisma.comment.update({ where: { id }, data: { content } });
  return redirect("/admin"); 
}

export async function handleDeleteComment(formData) {
  const id = formData.get("id");
  await prisma.comment.delete({ where: { id } });
  revalidatePath("/admin");
}

// ================= ACTIONS: CRUD CARAVANAS (EDITOR) =================
export async function handleCreateCamper(formData) {
  const name = formData.get("name");
  const description = formData.get("description");
  const pricePerDay = parseFloat(formData.get("pricePerDay"));
  const imageUrl = formData.get("imageUrl");

  await prisma.camperModel.create({
    data: { name, description, pricePerDay, imageUrl }
  });
  revalidatePath("/editor");
  revalidatePath("/");
}

export async function handleUpdateCamper(formData) {
  const id = formData.get("id");
  const name = formData.get("name");
  const description = formData.get("description");
  const pricePerDay = parseFloat(formData.get("pricePerDay"));
  const imageUrl = formData.get("imageUrl");

  await prisma.camperModel.update({
    where: { id },
    data: { name, description, pricePerDay, imageUrl }
  });
  return redirect("/editor");
}

export async function handleDeleteCamper(formData) {
  const id = formData.get("id");
  await prisma.camperModel.delete({ where: { id } });
  revalidatePath("/editor");
  revalidatePath("/");
}

// ================= ACTION: RESERVA NATIVA DE CLIENTE =================

// ================= ACTION: RESERVA DE CLIENTE CON VALIDACIÓN COMPLETA =================
export async function handleClientBooking(formData) {
  const session = await auth();
  
  if (!session?.user?.id) {
    throw new Error("Debes iniciar sesión para realizar una reserva.");
  }

  const camperModelId = formData.get("camperModelId");
  const startDate = new Date(formData.get("startDate"));
  const endDate = new Date(formData.get("endDate"));

  // 1. VALIDACIÓN TEMPORAL: Evitar que la fecha de fin sea anterior o igual a la de inicio
  if (endDate <= startDate) {
    throw new Error("La fecha de devolución debe ser posterior a la fecha de recogida.");
  }

  // 2. CONTROL DE DISPONIBILIDAD (Solapamiento de fechas en la base de datos)
  // Fórmula matemática/relacional: (Inicio1 <= Fin2) AND (Fin1 >= Inicio2)
  const conflictingBooking = await prisma.booking.findFirst({
    where: {
      camperModelId: camperModelId,
      AND: [
        { startDate: { lte: endDate } },
        { endDate: { gte: startDate } }
      ]
    }
  });

  if (conflictingBooking) {
    throw new Error("Lo sentimos, este modelo ya está reservado en las fechas seleccionadas.");
  }

  // 3. RECUPERAR PRECIO Y CALCULAR TOTAL
  const camper = await prisma.camperModel.findUnique({ where: { id: camperModelId } });
  if (!camper) throw new Error("El modelo de caravana no existe.");

  const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  const totalPrice = totalDays * camper.pricePerDay;

  // 4. CREAR REGISTRO SEGURO
  await prisma.booking.create({
    data: {
      startDate,
      endDate,
      totalPrice,
      userId: session.user.id,
      camperModelId
    }
  });

  return redirect("/mis-reservas"); 
}