import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Card from '@/components/ui/Cards';
import { getDb } from '@/lib/mongo';
import '@/styles/ticketspage.css';

async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get('ticket_session')?.value;

    if (!token) return null;

    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch {
        return null;
    }
}

export default async function tickets() {
    const user = await getSession() as { id?: number; role?: string } | null;
    if (!user?.id) {
        redirect('/');
    }
    const idUser: number = user.id;
    const rol: string = user.role ?? '';

    const db = await getDb();
    // Mostrar tickets asignados al usuario o creados por él (los no asignados creados por él).
    const docs = await db.collection('tickets').find({
        $or: [
            { id_usuario: idUser },
            { creado_por: idUser },
        ],
    }).sort({ _id: -1 }).toArray();

    const cardsData = docs.map((d) => {
        const doc = d as unknown as Record<string, unknown>;
        return {
            id_ticket: String(doc._id),
            titulo: (doc.titulo as string) ?? '',
            asunto: (doc.asunto as string) ?? '',
            descripcion: (doc.descripcion as string) ?? '',
            fecha: doc.fecha ? new Date(doc.fecha as string | Date).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
            tipo: (doc.tipo as string) ?? '',
            estado: (doc.estado as string) ?? '',
        };
    });

    return (
        <>
            <header>
                <Navbar page='Mis Tickets' rol={rol} />
            </header>
            <div className="ticketslayour">
                <Sidebar className="sidebar" rol={rol} />
                <main className="cards-grid">
                    {cardsData.map((card) =>
                        <Card key={card.id_ticket}
                            idTicket={card.id_ticket}
                            tituloCard={card.titulo}
                            subtituloCard={card.asunto}
                            fechaCard={card.fecha}
                            descripcion={card.descripcion}
                            cardType={card.tipo}
                            cardStatus={card.estado}
                        />
                    )}
                </main>
            </div>
        </>
    );
}
