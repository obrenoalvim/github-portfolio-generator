export interface Repository {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  topics: string[];
  is_template: boolean;
  fork: boolean;
}

export interface ExperienceItem {
  title: string;
  company: string;
  period: string;
  summary?: string;
  highlights?: string[];
}

export interface Config {
  primaryColor?: string;
  about?: string;
  skills?: string[];
  featured?: string[];
  experience: ExperienceItem[];
  linkedin?: string;
  website?: string;
  email?: string;
}

const CARD_BACKGROUND = '#11141a';
const MIN_CONTRAST = 4.5;

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function asText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function asTextList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.map(asText).filter((item): item is string => !!item);
}

export function parseConfig(raw: unknown): Config {
  const root = asObject(raw);
  const theme = asObject(root.theme);
  const sections = asObject(root.sections);
  const social = asObject(root.social);

  return {
    primaryColor: asText(theme.primaryColor),
    about: asText(sections.about),
    skills: asTextList(sections.skills),
    featured: asTextList(sections.featured),
    experience: (Array.isArray(sections.experience) ? sections.experience : [])
      .map(asObject)
      .map((item) => ({
        title: asText(item.title) ?? '',
        company: asText(item.company) ?? '',
        period: asText(item.period) ?? '',
        summary: asText(item.summary),
        highlights: asTextList(item.highlights),
      }))
      .filter((item) => item.title || item.company),
    linkedin: asText(social.linkedin),
    website: asText(social.website),
    email: asText(social.email),
  };
}

export function toWebUrl(value: string | null | undefined): string | undefined {
  const text = value?.trim();
  if (!text) return undefined;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return url.hostname.includes('.') ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function toLinkedinUrl(value: string | undefined): string | undefined {
  const text = value?.trim().replace(/\/+$/, '');
  if (!text) return undefined;
  return text.includes('/')
    ? toWebUrl(text)
    : `https://linkedin.com/in/${encodeURIComponent(text.replace(/^@/, ''))}`;
}

export function toUsername(value: string): string {
  return value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');
}

export function isUsername(value: string): boolean {
  return value.length <= 39 && /^[a-z0-9][a-z0-9-]*(?:_[a-z0-9]+)?$/i.test(value);
}

export function listProjects(repos: Repository[], username: string): Repository[] {
  const hidden = ['config', 'readme', username.toLowerCase()];
  return repos
    .filter((repo) => !repo.fork && !hidden.includes(repo.name.toLowerCase()))
    .sort((a, b) => {
      if (a.is_template !== b.is_template) return a.is_template ? 1 : -1;
      return b.stargazers_count - a.stargazers_count;
    });
}

export function pickFeatured(
  repos: Repository[],
  projects: Repository[],
  featured: string[] | undefined
): Repository[] {
  if (!featured) return projects.slice(0, 6);
  return Array.from(new Set(featured))
    .map((name) => repos.find((repo) => repo.name === name))
    .filter((repo): repo is Repository => !!repo);
}

function toChannels(hex: string): number[] | null {
  const digits = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)?.[1];
  if (!digits) return null;
  const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits;
  return [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16));
}

function luminance(channels: number[]): number {
  const [r, g, b] = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function toReadableColor(color: string): string {
  const original = toChannels(color);
  if (!original) return color;
  const background = luminance(toChannels(CARD_BACKGROUND)!) + 0.05;

  for (let step = 0; step <= 20; step++) {
    const mixed = original.map((channel) =>
      Math.round(channel + (255 - channel) * (step / 20))
    );
    if ((luminance(mixed) + 0.05) / background >= MIN_CONTRAST) {
      return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
    }
  }
  return '#ffffff';
}

export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
