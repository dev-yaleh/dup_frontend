export function Footer() {
  return (
    <footer className="border-t border-current/15 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3
            className="text-2xl tracking-wider mb-3"
            style={{ fontFamily: "'Black Ops One', sans-serif" }}
          >
            D<span className="text-[#D90429]">&apos;</span>UP
          </h3>
          <p className="font-mono text-xs opacity-70 max-w-xs">
            Streetwear, Hip-Hop Chic &amp; Silent Luxury. Drops limitados com
            modelagem oversized.
          </p>
        </div>

        <div className="font-mono text-xs space-y-2 uppercase">
          <p className="font-bold mb-3">Navegação</p>
          <p className="opacity-70 hover:opacity-100 cursor-pointer">Drops</p>
          <p className="opacity-70 hover:opacity-100 cursor-pointer">
            Varsity &amp; Jackets
          </p>
          <p className="opacity-70 hover:opacity-100 cursor-pointer">
            Acessórios
          </p>
        </div>

        <div className="font-mono text-xs space-y-2 uppercase">
          <p className="font-bold mb-3">Contato</p>
          <p className="opacity-70">suporte@dup.com</p>
          <p className="opacity-70">@dup.streetwear</p>
        </div>
      </div>

      <div className="border-t border-current/10 py-4 text-center font-mono text-[11px] opacity-60">
        © {new Date().getFullYear()} D&apos;Up Store. Todos os direitos
        reservados.
      </div>
    </footer>
  );
}