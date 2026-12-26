"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Briefcase, GitCommitHorizontal } from 'lucide-react';

import type { ExperienceItem } from '@/lib/portfolio';

export default function ExperienceTimeline({
  experiences,
  primaryColor = '#3B82F6',
}: {
  experiences: ExperienceItem[];
  primaryColor?: string;
}) {
  if (!experiences || experiences.length === 0) return null;

  return (
    <Card className="border-border bg-card shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-sm font-mono font-medium text-muted-foreground">
          <Briefcase className="h-4 w-4" style={{ color: primaryColor }} />
          <span>git log --oneline experiencias</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ol>
          {experiences.map((exp, idx) => (
            <li key={`${exp.company}-${exp.title}-${idx}`} className="flex gap-4">
              <div className="flex flex-col items-center">
                <GitCommitHorizontal
                  className="h-4 w-4 shrink-0 mt-1"
                  style={{ color: primaryColor }}
                />
                {idx < experiences.length - 1 && (
                  <span className="w-px flex-1 bg-border mt-1" />
                )}
              </div>

              <div className="pb-8 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                  <div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {exp.title}
                    </h3>
                    {exp.company && (
                      <div className="mt-1.5">
                        <Badge variant="secondary" className="font-mono text-xs">{exp.company}</Badge>
                      </div>
                    )}
                  </div>
                  <div className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {exp.period}
                  </div>
                </div>

                {exp.summary && (
                  <p className="mt-3 whitespace-pre-line text-sm text-foreground/80">{exp.summary}</p>
                )}

                {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex gap-2 text-sm text-foreground/80">
                        <span className="diff-add font-mono shrink-0">+</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
