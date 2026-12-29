import { ShoppingBag, Sun, Moon, Lock, LogOut, User, Package } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";

interface NavbarProps {
  onGoHome: () => void;
  onOpenAdmin: () => void;
  onOpenUserLogin: () => void;
  onOpenMyOrders: () => void;
  onLogout?: () => void;
}

export function Navbar({
  onGoHome,
  onOpenAdmin,
  onOpenUserLogin,
  onOpenMyOrders,
  onLogout,
}: NavbarProps) {
  const { darkMode, toggleTheme } = useTheme();
  const { totalItems, openCart } = useCart();
  const { user, isAdmin, logout } = useAuth();

  const handleLogout = () => {
    logout();
    if (onLogout) {
      onLogout();
    } else {
      onGoHome();
    }
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-current/15 bg-white/95 dark:bg-zinc-950/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo D'UP em Black Ops One com apóstrofo vermelho */}
        <button
          onClick={onGoHome}
          className="text-2xl sm:text-3xl tracking-wider uppercase cursor-pointer"
          style={{ fontFamily: "'Black Ops One', sans-serif" }}
        >
          D<span className="text-[#D90429]">&apos;</span>UP
        </button>

        {/* Ações */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={toggleTheme}
            aria-label="Alternar tema"
            className="p-2 hover:text-[#D90429] transition cursor-pointer"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Área administrativa */}
          <button
            onClick={onOpenAdmin}
            aria-label="Área administrativa"
            className="p-2 hover:text-[#D90429] transition cursor-pointer"
          >
            <Lock size={18} />
          </button>

          {/* Meus Pedidos: visível apenas para cliente logado (USER) */}
          {user && !isAdmin && (
            <button
              onClick={onOpenMyOrders}
              aria-label="Meus pedidos"
              title="Meus pedidos"
              className="p-2 hover:text-[#D90429] transition cursor-pointer"
            >
              <Package size={18} />
            </button>
          )}

          {/* Login de Cliente: oculto quando já está logado */}
          {!user && (
            <button
              onClick={onOpenUserLogin}
              aria-label="Entrar como cliente"
              title="Entrar como cliente"
              className="p-2 hover:text-[#D90429] transition cursor-pointer"
            >
              <User size={18} />
            </button>
          )}

          {/* Ícone de sair: vermelho por padrão e branco/preto no hover */}
          {user && (
            <button
              onClick={handleLogout}
              aria-label="Sair"
              title="Sair"
              className="p-2 text-[#D90429] hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
            >
              <LogOut size={18} />
            </button>
          )}

          {/* Sacola: oculta quando o admin está logado */}
          {!isAdmin && (
            <button
              onClick={openCart}
              aria-label="Abrir sacola"
              className="relative p-2 hover:text-[#D90429] transition cursor-pointer"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#D90429] text-white text-[10px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}