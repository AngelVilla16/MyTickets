"use client";

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { deleteTicket } from "@/app/actions/delete";

interface DeleteButtonProps {
    idTicket: string;
}

export default function DeleteButton({idTicket}: DeleteButtonProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleDelete = () => {
        const confirmed = window.confirm('¿Eliminar este ticket? Esta acción no se puede deshacer.');
        if (!confirmed) return;

        startTransition(async () => {
            try {
                await deleteTicket(idTicket);
                router.refresh();
            } catch (error) {
                const message = error instanceof Error ? error.message : 'No se pudo eliminar el ticket';
                alert(message);
            }
        });
    };

    return(
        <Button
            type="button"
            textBtn={isPending ? "Eliminando..." : "Eliminar Ticket"}
            onClick={handleDelete}
        />
    );
}
