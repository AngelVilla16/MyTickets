import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import '@/styles/proyectospage.css';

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
export default async function Proyectos() {
  const user = await getSession() as { role?: string } | null;
  if (!user) {
      redirect('/');
  }
  const rol: string = user.role ?? '';
  return (
    <>
      <header>
        <Navbar page="Proyectos" rol={rol} />
      </header>
      <div className='proyectos-layout'>
        <Sidebar className='sidebar' rol={rol} />
        <main style={{ padding: '24px', color: '#DCEAF7' }}>
          <h2>Proyectos</h2>
          <p>Sección en construcción. La gestión de tickets está disponible en Dashboard y Mis Tickets.</p>
        </main>
      </div>
    </>

  );
}
