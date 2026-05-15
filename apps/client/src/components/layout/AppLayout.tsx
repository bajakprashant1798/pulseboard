import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground selection:bg-primary selection:text-primary-foreground dark">
      <Navbar />
      <main className="flex-1 w-full mx-auto relative pt-16">
        <Outlet />
      </main>
    </div>
  );
}
