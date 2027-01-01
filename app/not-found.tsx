import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background bg-grain bg-scanlines flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6 px-4">
        <div className="rounded-lg border border-destructive/30 bg-card overflow-hidden text-left font-mono text-sm">
          <div aria-hidden="true" className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-1 text-xs text-muted-foreground">error.log</span>
          </div>
          <div className="p-5 space-y-2">
            <p className="diff-remove">- GET /usuario → 404</p>
            <p role="alert" className="text-muted-foreground">
              Usuário não encontrado. Verifique se o nome do perfil do GitHub está correto.
            </p>
          </div>
        </div>

        <Button asChild className="w-full font-mono">
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            cd ~/
          </Link>
        </Button>
      </div>
    </main>
  );
}
