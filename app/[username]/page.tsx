"use client";

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Github,
  MapPin,
  Calendar,
  Users,
  Code,
  ArrowLeft,
  Linkedin,
  Globe,
  Mail,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import FeaturedProjects, { LANGUAGE_COLORS } from '@/components/FeaturedProjects';
import {
  listProjects,
  parseConfig,
  pickFeatured,
  toLinkedinUrl,
  toReadableColor,
  toWebUrl,
  type Config,
  type Repository,
} from '@/lib/portfolio';

interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  location: string;
  blog: string;
  company: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
  email: string;
}

interface ProfileError {
  message: string;
  retryable: boolean;
}

async function fetchRepositories(
  uname: string
): Promise<{ items: Repository[]; complete: boolean }> {
  const items: Repository[] = [];
  try {
    for (let page = 1; ; page++) {
      const response = await fetch(
        `https://api.github.com/users/${uname}/repos?per_page=100&page=${page}`
      );
      if (!response.ok) return { items, complete: false };
      const pageData: Repository[] = await response.json();
      items.push(...pageData);
      if (pageData.length < 100) return { items, complete: true };
    }
  } catch {
    return { items, complete: false };
  }
}

async function fetchConfig(uname: string): Promise<Config> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${uname}/config/contents/portfolio.json`
    );
    if (response.ok) {
      const { content } = await response.json();
      const binary = Uint8Array.from(atob(String(content || '').replace(/\n/g, '')), (c) =>
        c.charCodeAt(0)
      );
      return parseConfig(JSON.parse(new TextDecoder('utf-8').decode(binary)));
    }
  } catch (err) {
    console.warn('portfolio.json inválido ou inacessível:', err);
  }
  return parseConfig(null);
}

async function fetchLinkedin(uname: string): Promise<string | undefined> {
  try {
    const response = await fetch(`https://api.github.com/users/${uname}/social_accounts`);
    if (!response.ok) return undefined;
    const accounts: { provider: string; url: string }[] = await response.json();
    return accounts.find((account) => account.provider === 'linkedin')?.url;
  } catch {
    return undefined;
  }
}

export default function UsernamePage() {
  const params = useParams<{ username: string }>();
  const username = params?.username;
  return <ProfilePage key={username} username={username} />;
}

