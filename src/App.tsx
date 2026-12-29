import { useEffect, useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { TickerBar } from "./components/layout/TickerBar";
import { Header } from "./components/layout/Header";
import { CartDrawer } from "./components/shop/CartDrawer";
import { Footer } from "./components/layout/Footer";
import { apiFetch } from "./services/api";
import type { Category, Product } from "./types";
import { Navbar } from "./components/layout/NavBar";
import { ProductList } from "./components/layout/ProductList";
import { AdminLogin } from "./components/admin/AdminLogin";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { AdminCreate } from "./components/admin/AdminCreate";
import { AdminOrders } from "./components/admin/AdminOrders";
import { Checkout } from "./components/shop/Checkout";
import { ProductModal } from "./components/shop/ProductModal";
import { UserAuth } from "./components/shop/UserAuth";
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
  const [view, setView] = useState<View>("HOME");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { isAdmin } = useAuth();

  const loadCatalog = () => {
    apiFetch<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
    apiFetch<Product[]>("/products")
      .then(setProducts)
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Deseja realmente excluir este produto?")) return;
    await apiFetch(`/products/${id}`, { method: "DELETE" });
    loadCatalog();
  };

  const scrollToDrops = () => {
    document.getElementById("drops")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100 transition-colors">
      <TickerBar />
      <Navbar
        onGoHome={() => setView("HOME")}
        onOpenAdmin={() => setView(isAdmin ? "ADMIN_DASHBOARD" : "ADMIN_LOGIN")}
        onOpenUserLogin={() => setView("USER_LOGIN")}
        onOpenMyOrders={() => setView("MY_ORDERS")}
        onLogout={() => setView("HOME")}
      />

      <main className="flex-1">
        {view === "HOME" && (
          <>
            <Header onExploreDrops={scrollToDrops} />
            <ProductList
              products={products}
              categories={categories}
              onSelectProduct={(product) => setSelectedProduct(product)}
            />
          </>
        )}

        {view === "CHECKOUT" && <Checkout onBack={() => setView("HOME")} />}

        {view === "USER_LOGIN" && (
          <UserAuth
            onSuccess={() => setView("HOME")}
            onBack={() => setView("HOME")}
          />
        )}

        {view === "MY_ORDERS" && (
          <MyOrders onBack={() => setView("HOME")} />
        )}

        {view === "ADMIN_LOGIN" && (
          <AdminLogin onSuccess={() => setView("ADMIN_DASHBOARD")} />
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
            onCategoryCreated={loadCatalog}
          />
        )}

        {view === "ADMIN_CREATE" && isAdmin && (
          <AdminCreate
            categories={categories}
            editingProduct={editingProduct}
            onCancel={() => setView("ADMIN_DASHBOARD")}
            onSaved={() => {
              loadCatalog();
              setView("ADMIN_DASHBOARD");
            }}
          />
        )}

        {view === "ADMIN_ORDERS" && isAdmin && (
          <AdminOrders onBack={() => setView("ADMIN_DASHBOARD")} />
        )}
      </main>

      <Footer />
      <CartDrawer onCheckout={() => setView("CHECKOUT")} />
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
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