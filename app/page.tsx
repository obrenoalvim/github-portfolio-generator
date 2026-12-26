"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toUsername } from '@/lib/portfolio';
import { Code, Star, GitFork, GitCommitHorizontal } from 'lucide-react';

export default function Home() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const uname = toUsername(username);
    if (uname) {
      router.push(`/${encodeURIComponent(uname)}`);
    }
  };

  return (
    <main className="min-h-screen relative bg-background bg-grain bg-scanlines terminal-glow">
      <div className="container relative z-10 mx-auto px-4 py-20 sm:py-28">
        <div className="max-w-3xl mx-auto space-y-16">
          {/* Eyebrow */}
          <div className="flex justify-center animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-dot-pulse" />
              github-portfolio-generator
            </span>
          </div>

          {/* Hero terminal */}
          <div className="space-y-6">
            <h1 className="text-center font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground animate-fade-up [animation-delay:80ms]">
              Seu perfil GitHub,{' '}
              <span className="text-primary text-glow">compilado</span> em portfólio.
            </h1>

            <p className="text-center text-muted-foreground max-w-xl mx-auto leading-relaxed animate-fade-up [animation-delay:140ms]">
              Sem builder, sem drag-and-drop. Digite um username, o sistema lê seus
              repositórios direto da API do GitHub e monta a apresentação.
            </p>

            <div className="mx-auto max-w-xl rounded-lg border border-border bg-card shadow-2xl shadow-black/40 overflow-hidden animate-fade-up [animation-delay:200ms]">
              {/* titlebar */}
              <div aria-hidden="true" className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                <span className="ml-2 font-mono text-xs text-muted-foreground">portfolio.sh</span>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-5 sm:p-6 font-mono text-sm sm:text-[15px] space-y-3">
                  <p className="text-muted-foreground">
                    <span className="text-primary">$</span> npx github-portfolio-generator
                  </p>
                  <p className="diff-add">+ lendo repositórios, linguagens e atividade recente...</p>
                  <p className="text-muted-foreground">
                    <span className="text-primary">$</span> informe o usuário e pressione enter
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-primary shrink-0">➜</span>
                    <span className="text-accent-foreground shrink-0 hidden sm:inline">~/github</span>
                    <span className="text-muted-foreground shrink-0">$</span>
                    <div className="relative flex-1 flex items-center">
                      <Input
                        autoFocus
                        type="text"
                        placeholder="octocat"
                        aria-label="Nome de usuário do GitHub"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="h-auto flex-1 border-0 bg-transparent px-0 py-0 font-mono text-base text-foreground shadow-none placeholder:text-muted-foreground/40 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <span className="h-4 w-[7px] bg-primary animate-caret" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border bg-white/[0.02] px-5 sm:px-6 py-3">
                  <button
                    type="button"
                    onClick={() => setUsername('octocat')}
                    className="font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    exemplo: octocat
                  </button>
                  <Button type="submit" size="sm" className="font-mono" disabled={!toUsername(username)}>
                    gerar portfólio ↵
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Features as diff panels */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                file: 'analysis.diff',
                icon: Code,
                title: 'Análise Automática',
                lines: [
                  'repositórios e linguagens analisados',
                  'habilidades destacadas automaticamente',
                ],
                note: 'sem configuração manual',
              },
              {
                file: 'config.json',
                icon: Star,
                title: 'Personalização',
                lines: [
                  'crie um repositório "config" público',
                  'defina cores, layout e seções',
                ],
                note: 'totalmente sob seu controle',
              },
              {
                file: 'sync.log',
                icon: GitFork,
                title: 'Sempre Atualizado',
                lines: [
                  'dados lidos em tempo real via API',
                  'projetos recentes sempre refletidos',
                ],
                note: 'zero cache, zero desatualização',
              },
            ].map(({ file, icon: Icon, title, lines, note }, i) => (
              <div
                key={file}
                className="rounded-lg border border-border bg-card overflow-hidden hover:border-primary/40 transition-colors animate-fade-up"
                style={{ animationDelay: `${260 + i * 80}ms` }}
              >
                <div className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono text-xs text-muted-foreground">{file}</span>
                </div>
                <div className="p-4 space-y-2">
                  <h2 className="font-display font-semibold text-foreground text-sm">{title}</h2>
                  <div className="font-mono text-[13px] leading-relaxed space-y-0.5">
                    {lines.map((l) => (
                      <p key={l} className="diff-add">+ {l}</p>
                    ))}
                    <p className="text-muted-foreground">&nbsp;&nbsp;{note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* How it works — git log */}
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <p className="font-mono text-xs text-muted-foreground mb-6">
              <span className="text-primary">$</span> git log --oneline --graph
            </p>

            <ol className="space-y-6">
              {[
                {
                  hash: 'a1c9f3e',
                  title: 'Digite seu username',
                  desc: 'insira o usuário do GitHub no terminal acima',
                },
                {
                  hash: 'e77b02d',
                  title: 'Processamento',
                  desc: 'coletamos perfil e repositórios via API do GitHub',
                },
                {
                  hash: '9f4d1ab',
                  title: 'Portfólio pronto',
                  desc: 'apresentação profissional gerada instantaneamente',
                },
              ].map((step, i, arr) => (
                <li key={step.hash} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <GitCommitHorizontal className="h-4 w-4 text-primary shrink-0" />
                    {i < arr.length - 1 && <span className="w-px flex-1 bg-border mt-1" />}
                  </div>
                  <div className="pb-2">
                    <p className="font-mono text-xs text-muted-foreground">
                      <span className="diff-add">{step.hash}</span>
                    </p>
                    <h2 className="font-display font-semibold text-foreground">{step.title}</h2>
                    <p className="text-muted-foreground text-sm mt-0.5">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Config tip — second terminal window */}
          <div className="rounded-lg border border-border bg-card shadow-xl shadow-black/30 overflow-hidden">
            <div aria-hidden="true" className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
              <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
              <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
              <span className="ml-2 font-mono text-xs text-muted-foreground">
                config/portfolio.json
              </span>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-muted-foreground text-sm">
                💡 Crie um repositório público chamado{' '}
                <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs text-primary">
                  config
                </code>{' '}
                com um arquivo{' '}
                <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs text-primary">
                  portfolio.json
                </code>{' '}
                para personalizar o resultado:
              </p>

              <pre className="rounded-md border border-border bg-background p-4 font-mono text-[13px] leading-relaxed overflow-x-auto text-foreground/80">
{`{
  "theme": {
    "primaryColor": "#3B82F6",
    "backgroundColor": "#F8FAFC",
    "textColor": "#1E293B"
  },
  "sections": {
    "about": "Desenvolvedor apaixonado por...",
    "skills": ["JavaScript", "React", "Node.js"],
    "featured": ["repo1", "repo2", "repo3"]
  },
  "social": {
    "linkedin": "seu-linkedin",
    "website": "https://seusite.com"
  }
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
