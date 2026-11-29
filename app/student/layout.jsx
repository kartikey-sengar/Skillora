import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

export default async function StudentLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (session.user.role !== 'student') {
    redirect('/admin/dashboard');
  }

  if (session.user.accountStatus === 'pending') {
    redirect('/pending-approval');
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main">
      <Sidebar user={session.user} role="student" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar user={session.user} />
        <main className="flex-1 overflow-y-auto">
          <div className="page-container p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
