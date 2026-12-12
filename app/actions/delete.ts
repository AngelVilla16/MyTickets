'use server';

import { revalidatePath } from 'next/cache';
import { query } from '@/lib/supabaseDb';

export async function deleteTicket(idTicket: string) {
    const id = Number(idTicket);
    if (!idTicket || Number.isNaN(id) || id <= 0) {
        throw new Error('ID de ticket inválido');
    }

    const rows = await query(
        'DELETE FROM tickets WHERE id_ticket = $1 RETURNING id_ticket',
        [id]
    ) as Array<{ id_ticket: number }>;

    if (rows.length === 0) {
        throw new Error('El ticket no existe o ya fue eliminado');
    }

    // Revalidar las vistas donde se listan tickets para reflejar la eliminación.
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard/proyectos');

    return { ok: true };
}
