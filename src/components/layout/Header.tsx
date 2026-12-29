interface HeaderProps {
  onExploreDrops: () => void;
}

export function Header({ onExploreDrops }: HeaderProps) {
  return (
    <header className="relative w-full border-b border-current/15 overflow-hidden bg-zinc-100 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 py-20 sm:py-28 flex flex-col items-start gap-6">
        <span className="font-mono text-xs uppercase tracking-widest px-3 py-1 bg-[#D90429] text-white font-bold">
          Drop 01 / 2026
        </span>

        <h1
          className="text-5xl sm:text-7xl lg:text-8xl uppercase leading-[0.95] tracking-tight"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Urban Street
          <br />
          <span className="text-[#D90429]">Silent</span> Luxury
        </h1>

        <p
          className="max-w-xl text-sm sm:text-base opacity-75"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          Peças oversized, jaquetas varsity, relógios cronógrafos e acessórios
          desenvolvidos para quem dita o ritmo da rua.
        </p>

        <button
          onClick={onExploreDrops}
          className="mt-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-mono text-xs uppercase font-bold px-8 py-4 hover:bg-[#D90429] hover:text-white dark:hover:bg-[#D90429] dark:hover:text-white transition cursor-pointer"
        >
          Explorar Coleção →
        </button>
      </div>
    </header>
  );
}