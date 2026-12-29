import { useEffect, useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { TickerBar } from "./components/layout/TickerBar";
import { Navbar } from "./components/layout/Navbar";
import { Header } from "./components/layout/Header";
import { ProductList } from "./components/shop/ProductList";
import { CartDrawer } from "./components/shop/CartDrawer";
import { Footer } from "./components/layout/Footer";
import { apiFetch } from "./services/api";
import type { Category, Product } from "./types";

type View = "HOME" | "CHECKOUT" | "ADMIN_LOGIN";

function AppContent() {
  const [view, setView] = useState<View>("HOME");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));

    apiFetch<Product[]>("/products")
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const scrollToDrops = () => {
    document.getElementById("drops")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
      <TickerBar />
      <Navbar
        onGoHome={() => setView("HOME")}
        onOpenAdmin={() => setView("ADMIN_LOGIN")}
      />

      <main className="flex-1">
        {view === "HOME" && (
          <>
            <Header onExploreDrops={scrollToDrops} />
            <ProductList
              products={products}
              categories={categories}
              onSelectProduct={(product) =>
                console.log("Abrir modal do produto:", product.name)
              }
            />
          </>
        )}

        {view === "CHECKOUT" && (
          <section className="max-w-3xl mx-auto px-4 py-16">
            <h2
              className="text-3xl uppercase mb-4"
              style={{ fontFamily: "'Anton', sans-serif" }}
            >
              Checkout
            </h2>
            <p className="font-mono text-xs opacity-70">
              Tela de finalização de pedido (próximo bloco).
            </p>
          </section>
        )}

        {view === "ADMIN_LOGIN" && (
          <section className="max-w-md mx-auto px-4 py-16">
            <h2
              className="text-3xl uppercase mb-4"
              style={{ fontFamily: "'Anton', sans-serif" }}
            >
              Portal <span className="text-[#D90429]">ADM</span>
            </h2>
            <p className="font-mono text-xs opacity-70">
              Login administrativo e as 3 telas de gestão (próximo bloco).
            </p>
          </section>
        )}
      </main>

      <Footer />
      {!isAdmin && <CartDrawer onCheckout={() => setView("CHECKOUT")} />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}