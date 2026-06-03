import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, ScanLine, ShoppingCart, BarChart3, UtensilsCrossed, Package, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/scan', icon: ScanLine, label: 'Scan' },
  { path: '/inventory', icon: Package, label: 'Pantry' },
  { path: '/meals', icon: UtensilsCrossed, label: 'Meals' },
  { path: '/grocery', icon: ShoppingCart, label: 'Grocery' },
  { path: '/health', icon: BarChart3, label: 'Health' },
];

export default function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-20 md:pb-6 md:pl-20">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-card/95 backdrop-blur-lg border-t border-border z-50">
        <div className="flex items-center justify-around px-2 py-1">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-200",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5]")} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop side nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 bg-card border-r border-border flex-col items-center py-6 gap-2 z-50">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-6">
          <span className="text-primary-foreground font-display font-bold text-lg">N</span>
        </div>
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 px-3 rounded-xl transition-all duration-200 w-16",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
        <div className="mt-auto">
          <Link
            to="/profile"
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 px-3 rounded-xl transition-all w-16",
              location.pathname === '/profile'
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-medium">Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}