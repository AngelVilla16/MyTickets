"use client";

import { useState } from 'react';
import DeleteButton from '@/components/ui/DeleteBtn';
import TicketStatusUpdater from "@/components/ui/TicketStatusUpdater";
import ModalEditTicket from '@/components/ui/ModalEditTicket';
import '@/styles/card.css';

interface CardProps {
    tituloCard?: string;
    fechaCard?: string;
    subtituloCard?: string;
    descripcion?: string;
    cardType?: string;
    cardStatus?: string;
    idTicket: string;
}

export default function Card({
    tituloCard,
    fechaCard,
    subtituloCard,
    descripcion,
    cardType,
    cardStatus,
    idTicket,
}: CardProps) {
    const [editing, setEditing] = useState(false);
    const tipoClass = cardType ? cardType.toLowerCase().trim() : '';

    const getEstadoClass = (status?: string) => {
        switch (status?.trim()) {
            case 'Activo': return 'status-activo';
            case 'Pendiente': return 'status-pendiente';
            case 'Cerrado': return 'status-cerrado';
            default: return '';
        }
    };

    return (
        <div className="card">
            <div className="card-top-bar">
                <div className="card-badges">
                    {cardType && (
                        <span className={`type-badge ${tipoClass}`}>
                            {cardType}
                        </span>
                    )}
                    {cardStatus && (
                        <span className={`status-badge ${getEstadoClass(cardStatus)}`}>
                            ● {cardStatus}
                        </span>
                    )}
                </div>
                <img src="/assets/date.svg" alt="Fecha" className="icon-card" />
                <span className="card-date">{fechaCard}</span>
            </div>

            <div className="card-header">
                <h1 className="card-title">{tituloCard}</h1>
                {subtituloCard && <h2 className="card-subtitle">{subtituloCard}</h2>}
            </div>

            <p className="card-desc">
                {descripcion || 'Sin descripción proporcionada.'}
            </p>

            <div className="card-options">
                <div className="action-group">
                    <button type="button" className="btn-edit" onClick={() => setEditing(true)}>Editar</button>
                    <DeleteButton idTicket={idTicket} />
                </div>

                <div className="action-group">
                    <TicketStatusUpdater idTicket={idTicket} estadoInicial={cardStatus} />
                </div>
            </div>

            {editing && (
                <ModalEditTicket
                    idTicket={idTicket}
                    initialTitulo={tituloCard ?? ''}
                    initialAsunto={subtituloCard ?? ''}
                    initialDescripcion={descripcion ?? ''}
                    initialTipo={cardType ?? ''}
                    initialEstado={cardStatus ?? 'Activo'}
                    onClose={() => setEditing(false)}
                />
            )}
        </div>
    );
}
