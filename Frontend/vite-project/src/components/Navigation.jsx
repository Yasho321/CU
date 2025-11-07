import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Menu, X, FileText, LogOut } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../stores/useAuthStore';
import { Button } from './ui/button';

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { authUser, logout } = useAuthStore();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    setIsMobileMenuOpen(false);
  };

  // Check if user is on a protected page
  const isProtectedPage = ['/dashboard', '/invoices', '/upload', '/human-review'].some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={authUser ? '/dashboard' : '/'} className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-fast">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
              InvoiceAI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {authUser && isProtectedPage ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Dashboard
                </Link>
                <Link
                  to="/invoices"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Invoices
                </Link>
                <Link
                  to="/upload"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Upload
                </Link>
                <Link
                  to="/human-review"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Review Queue
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className="text-foreground/80 hover:text-foreground transition-fast">
                  Home
                </Link>
                <a
                  href="#features"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Features
                </a>
                <a
                  href="#testimonials"
                  className="text-foreground/80 hover:text-foreground transition-fast"
                >
                  Testimonials
                </a>
              </>
            )}
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-lg">
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            {authUser ? (
              <>
                <span className="text-sm text-muted-foreground">{authUser.name}</span>
                <Button variant="ghost" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button className="btn-primary">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-lg">
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-4">
              {authUser && isProtectedPage ? (
                <>
                  <Link
                    to="/dashboard"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/invoices"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Invoices
                  </Link>
                  <Link
                    to="/upload"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Upload
                  </Link>
                  <Link
                    to="/human-review"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Review Queue
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <a
                    href="#features"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Features
                  </a>
                  <a
                    href="#testimonials"
                    className="text-foreground/80 hover:text-foreground transition-fast py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Testimonials
                  </a>
                </>
              )}
              {authUser ? (
                <>
                  <div className="text-sm text-muted-foreground py-2">{authUser.name}</div>
                  <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="btn-primary w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
