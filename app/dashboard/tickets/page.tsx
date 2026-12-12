import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Card from '@/components/ui/Cards';
import { query } from '@/lib/supabaseDb';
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

type TicketRow = {
    id_ticket: number;
    titulo: string | null;
    asunto: string | null;
    descripcion: string | null;
    fecha: string | Date | null;
    tipo: string | null;
    estado: string | null;
};

export default async function tickets() {
    const user = await getSession() as { id?: number; role?: string } | null;
    if (!user?.id) {
        redirect('/');
    }
    const idUser: number = user.id;
    const rol: string = user.role ?? '';

    // Mostrar tickets asignados al usuario o creados por él (los no asignados creados por él).
    const docs = await query(
        `SELECT id_ticket, titulo, asunto, descripcion, fecha, tipo, estado
         FROM tickets
         WHERE id_usuario = $1 OR creado_por = $1
         ORDER BY fecha DESC, id_ticket DESC`,
        [idUser]
    ) as TicketRow[];

    const cardsData = docs.map((doc) => ({
        id_ticket: String(doc.id_ticket),
        titulo: doc.titulo ?? '',
        asunto: doc.asunto ?? '',
        descripcion: doc.descripcion ?? '',
        fecha: doc.fecha ? new Date(doc.fecha).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
        tipo: doc.tipo ?? '',
        estado: doc.estado ?? '',
    }));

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
