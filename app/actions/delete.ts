'use server';

import { getDb } from '@/lib/mongo';
import { revalidatePath } from 'next/cache';
import { ObjectId } from 'mongodb';

export async function deleteTicket(idTicket: string) {
    if (!idTicket || !ObjectId.isValid(idTicket)) {
        throw new Error('ID de ticket inválido');
    }

    const db = await getDb();
    const result = await db.collection('tickets').deleteOne({ _id: new ObjectId(idTicket) });

    if (result.deletedCount === 0) {
        throw new Error('El ticket no existe o ya fue eliminado');
    }

    // Revalidar las vistas donde se listan tickets para reflejar la eliminación.
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard/proyectos');

    return { ok: true };
}
