import { useState } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { loginAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin(email, password);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Credenciais administrativas inválidas.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-20">
      <div className="border border-current/15 p-8 space-y-6 bg-white dark:bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <Lock className="text-[#D90429]" size={22} />
          <h2
            className="text-3xl uppercase tracking-wide"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            Portal <span className="text-[#D90429]">ADM</span>
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail do Administrador"
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Senha
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          {error && (
            <p className="font-mono text-xs text-[#D90429] font-bold">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-3 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? "Autenticando..." : "Entrar no Painel"}
          </button>
        </form>
      </div>
    </section>
  );
}