function ProfilePage({ username }: { username: string | undefined }) {
  const router = useRouter();

  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [reposComplete, setReposComplete] = useState<boolean>(true);
  const [config, setConfig] = useState<Config | null>(null);
  const [autoLinkedin, setAutoLinkedin] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ProfileError | null>(null);
  const requestRef = useRef(0);

  const fetchUserData = async (uname: string) => {
    const request = ++requestRef.current;
    const isCurrent = () => request === requestRef.current;
    let retryable = true;
    try {
      setLoading(true);
      setError(null);

      let userResponse: Response;
      try {
        userResponse = await fetch(`https://api.github.com/users/${uname}`);
      } catch {
        throw new Error('Sem resposta do GitHub. Confira sua conexão e tente novamente.');
      }
      if (userResponse.status === 404) {
        retryable = false;
        throw new Error(
          'Usuário não encontrado. Verifique se o nome está correto e se o perfil é público.'
        );
      }
      if (userResponse.status === 403 || userResponse.status === 429) {
        throw new Error(
          'Limite de requisições da API do GitHub atingido. O limite é por hora: tente novamente mais tarde.'
        );
      }
      if (!userResponse.ok) {
        throw new Error('O GitHub não respondeu como esperado. Tente novamente em alguns minutos.');
      }
      const userData: GitHubUser = await userResponse.json();

      const [repos, userConfig, linkedin] = await Promise.all([
        fetchRepositories(uname),
        fetchConfig(uname),
        fetchLinkedin(uname),
      ]);
      if (!isCurrent()) return;

      setUser(userData);
      setRepositories(repos.items);
      setReposComplete(repos.complete);
      setConfig(userConfig);
      setAutoLinkedin(linkedin);
    } catch (err) {
      if (!isCurrent()) return;
      setError({
        message: err instanceof Error ? err.message : 'Erro ao carregar dados',
        retryable,
      });
    } finally {
      if (isCurrent()) setLoading(false);
    }
  };

  useEffect(() => {
    if (username) fetchUserData(username);
  }, [username]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error || !user) {
    return (
      <ErrorState
        error={error}
        onBack={() => router.push('/')}
        onRetry={() => username && fetchUserData(username)}
      />
    );
  }

  const primaryColor = toReadableColor(config?.primaryColor || '#3B82F6');
  const about = config?.about || user.bio;

  const linkedinUrl = toLinkedinUrl(config?.linkedin) || autoLinkedin;
  const websiteUrl = toWebUrl(config?.website) || toWebUrl(user.blog);
  const email = config?.email || user.email;

  const totalStars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const projects = listProjects(repositories, user.login);
  const featuredRepos = pickFeatured(repositories, projects, config?.featured);
  const hasExperience = (config?.experience.length ?? 0) > 0;
  const featuredProps = {
    repos: featuredRepos,
    projectCount: projects.length,
    login: user.login,
    publicRepos: user.public_repos,
    htmlUrl: user.html_url,
    reposComplete,
    primaryColor,
  };

  const topLanguages = projects
    .filter((repo) => !!repo.language)
    .reduce<Record<string, number>>((acc, repo) => {
      const lang = repo.language as string;
      acc[lang] = (acc[lang] || 0) + 1;
      return acc;
    }, {});

  const sortedLanguages = Object.entries(topLanguages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  return (
    <main className="min-h-screen bg-background bg-grain bg-scanlines">
      <div className="container relative z-10 mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-8 font-mono text-xs text-muted-foreground">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            cd ..
          </Link>
          <span>
            <span className="text-primary">~</span>/github-portfolio-generator/{user.login}
          </span>
        </div>

        {/* Profile Header */}
        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <div aria-hidden="true" className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                <span className="ml-1 font-mono text-xs text-muted-foreground">profile.json</span>
              </div>

              <div className="p-8 text-center">
                <Image
                  src={user.avatar_url}
                  alt={user.name || user.login}
                  width={112}
                  height={112}
                  priority
                  className="w-28 h-28 rounded-full mx-auto mb-6"
                  style={{ boxShadow: `0 0 0 3px hsl(var(--card)), 0 0 0 5px ${primaryColor}55` }}
                />

                <h1 className="font-display text-2xl font-bold mb-1" style={{ color: primaryColor }}>
                  {user.name || user.login}
                </h1>

                <p className="font-mono text-sm text-muted-foreground mb-4">@{user.login}</p>

                {about && (
                  <p className="text-foreground/80 mb-6 leading-relaxed text-sm">
                    {about}
                  </p>
                )}

                <div className="space-y-2.5 text-sm text-muted-foreground">
                  {user.location && (
                    <div className="flex items-center justify-center space-x-2">
                      <MapPin className="h-4 w-4" />
                      <span>{user.location}</span>
                    </div>
                  )}

                  {user.company && (
                    <div className="flex items-center justify-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span>{user.company}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Membro desde {new Date(user.created_at).getFullYear()}</span>
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex justify-center flex-wrap gap-2 mt-6">
                  <Button variant="outline" size="sm" asChild>
                    <a href={user.html_url} target="_blank" rel="noopener noreferrer">
                      <Github className="h-4 w-4 mr-2" />
                      GitHub
                    </a>
                  </Button>

                  {linkedinUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                        <Linkedin className="h-4 w-4 mr-2" />
                        LinkedIn
                      </a>
                    </Button>
                  )}

                  {websiteUrl && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={websiteUrl} target="_blank" rel="noopener noreferrer">
                        <Globe className="h-4 w-4 mr-2" />
                        Website
                      </a>
                    </Button>
                  )}

                  {email && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={`mailto:${email}`}>
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Stats abaixo do card */}
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
                <BarChart3 className="h-3.5 w-3.5 text-primary" />
                <span className="font-mono text-xs text-muted-foreground">stats.log</span>
              </div>
              <div className="p-5 grid grid-cols-3 divide-x divide-border font-mono">
                <div className="flex flex-col items-center text-center px-2">
                  <div className="text-xl font-bold" style={{ color: primaryColor }}>
                    {user.public_repos}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">repos</div>
                </div>

                <div className="flex flex-col items-center text-center px-2">
                  <div className="text-xl font-bold" style={{ color: primaryColor }}>
                    {user.followers}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">followers</div>
                </div>

                <div className="flex flex-col items-center text-center px-2">
                  <div className="text-xl font-bold" style={{ color: primaryColor }}>
                    {reposComplete ? totalStars : '?'}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">stars</div>
                </div>
              </div>
            </div>

            {/* Tecnologias abaixo do card */}
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
                <Code className="h-3.5 w-3.5 text-primary" />
                <span className="font-mono text-xs text-muted-foreground">stack.json</span>
              </div>
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  {config?.skills ? (
                    config.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="font-mono text-xs py-1 px-2.5">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    sortedLanguages.map(([language, count]) => (
                      <Badge key={language} variant="secondary" className="font-mono text-xs py-1 px-2.5">
                        <span
                          className="mr-1.5 h-1.5 w-1.5 rounded-full inline-block"
                          style={{ backgroundColor: LANGUAGE_COLORS[language] || primaryColor }}
                        />
                        {language} ({count})
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-2 space-y-8">
            {hasExperience ? (
              /* Linha do tempo de experiência no topo da coluna direita */
              <ExperienceTimeline
                experiences={config?.experience || []}
                primaryColor={primaryColor}
              />
            ) : (
              <FeaturedProjects {...featuredProps} inColumn />
            )}
          </div>
        </div>

        {hasExperience && <FeaturedProjects {...featuredProps} />}

        {/* Footer */}
        <div className="text-center mt-16 pt-8 border-t border-border font-mono text-xs">
          <p className="text-muted-foreground">
            <span className="text-primary">$</span> gerado via{' '}
            <Link href="/" className="font-medium hover:underline" style={{ color: primaryColor }}>
              github-portfolio-generator
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background bg-grain bg-scanlines">
      <div className="container relative z-10 mx-auto px-4 py-8">
        <Skeleton className="h-4 w-40 mb-8" />

        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-border bg-card">
              <CardContent className="p-8 text-center space-y-4">
                <Skeleton className="w-28 h-28 rounded-full mx-auto" />
                <Skeleton className="h-7 w-40 mx-auto" />
                <Skeleton className="h-4 w-28 mx-auto" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardContent className="p-5">
                <div className="grid grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-2 flex flex-col items-center">
                      <Skeleton className="h-6 w-10" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <Skeleton className="h-4 w-40" />
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-6 w-20" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="border-border bg-card">
              <CardHeader>
                <Skeleton className="h-4 w-40" />
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-start space-x-4">
                      <Skeleton className="w-3 h-3 rounded-full mt-2" />
                      <div className="space-y-2 w-full">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-2/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Skeleton className="h-7 w-56" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="border-border bg-card">
                <CardHeader>
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-14 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ErrorState({
  error,
  onBack,
  onRetry,
}: {
  error: ProfileError | null;
  onBack: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="min-h-screen bg-background bg-grain bg-scanlines flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6 px-4">
        <div className="rounded-lg border border-destructive/30 bg-card overflow-hidden text-left font-mono text-sm">
          <div aria-hidden="true" className="flex items-center gap-2 border-b border-border bg-white/[0.03] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-1 text-xs text-muted-foreground">error.log</span>
          </div>
          <div className="p-5 space-y-2">
            <p className="diff-remove">- fetch(usuário) falhou</p>
            <p role="alert" className="text-muted-foreground">
              {error?.message || 'Não foi possível carregar o perfil do GitHub'}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {error?.retryable && (
            <Button onClick={onRetry} className="w-full font-mono">
              <RefreshCw className="h-4 w-4 mr-2" />
              tentar novamente
            </Button>
          )}
          <Button onClick={onBack} variant="outline" className="w-full font-mono">
            <ArrowLeft className="h-4 w-4 mr-2" />
            cd ~/
          </Button>
        </div>
      </div>
    </div>
  );
}
