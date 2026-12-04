import { query } from '@/lib/supabaseDb';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import AgentCards from '@/components/AgentCards';
import '@/styles/agentes.css';
export const dynamic = 'force-dynamic';

async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get('ticket_session')?.value;

    if (!token) return null;

    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch (error) {
        return null;
    }
}

export default async function Agentes() {
  const agentes: any = await query('SELECT id_usuario, nombre, apellido, correo, rol FROM usuarios');
  const user: any = await getSession();
    const rol: any = user.role;
    return (
        <>
            <header>
                <Navbar page="Miembros del equipo" />
            </header>
            <div className="agentes-layout">
                <Sidebar className="sidebar" rol={rol} />

                <main className="agentes-grid">
                    {agentes.map((agent: any) => {
                        const nombreCompleto = `${agent.nombre} ${agent.apellido}`;
                        return (
                            <AgentCards
                                key={agent.id_usuario}
                                idAgente={agent.id_usuario}
                                tituloCard={nombreCompleto}
                                subtituloCard={agent.rol}
                                descripcion={agent.correo}
                            />
                        );
                    })}
                </main>
            </div>
        </>
    );
}
