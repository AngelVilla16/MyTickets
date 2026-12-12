'use server';
import { revalidatePath } from 'next/cache';
import { query } from '@/lib/supabaseDb';

export type UpdateTicketInput = {
    titulo: string;
    asunto: string;
    descripcion: string;
    tipo: string;
    estado: string;
};

function parseTicketId(idTicket: string) {
    const id = Number(idTicket);
    if (!idTicket || Number.isNaN(id) || id <= 0) {
        throw new Error('ID de ticket inválido');
    }
    return id;
}

export async function updateTicket(idTicket: string, estado: string) {
    const id = parseTicketId(idTicket);
    if (!estado?.trim()) {
        throw new Error('El estado es obligatorio');
    }

    const rows = await query(
        'UPDATE tickets SET estado = $1 WHERE id_ticket = $2 RETURNING id_ticket',
        [estado, id]
    ) as Array<{ id_ticket: number }>;

    if (rows.length === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    return { ok: true };
}

export async function updateTicketDetails(idTicket: string, data: UpdateTicketInput) {
    const id = parseTicketId(idTicket);

    const { titulo, asunto, descripcion, tipo, estado } = data;
    if (!titulo?.trim() || !tipo?.trim() || !estado?.trim()) {
        throw new Error('Título, tipo y estado son obligatorios');
    }

    const rows = await query(
        `UPDATE tickets
         SET titulo = $1, asunto = $2, descripcion = $3, tipo = $4, estado = $5
         WHERE id_ticket = $6
         RETURNING id_ticket`,
        [titulo.trim(), asunto.trim(), descripcion.trim(), tipo, estado, id]
    ) as Array<{ id_ticket: number }>;

    if (rows.length === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/proyectos');
    return { ok: true };
}
