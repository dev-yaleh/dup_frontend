import { useState } from "react";
import { User, ArrowLeft } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../contexts/AuthContext";
import { apiFetch } from "../../services/api";

interface UserAuthProps {
  onSuccess: () => void;
  onBack: () => void;
}

export function UserAuth({ onSuccess, onBack }: UserAuthProps) {
  const { loginUser, loginWithGoogle } = useAuth();
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (isRegister) {
        await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
        setMessage("Conta criada com sucesso! Agora faça login.");
        setIsRegister(false);
        setPassword("");
      } else {
        await loginUser(email, password);
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-16 space-y-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
      >
        <ArrowLeft size={14} /> Voltar para a Loja
      </button>

      <div className="border border-current/15 p-8 space-y-6 bg-white dark:bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <User className="text-[#D90429]" size={22} />
          <h2
            className="text-3xl uppercase tracking-wide"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            {isRegister ? (
              <>
                Criar <span className="text-[#D90429]">Conta</span>
              </>
            ) : (
              <>
                Área do <span className="text-[#D90429]">Cliente</span>
              </>
            )}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block font-mono text-xs uppercase font-bold mb-1">
                Nome
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
              />
            </div>
          )}

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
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

          {message && (
            <p className="font-mono text-xs text-emerald-500 font-bold">
              {message}
            </p>
          )}

          {error && (
            <p className="font-mono text-xs text-[#D90429] font-bold">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-3 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
          >
            {loading
              ? "Carregando..."
              : isRegister
              ? "Criar Conta"
              : "Entrar"}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-current/15" />
          <span className="font-mono text-[10px] uppercase opacity-60">ou</span>
          <div className="h-px flex-1 bg-current/15" />
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              try {
                setError("");
                setMessage("");
                if (!credentialResponse.credential) {
                  throw new Error("Token do Google não recebido.");
                }
                await loginWithGoogle(credentialResponse.credential);
                onSuccess();
              } catch (err: any) {
                setError(err.message || "Erro ao entrar com Google.");
              }
            }}
            onError={() => setError("Falha ao autenticar com o Google.")}
            theme="filled_black"
            size="large"
            width="100%"
            text="continue_with"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setIsRegister((prev) => !prev);
            setError("");
            setMessage("");
          }}
          className="w-full font-mono text-xs uppercase underline opacity-75 hover:opacity-100 hover:text-[#D90429] cursor-pointer"
        >
          {isRegister
            ? "Já tenho conta — Entrar"
            : "Não tem conta? Cadastre-se"}
        </button>
      </div>
    </section>
  );
}