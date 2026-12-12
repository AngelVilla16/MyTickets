'use server';
import { revalidatePath } from 'next/cache';
import { query } from '@/lib/supabaseDb';

export async function Asignar(idUsuario: number, idTicket: string) {
    const ticketId = Number(idTicket);
    if (!idTicket || Number.isNaN(ticketId) || ticketId <= 0) {
        throw new Error('ID de ticket inválido');
    }
    if (!idUsuario || Number.isNaN(Number(idUsuario))) {
        throw new Error('ID de usuario inválido');
    }

    const rows = await query(
        'UPDATE tickets SET id_usuario = $1 WHERE id_ticket = $2 RETURNING id_ticket',
        [Number(idUsuario), ticketId]
    ) as Array<{ id_ticket: number }>;

    if (rows.length === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/tickets');
    return { ok: true };
}
