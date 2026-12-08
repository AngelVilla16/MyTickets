'use server';
import { getDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';

export async function Asignar(idUsuario: number, idTicket: string) {
    if (!idTicket || !ObjectId.isValid(idTicket)) {
        throw new Error('ID de ticket inválido');
    }
    if (!idUsuario || Number.isNaN(Number(idUsuario))) {
        throw new Error('ID de usuario inválido');
    }

    const db = await getDb();
    const result = await db.collection('tickets').updateOne(
        { _id: new ObjectId(idTicket) },
        { $set: { id_usuario: Number(idUsuario) } }
    );

    if (result.matchedCount === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/tickets');
    return { ok: true };
}
