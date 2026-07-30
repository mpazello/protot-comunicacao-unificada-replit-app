import { Star } from "lucide-react";

// ─── Status badge ─────────────────────────────────────────────────────────────
export function StatusBadge({ status, size = "sm" }: { status: string; size?: "sm" | "md" }) {
  const styles: Record<string, string> = {
    Vencida: "bg-[#E53935] text-white",
    Atrasada: "bg-[#E53935] text-white",
    Pendente: "bg-[#0068AB] text-white",
    Concluída: "bg-[#1B5E20] text-white",
    Respondida: "bg-[#1B5E20] text-white",
  };
  const padding = size === "md" ? "px-2.5 py-0.5" : "px-2 py-0.5";
  return (
    <span
      className={`inline-flex items-center ${padding} rounded text-xs font-semibold ${styles[status] ?? "bg-[#F1F5F9] text-[#5A7295]"}`}
    >
      {status}
    </span>
  );
}

// ─── System origin badge ──────────────────────────────────────────────────────
// variant="text"  → inline coloured text (used in list cards)
// variant="pill"  → bordered pill (used in detail pages)
export function OrigemBadge({
  system,
  variant = "text",
}: {
  system: string;
  variant?: "text" | "pill";
}) {
  if (variant === "pill") {
    const colorMap: Record<string, string> = {
      CACO: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
      "E-CONTAS": "bg-[#E8F5E9] text-[#1B5E20] border-[#C8E6C9]",
      INTEGRA: "bg-[#E6F2F9] text-[#005086] border-[#B3D9F0]",
      SGA: "bg-[#F1F5F9] text-[#5A7295] border-[#CBD5E1]",
    };
    const style =
      colorMap[system.toUpperCase()] ?? "bg-[#F1F5F9] text-[#5A7295] border-[#CBD5E1]";
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded border text-xs font-semibold font-mono ${style}`}
      >
        {system}
      </span>
    );
  }

  // variant === "text"
  const colorMap: Record<string, string> = {
    CACO: "text-[#334155]",
    "E-CONTAS": "text-[#1B5E20]",
    INTEGRA: "text-[#005086]",
    SGA: "text-[#5A7295]",
  };
  const color = colorMap[system.toUpperCase()] ?? "text-[#5A7295]";
  return <span className={`text-sm font-medium ${color}`}>{system}</span>;
}

// ─── Favorite star button ─────────────────────────────────────────────────────
export function FavStar({
  active,
  onClick,
}: {
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className="p-1 rounded hover:bg-[#FFEDC2]/40 transition-colors"
      title={active ? "Remover dos favoritos" : "Adicionar aos favoritos"}
    >
      <Star
        className={`w-4 h-4 transition-colors ${
          active ? "fill-[#CC8B00] text-[#CC8B00]" : "text-[#CCD4E0] hover:text-[#CC8B00]"
        }`}
      />
    </button>
  );
}
