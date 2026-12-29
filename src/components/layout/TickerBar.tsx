export function TickerBar() {
  const text =
    "FREE SHIPPING OVER R$ 499  •  NEW DROP: HERITAGE VARSITY  •  STREETWEAR & SILENT LUXURY  •  LIMITED EDITION  •  ";

  return (
    <div className="w-full bg-[#D90429] text-white overflow-hidden py-1.5 select-none">
      <div className="animate-marquee font-mono text-[11px] font-bold tracking-widest uppercase">
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}