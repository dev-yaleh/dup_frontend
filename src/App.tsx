import React, { useEffect, useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { CartProvider, useCart } from "./contexts/CartContext";
import { TickerBar } from "./components/layout/TickerBar";
import { Navbar } from "./components/layout/NavBar";
import { Header } from "./components/layout/Header";
import { CartDrawer } from "./components/shop/CartDrawer";
import { Footer } from "./components/layout/Footer";
import { AdminProductForm } from "./components/admin/AdminProductForm";
import { UserAuth } from "./components/shop/UserAuth";
import { apiFetch } from "./services/api";
import type { Category, Product } from "./types";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { AdminOrders } from "./components/admin/AdminOrders";
import { ProductModal } from "./components/shop/ProductModal";
import { Checkout } from "./components/shop/Checkout";
import { MyOrders } from "./components/shop/MyOrders";

type View =
  | "HOME"
  | "CHECKOUT"
  | "USER_LOGIN"
  | "MY_ORDERS"
  | "ADMIN_LOGIN"
  | "ADMIN_DASHBOARD"
  | "ADMIN_CREATE"
  | "ADMIN_ORDERS";

function AppContent() {
  const { user, loginAdmin, logout } = useAuth();
  const { addItem } = useCart();
  const isAdmin = user?.role === "ADMIN";

  const [view, setView] = useState<View>("HOME");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Estados do Login Administrativo
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Estados dos produtos
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const loadProducts = () => {
    apiFetch<Product[]>("/products")
      .then(setProducts)
      .catch(() => setProducts([]));
  };
  const loadCategories = () =>
    apiFetch<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Deseja realmente excluir este produto?")) return;
    await apiFetch(`/products/${id}`, { method: "DELETE" });
    loadProducts();
  };

  const scrollToDrops = () => {
    document.getElementById("drops")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setLoggingIn(true);

    try {
      await loginAdmin(adminEmail.trim(), adminPassword);
      setView("ADMIN_DASHBOARD");
    } catch (err: any) {
      setAdminError(err?.message || "Credenciais administrativas inválidas.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleQuickAdd = (product: Product) => {
    const firstVariant = (product as any).variants?.[0];
    const color = firstVariant?.color || "Padrão";
    const size = firstVariant?.size || "U";

    addItem(product, color, size);
  };

  const handleLogout = async () => {
    await logout();
    setView("HOME");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
      <TickerBar />
      <Navbar
        onGoHome={() => setView("HOME")}
        onOpenAdmin={() => setView(isAdmin ? "ADMIN_DASHBOARD" : "ADMIN_LOGIN")}
        onOpenUserLogin={() => setView("USER_LOGIN")}
        onOpenMyOrders={() => setView(user ? "MY_ORDERS" : "USER_LOGIN")}
      />

      {/* Barra de navegação rápida quando logado como ADM */}
      {isAdmin && (
        <div className="border-b border-current/15 bg-zinc-100 dark:bg-zinc-900">
          <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase">
            <span className="font-bold text-[#D90429]">
              Modo ADM ({user?.email})
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setView("HOME")}
                className={`hover:text-[#D90429] transition ${
                  view === "HOME" ? "underline font-bold" : ""
                }`}
              >
                Ver Loja
              </button>
              <button
                type="button"
                onClick={() => setView("ADMIN_CREATE")}
                className={`hover:text-[#D90429] transition ${
                  view === "ADMIN_CREATE" ? "underline font-bold" : ""
                }`}
              >
                Cadastrar Produto
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[#D90429] hover:underline font-bold"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {view === "HOME" && (
          <>
            <Header onExploreDrops={scrollToDrops} />

            <section
              id="drops"
              className="max-w-7xl mx-auto px-4 py-12 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2
                  className="text-3xl uppercase"
                  style={{ fontFamily: "'Anton', sans-serif" }}
                >
                  Drops <span className="text-[#D90429]">Disponíveis</span>
                </h2>
                <span className="font-mono text-xs opacity-60">
                  {products.length} item(ns)
                </span>
              </div>

              {products.length === 0 ? (
                <p className="font-mono text-xs opacity-60">
                  Nenhum produto cadastrado ainda.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {products.map((product) => {
                    const firstImage = (product as any).images?.[0];
                    const imgUrl =
                      typeof firstImage === "string"
                        ? firstImage
                        : firstImage?.thumbUrl || firstImage?.url;

                    return (
                      <article
                        key={product.id}
                        className="border border-current/15 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col overflow-hidden group"
                      >
                        <div
                          onClick={() => setSelectedProduct(product)}
                          className="aspect-square bg-zinc-200 dark:bg-zinc-800 overflow-hidden cursor-pointer"
                        >
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-mono text-[10px] opacity-40">
                              SEM FOTO
                            </div>
                          )}
                        </div>

                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 
                            onClick={() => setSelectedProduct(product)}
                            className="font-bold text-sm uppercase">
                              {product.name}
                            </h3>
                            {(product as any).category_name && (
                              <p className="font-mono text-[10px] uppercase opacity-60">
                                {(product as any).category_name}
                              </p>
                            )}
                            <p className="font-mono text-sm font-bold text-[#D90429] pt-2">
                              R${" "}
                              {Number(product.price)
                                .toFixed(2)
                                .replace(".", ",")}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className="w-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-2 font-mono text-[11px] uppercase font-bold hover:bg-[#D90429] hover:text-white dark:hover:bg-[#D90429] dark:hover:text-white transition"
                          >
                            + Add to Bag
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {view === "USER_LOGIN" && (
          <section className="max-w-md mx-auto px-4 py-16">
            <UserAuth
              onSuccess={() => setView("HOME")}
              onBack={() => setView("HOME")}
            />
          </section>
        )}

        {view === "CHECKOUT" && (
          <Checkout
            onBack={() => setView("HOME")}
            onSuccess={() => {
              loadProducts(); // Atualiza o estoque na Home após a compra!
              setView("HOME");
            }}
            onRequireLogin={() => setView("USER_LOGIN")}
          />
        )}

        {view === "ADMIN_LOGIN" && (
          <section className="max-w-md mx-auto px-4 py-16">
            <form
              onSubmit={handleAdminLogin}
              className="border border-current/20 p-8 space-y-5 bg-zinc-50 dark:bg-zinc-900/50"
            >
              <h2
                className="text-3xl uppercase"
                style={{ fontFamily: "'Anton', sans-serif" }}
              >
                Portal <span className="text-[#D90429]">ADM</span>
              </h2>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@dup.com"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
                />
              </div>

              {adminError && (
                <p className="font-mono text-xs text-[#D90429]">{adminError}</p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full bg-[#D90429] text-white py-3 font-mono text-xs uppercase font-bold hover:opacity-90 disabled:opacity-50 transition"
              >
                {loggingIn ? "Entrando..." : "Entrar no Painel"}
              </button>
            </form>
          </section>
        )}

        {view === "ADMIN_DASHBOARD" && isAdmin && (
          <AdminDashboard
            products={products}
            categories={categories}
            onCreateNew={() => {
              setEditingProduct(null);
              setView("ADMIN_CREATE");
            }}
            onEdit={(product) => {
              setEditingProduct(product);
              setView("ADMIN_CREATE");
            }}
            onDelete={handleDeleteProduct}
            onGoOrders={() => setView("ADMIN_ORDERS")}
            onCategoryCreated={loadCategories}
          />
        )}

        {view === "ADMIN_CREATE" && isAdmin && (
          <AdminProductForm
            categories={categories}
            editingProduct={editingProduct}
            onSaved={() => {
              loadProducts();
              setEditingProduct(null);
              setView("ADMIN_DASHBOARD");
            }}
            onCancel={() => {
              setEditingProduct(null);
              setView("ADMIN_DASHBOARD");
            }}
          />
        )}

        {view === "ADMIN_ORDERS" && isAdmin && (
          <AdminOrders onBack={() => setView("ADMIN_DASHBOARD")} />
        )}

        {view === "MY_ORDERS" && <MyOrders onBack={() => setView("HOME")} />}
      </main>

      <Footer />
      {!isAdmin && <CartDrawer onCheckout={() => setView("CHECKOUT")} />}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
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
