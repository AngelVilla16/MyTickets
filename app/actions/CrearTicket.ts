'use server';

import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { getDb } from '@/lib/mongo';
import { revalidatePath } from 'next/cache';

async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get('ticket_session')?.value;
    if (!token) return null;
    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        return payload as { id?: number };
    } catch {
        return null;
    }
}

export async function CreateTicket(
    titulo: string,
    descripcion: string,
    detalle: string,
    tipo: string,
    estado: string
) {
    const session = await getSession();
    if (!session?.id) {
        throw new Error('No hay sesión activa');
    }

    if (!titulo?.trim() || !tipo?.trim() || !estado?.trim()) {
        throw new Error('Título, tipo y estado son obligatorios');
    }

    const db = await getDb();
    await db.collection('tickets').insertOne({
        // Los tickets se crean sin asignar. La asignación se hace explícitamente.
        id_usuario: null,
        creado_por: session.id,
        titulo: titulo.trim(),
        asunto: descripcion.trim(),
        descripcion: detalle.trim(),
        tipo,
        estado,
        fecha: new Date(),
    });

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    return { ok: true };
}
