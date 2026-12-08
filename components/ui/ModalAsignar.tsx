"use client";

import { Asignar } from '@/app/actions/asignar';
import Label from '@/components/ui/Label';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import '@/styles/modalasignar.css'

interface ModalAsignarProps {
    onClose: () => void;
}

export default function ModalAsignar({ onClose }: ModalAsignarProps){
    const [idUsuario, setIdUsuario] = useState<number>(0);
    const [idTicket, setIdTicket] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleAsignar = () => {
        setError('');
        if (!idTicket.trim() || !idUsuario) {
            setError('ID de ticket e ID de usuario son obligatorios.');
            return;
        }
        startTransition(async () => {
            try {
                await Asignar(idUsuario, idTicket.trim());
                router.refresh();
                onClose();
            } catch (e) {
                setError(e instanceof Error ? e.message : 'No se pudo asignar el ticket');
            }
        });
    };

    return(
        <div className="modal-container" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className='modal-form'>
                    <Label className='modal-label' text='Ingrese el id de ticket a asignar: ' />
                    <Input className='modal-input' type="text" value={idTicket} onChange={(e)=>setIdTicket(e.target.value)} />
                    <Label className='modal-label' text='Ingrese el id de usuario a asignar: '/>
                    <Input className='modal-input' type="number" value={String(idUsuario || '')} onChange={(e)=>setIdUsuario(Number(e.target.value))}/>
                    {error && <p className="modal-error">{error}</p>}
                    <div className='modal-options'>
                        <Button className='btnAsignar' textBtn={isPending ? 'Asignando...' : 'Asignar'} onClick={handleAsignar} disabled={isPending}/>
                        <Button className='btnCancel' textBtn='Cancelar' onClick={onClose}/>
                    </div>
                </div>
            </div>
        </div>
    );
}
