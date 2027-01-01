import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Github,
  ExternalLink,
  Star,
  GitFork,
  BookOpen,
  Globe,
  FolderGit2,
} from 'lucide-react';
import { toWebUrl, type Repository } from '@/lib/portfolio';

// Cores oficiais aproximadas do GitHub Linguist, usadas no indicador de linguagem
export const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  Go: '#00ADD8',
  Rust: '#dea584',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Shell: '#89e051',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Vue: '#41b883',
  Dart: '#00B4AB',
};

interface FeaturedProjectsProps {
  repos: Repository[];
  projectCount: number;
  login: string;
  publicRepos: number;
  htmlUrl: string;
  reposComplete: boolean;
  primaryColor: string;
  inColumn?: boolean;
}

export default function FeaturedProjects({
  repos,
  projectCount,
  login,
  publicRepos,
  htmlUrl,
  reposComplete,
  primaryColor,
  inColumn = false,
}: FeaturedProjectsProps) {
  return (
    <div>
      <p className="font-mono text-xs text-muted-foreground mb-3">
        <span className="text-primary">$</span> ls ./projetos --featured
      </p>
      <h2 className="font-display text-2xl font-bold mb-6 flex items-center space-x-3">
        <BookOpen className="h-6 w-6" style={{ color: primaryColor }} />
        <span>Projetos em Destaque</span>
      </h2>

      {(!reposComplete || repos.length === 0) && (
        <p role="status" className="mb-6 font-mono text-sm text-muted-foreground">
          {reposComplete
            ? 'Nenhum projeto público para mostrar.'
            : 'O GitHub não entregou a lista completa de repositórios. Recarregue a página mais tarde.'}
        </p>
      )}

      <div
        className={
          inColumn
            ? 'grid grid-cols-1 md:grid-cols-2 gap-5'
            : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
        }
      >
        {repos.map((repo) => {
          const homepageUrl = toWebUrl(repo.homepage);
          return (
            <Card
              key={repo.id}
              className="border-border bg-card shadow-none hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/40 transition-all duration-200 overflow-hidden p-0"
            >
              <div className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2">
                <FolderGit2 className="h-3.5 w-3.5 shrink-0" style={{ color: primaryColor }} />
                <span className="min-w-0 font-mono text-xs text-muted-foreground truncate">
                  ~/{login}/{repo.name}
                </span>
              </div>

              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="min-w-0 text-base font-mono truncate">
                    {repo.name}
                  </CardTitle>
                  <div className="flex items-center gap-1 shrink-0">
                    {homepageUrl && !homepageUrl.includes('github.com') && (
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" asChild>
                        <a
                          href={homepageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir site de ${repo.name}`}
                        >
                          <Globe className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" asChild>
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${repo.name} no GitHub`}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  </div>
                </div>
                {repo.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {repo.description}
                  </p>
                )}
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-3">
                  {repo.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {repo.topics.slice(0, 3).map((topic) => (
                        <Badge key={topic} variant="outline" className="font-mono text-[10px] border-border">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-muted-foreground font-mono pt-1 border-t border-border">
                    <div className="flex items-center space-x-4 pt-3">
                      {repo.language && (
                        <span className="flex items-center space-x-1.5">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || primaryColor }}
                          />
                          <span>{repo.language}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 pt-3">
                      <span className="flex items-center space-x-1">
                        <Star className="h-3 w-3" />
                        <span>{repo.stargazers_count}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <GitFork className="h-3 w-3" />
                        <span>{repo.forks_count}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {projectCount > 6 && (
        <div className="text-center mt-8">
          <Button variant="outline" asChild className="font-mono">
            <a href={htmlUrl} target="_blank" rel="noopener noreferrer">
              ver todos os {publicRepos} repositórios
              <Github className="h-4 w-4 ml-2" />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
