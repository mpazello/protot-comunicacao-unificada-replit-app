import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 fade-in animate-in">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8 text-muted-foreground" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-2">Página não encontrada</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        A página que você está procurando não existe ou foi movida. Verifique o endereço e tente novamente.
      </p>
      <Button asChild>
        <Link href="/">Voltar para o Início</Link>
      </Button>
    </div>
  );
}
