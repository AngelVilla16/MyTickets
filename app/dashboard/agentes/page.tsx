import { query } from '@/lib/supabaseDb';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { redirect } from 'next/navigation';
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
    } catch {
        return null;
    }
}

type Agente = {
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
    rol: string;
};

export default async function Agentes() {
  const user = await getSession() as { role?: string } | null;
  if (!user) {
      redirect('/');
  }
  const agentes = await query('SELECT id_usuario, nombre, apellido, correo, rol FROM usuarios') as Agente[];
  const rol: string = user.role ?? '';
    return (
        <>
            <header>
                <Navbar page="Miembros del equipo" />
            </header>
            <div className="agentes-layout">
                <Sidebar className="sidebar" rol={rol} />

                <main className="agentes-grid">
                    {agentes.map((agent) => {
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
