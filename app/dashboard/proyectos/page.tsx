import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Table from '@/components/DashboardTable';
import '@/styles/proyectospage.css';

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
export default async function Proyectos() {
  const user: any = await getSession();
  const rol: any = user.role;
  return (
    <>
      <header>
        <Navbar/>
      </header>
      <div className='proyectos-layout'>
        <Sidebar className='sidebar' rol={rol} />
      </div>
    </>

  );
}
