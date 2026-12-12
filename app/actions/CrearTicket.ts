'use server';

import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { revalidatePath } from 'next/cache';
import { query } from '@/lib/supabaseDb';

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

    await query(
        `INSERT INTO tickets (id_usuario, creado_por, titulo, asunto, descripcion, tipo, estado, fecha)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [null, session.id, titulo.trim(), descripcion.trim(), detalle.trim(), tipo, estado]
    );

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    return { ok: true };
}
