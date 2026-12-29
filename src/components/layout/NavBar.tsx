import { ShoppingBag, Sun, Moon, Lock } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { useCart } from "../../contexts/CartContext";

interface NavbarProps {
  onGoHome: () => void;
  onOpenAdmin: () => void;
}

export function Navbar({ onGoHome, onOpenAdmin }: NavbarProps) {
  const { darkMode, toggleTheme } = useTheme();
  const { totalItems, openCart } = useCart();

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

          <button
            onClick={onOpenAdmin}
            aria-label="Área administrativa"
            className="p-2 hover:text-[#D90429] transition cursor-pointer"
          >
            <Lock size={18} />
          </button>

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
        </div>
      </div>
    </nav>
  );
}