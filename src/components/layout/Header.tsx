interface HeaderProps {
  onExploreDrops: () => void;
}

export function Header({ onExploreDrops }: HeaderProps) {
  return (
    <header className="relative w-full min-h-[520px] sm:min-h-[600px] border-b border-current/15 overflow-hidden bg-zinc-950 flex items-center">
      {/* Imagem de fundo do Banner */}
      <img
        src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1600&q=80"
        alt="D'UP Urban Streetwear Banner"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-50 scale-105 transition-transform duration-1000 hover:scale-100"
      />

      {/* Gradiente escuro para contraste no estilo Silent Luxury */}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/75 to-transparent" />

      {/* Conteúdo com animação de entrada */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 sm:py-28 w-full flex flex-col items-start gap-6 animate-fade-up">
        <span className="font-mono text-xs uppercase tracking-widest px-3 py-1 bg-[#D90429] text-white font-bold">
          Drop 01 / 2026
        </span>

        <h1
          className="text-5xl sm:text-7xl lg:text-8xl uppercase leading-[0.95] tracking-tight text-white"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Urban Street
          <br />
          <span className="text-[#D90429]">Silent</span> Luxury
        </h1>

        <p
          className="max-w-xl text-sm sm:text-base text-zinc-200/90"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          Peças oversized, jaquetas varsity, relógios cronógrafos e acessórios
          desenvolvidos para quem dita o ritmo da rua.
        </p>

        <button
          onClick={onExploreDrops}
          className="mt-2 bg-white text-zinc-950 font-mono text-xs uppercase font-bold px-8 py-4 hover:bg-[#D90429] hover:text-white transition cursor-pointer"
        >
          Explorar Coleção →
        </button>
      </div>
    </header>
  );
}