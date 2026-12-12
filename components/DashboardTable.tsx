import { query } from '@/lib/supabaseDb';
import CopyButton from '@/components/ui/CopyButton';
import '@/styles/tabledash.css';


interface TableDashProps {
    filtro?: string;
}

type TicketRow = {
    id_ticket: number;
    fecha: string | Date | null;
    titulo: string | null;
    asunto: string | null;
    descripcion: string | null;
    tipo: string | null;
    estado: string | null;
    id_usuario: number | null;
    nombre?: string | null;
    apellido?: string | null;
};

export default async function TableDash({ filtro }: TableDashProps) {
    let rows: TicketRow[] = [];

    if (filtro === 'Asignados') {
        rows = await query(
            `SELECT t.id_ticket, t.fecha, t.titulo, t.asunto, t.descripcion, t.tipo, t.estado, t.id_usuario,
                    u.nombre, u.apellido
             FROM tickets t
             LEFT JOIN usuarios u ON u.id_usuario = t.id_usuario
             WHERE t.id_usuario IS NOT NULL
             ORDER BY t.fecha DESC, t.id_ticket DESC`
        ) as TicketRow[];
    } else if (filtro && filtro !== 'Todos') {
        rows = await query(
            `SELECT id_ticket, fecha, titulo, asunto, descripcion, tipo, estado, id_usuario
             FROM tickets
             WHERE estado = $1
             ORDER BY fecha DESC, id_ticket DESC`,
            [filtro]
        ) as TicketRow[];
    } else {
        rows = await query(
            `SELECT id_ticket, fecha, titulo, asunto, descripcion, tipo, estado, id_usuario
             FROM tickets
             ORDER BY fecha DESC, id_ticket DESC`
        ) as TicketRow[];
    }

    const tickets = rows.map((doc) => ({
        id_ticket: String(doc.id_ticket),
        fecha: doc.fecha ? new Date(doc.fecha).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
        titulo: doc.titulo ?? '',
        asunto: doc.asunto ?? '',
        descripcion: doc.descripcion ?? '',
        tipo: doc.tipo ?? '',
        estado: doc.estado ?? '',
        id_usuario: doc.id_usuario,
        nombre: doc.nombre ?? 'Desconocido',
        apellido: doc.apellido ?? '',
    }));

    const getEstadoClass = (estado: string) => {
        switch (estado?.trim()) {
            case 'Activo': return 'status-activo';
            case 'Pendiente': return 'status-pendiente';
            case 'Cerrado': return 'status-cerrado';
            default: return '';
        }
    };

    return (
        <div className="container-table">
            <table className="dash-table">
                <thead>
                <tr>
                    <th className="table-title align-left">Ticket ID</th>
                    <th className="table-title align-left">Fecha</th>
                    <th className="table-title align-left">Título</th>
                    <th className="table-title">Tipo</th>
                    <th className="table-title">Estado</th>
                    {filtro === 'Asignados' &&(
                        <th className="table-title"> Asignado</th>
                    )}
                </tr>
                </thead>
                <tbody>
                {tickets.length === 0 ? (
                    <tr>
                        <td colSpan={filtro === 'Asignados' ? 6 : 5} style={{ textAlign: 'center', padding: '20px', color: '#8b949e' }}>
                            No se encontraron tickets con este filtro.
                        </td>
                    </tr>
                ) : (
                    tickets.map((ticket) => (
                        <tr key={ticket.id_ticket}>
                            <td className="col-id">#{ticket.id_ticket}<CopyButton text={ticket.id_ticket} /></td>
                            <td className="col-date">{ticket.fecha}</td>
                            <td className="col-title align-left">
                                <div className="title-bold">{ticket.titulo}</div>
                                {ticket.asunto && (
                                    <div className="title-sub">{ticket.asunto}</div>
                                )}
                            </td>
                            <td>
                                    <span className={`type-badge ${ticket.tipo?.toLowerCase()}`}>
                                        {ticket.tipo}
                                    </span>
                            </td>
                            <td>
                                    <span className={`status-badge ${getEstadoClass(ticket.estado)}`}>
                                        ● {ticket.estado}
                                    </span>
                            </td>
                            {filtro === 'Asignados' && (
                                <td className='col-manage'>
                                    <div className='user-pill'>
                                        <span className="user-avatar">{(ticket.nombre || '?').slice(0, 2).toUpperCase()}</span>
                                        <span>{ticket.nombre} {ticket.apellido}</span>
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))
                )}
                </tbody>
            </table>
        </div>
    );
}
