"use client";

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Label from '@/components/ui/Label';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Selector from '@/components/ui/Selector';
import '@/styles/modalasignar.css';
import '@/styles/modalticket.css';
import { updateTicketDetails } from '@/app/actions/update';

interface ModalEditTicketProps {
    idTicket: string;
    initialTitulo: string;
    initialAsunto: string;
    initialDescripcion: string;
    initialTipo: string;
    initialEstado: string;
    onClose: () => void;
}

const tiposTicket = [
    { value: 'Maquetado', label: 'Maquetado' },
    { value: 'Frontend', label: 'Frontend' },
    { value: 'Backend', label: 'Backend' },
    { value: 'DB', label: 'DB' },
    { value: 'QA', label: 'QA' },
];

const estados = [
    { value: 'Activo', label: 'Activo' },
    { value: 'Pendiente', label: 'Pendiente' },
    { value: 'Cerrado', label: 'Cerrado' },
];

export default function ModalEditTicket({
    idTicket,
    initialTitulo,
    initialAsunto,
    initialDescripcion,
    initialTipo,
    initialEstado,
    onClose,
}: ModalEditTicketProps) {
    const [titulo, setTitulo] = useState(initialTitulo);
    const [asunto, setAsunto] = useState(initialAsunto);
    const [descripcion, setDescripcion] = useState(initialDescripcion);
    const [tipo, setTipo] = useState(initialTipo);
    const [estado, setEstado] = useState(initialEstado);
    const [error, setError] = useState('');
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleSave = () => {
        setError('');
        if (!titulo.trim() || !tipo || !estado) {
            setError('Título, tipo y estado son obligatorios.');
            return;
        }

        startTransition(async () => {
            try {
                await updateTicketDetails(idTicket, { titulo, asunto, descripcion, tipo, estado });
                router.refresh();
                onClose();
            } catch (e) {
                setError(e instanceof Error ? e.message : 'No se pudo actualizar el ticket');
            }
        });
    };

    return (
        <div className="modal-container" onClick={onClose}>
            <div className="modal modal-ticket" onClick={(e) => e.stopPropagation()}>
                <div className="modal-form">
                    <h2 className="modal-title">Editar Ticket</h2>

                    <Label className="modal-label" text="Título" />
                    <Input
                        className="modal-input"
                        type="text"
                        placeholder="Título del ticket"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                    />

                    <Label className="modal-label" text="Descripción" />
                    <textarea
                        className="modal-textarea"
                        placeholder="Descripción breve del ticket"
                        value={asunto}
                        onChange={(e) => setAsunto(e.target.value)}
                    />

                    <Label className="modal-label" text="Detalle" />
                    <textarea
                        className="modal-textarea"
                        placeholder="Detalle del ticket"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />

                    <Label className="modal-label" text="Tipo" />
                    <Selector
                        className="modal-select"
                        options={tiposTicket}
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value)}
                    />

                    <Label className="modal-label" text="Estado" />
                    <Selector
                        className="modal-select"
                        options={estados}
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                    />

                    {error && <p className="modal-error">{error}</p>}

                    <div className="modal-options">
                        <Button className="btnAsignar" textBtn={isPending ? 'Guardando...' : 'Guardar cambios'} onClick={handleSave} disabled={isPending} />
                        <Button className="btnCancel" textBtn="Cancelar" onClick={onClose} />
                    </div>
                </div>
            </div>
        </div>
    );
}
