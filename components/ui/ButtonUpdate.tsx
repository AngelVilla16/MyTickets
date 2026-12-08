"use client";
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import "@/styles/card.css";

import { updateTicket } from "@/app/actions/update";

interface ButtonUpdateProps{
    idTicket:string,
    estado:string,
}

export default function ButtonUpdate({idTicket, estado}:ButtonUpdateProps){
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleUpdate = () => {
        startTransition(async () => {
            try {
                await updateTicket(idTicket, estado);
                router.refresh();
            } catch (e) {
                alert(e instanceof Error ? e.message : 'No se pudo actualizar el ticket');
            }
        });
    };

    return(
        <Button textBtn={isPending ? 'Actualizando...' : 'Actualizar Ticket'} className="btnUpdate" onClick={handleUpdate} disabled={isPending}/>
    );
}
