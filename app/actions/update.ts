'use server';
import { getDb } from '@/lib/mongo';
import { revalidatePath } from 'next/cache';
import { ObjectId } from 'mongodb';

export type UpdateTicketInput = {
    titulo: string;
    asunto: string;
    descripcion: string;
    tipo: string;
    estado: string;
};

export async function updateTicket(idTicket: string, estado: string) {
    if (!idTicket || !ObjectId.isValid(idTicket)) {
        throw new Error('ID de ticket inválido');
    }
    if (!estado?.trim()) {
        throw new Error('El estado es obligatorio');
    }

    const db = await getDb();
    const result = await db.collection('tickets').updateOne(
        { _id: new ObjectId(idTicket) },
        { $set: { estado } }
    );

    if (result.matchedCount === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    return { ok: true };
}

export async function updateTicketDetails(idTicket: string, data: UpdateTicketInput) {
    if (!idTicket || !ObjectId.isValid(idTicket)) {
        throw new Error('ID de ticket inválido');
    }

    const { titulo, asunto, descripcion, tipo, estado } = data;
    if (!titulo?.trim() || !tipo?.trim() || !estado?.trim()) {
        throw new Error('Título, tipo y estado son obligatorios');
    }

    const db = await getDb();
    const result = await db.collection('tickets').updateOne(
        { _id: new ObjectId(idTicket) },
        {
            $set: {
                titulo: titulo.trim(),
                asunto: asunto.trim(),
                descripcion: descripcion.trim(),
                tipo,
                estado,
            },
        }
    );

    if (result.matchedCount === 0) {
        throw new Error('El ticket no existe');
    }

    revalidatePath('/dashboard/tickets');
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/proyectos');
    return { ok: true };
}
