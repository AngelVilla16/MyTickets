import { getDb } from '@/lib/mongo';

export type SyncUserInput = {
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
    rol: string;
};

/**
 * Sincroniza el usuario de Postgres hacia MongoDB al iniciar sesión.
 * Usa upsert para crear o actualizar el registro espejo en la colección `usuarios`.
 */
export async function syncUserToMongo(user: SyncUserInput) {
    const db = await getDb();
    await db.collection('usuarios').updateOne(
        { id_usuario: user.id_usuario },
        {
            $set: {
                id_usuario: user.id_usuario,
                nombre: user.nombre,
                apellido: user.apellido,
                correo: user.correo,
                rol: user.rol,
                updatedAt: new Date(),
            },
            $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
    );
}
