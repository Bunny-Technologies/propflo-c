'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { PageSkeleton } from '@/components/shared/loading-skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PathInfo {
  summary?: string;
  tags?: string[];
  parameters?: { name: string; in: string; required?: boolean; schema?: { type?: string; enum?: string[] } }[];
  requestBody?: { content?: { 'application/json'?: { schema?: { type?: string; required?: string[]; properties?: Record<string, { type?: string; format?: string; pattern?: string }> } } } };
  responses?: Record<string, { description?: string }>;
}

interface OpenAPISpec {
  info: { title: string; version: string; description: string };
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, PathInfo>>;
}

const METHOD_COLORS: Record<string, string> = {
  get: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  post: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
  put: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  patch: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
  delete: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
};

export default function APIDocsPage() {
  const [spec, setSpec] = useState<OpenAPISpec | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch('/api/docs')
      .then((r) => r.json())
      .then(setSpec)
      .finally(() => setLoading(false));
  }, []);

  const toggle = (key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  if (loading) return <PageSkeleton />;
  if (!spec) return <div className="p-6">Failed to load API spec</div>;

  const groupedByTag: Record<string, { path: string; method: string; info: PathInfo }[]> = {};
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, info] of Object.entries(methods)) {
      const tag = info.tags?.[0] || 'Other';
      if (!groupedByTag[tag]) groupedByTag[tag] = [];
      groupedByTag[tag].push({ path, method, info });
    }
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="API Documentation"
        description={`${spec.info.title} v${spec.info.version} — ${spec.info.description}`}
        action={
          <a href="/api/docs" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
            Raw OpenAPI <ExternalLink className="h-3.5 w-3.5" />
          </a>
        }
      />

      <div className="space-y-4">
        {spec.tags.map((tag) => {
          const endpoints = groupedByTag[tag.name] || [];
          if (endpoints.length === 0) return null;
          const isTagOpen = expanded.has(`tag:${tag.name}`);

          return (
            <div key={tag.name} className="rounded-xl border bg-card overflow-hidden">
              <button
                onClick={() => toggle(`tag:${tag.name}`)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-accent/50 transition-colors"
              >
                <div>
                  <span className="font-semibold text-sm">{tag.name}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{tag.description}</span>
                  <StatusBadge status={`${endpoints.length} endpoints`} />
                </div>
                {isTagOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              </button>

              {isTagOpen && (
                <div className="border-t divide-y">
                  {endpoints.map(({ path, method, info }) => {
                    const key = `${method}:${path}`;
                    const isOpen = expanded.has(key);

                    return (
                      <div key={key}>
                        <button
                          onClick={() => toggle(key)}
                          className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-accent/30 transition-colors"
                        >
                          <span className={cn('rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', METHOD_COLORS[method] || 'bg-gray-100')}>
                            {method}
                          </span>
                          <code className="text-sm font-mono text-muted-foreground">/api{path}</code>
                          <span className="text-sm text-foreground ml-auto">{info.summary}</span>
                        </button>

                        {isOpen && (
                          <div className="px-5 pb-4 pt-1 space-y-3 bg-accent/10">
                            {info.parameters && info.parameters.length > 0 && (
                              <div>
                                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1.5">Parameters</h4>
                                <div className="rounded border text-xs">
                                  {info.parameters.map((p) => (
                                    <div key={p.name} className="flex items-center gap-2 px-3 py-1.5 border-b last:border-0">
                                      <code className="font-mono font-semibold">{p.name}</code>
                                      <span className="text-muted-foreground">{p.in}</span>
                                      {p.required && <span className="text-red-500 text-[10px]">required</span>}
                                      {p.schema?.type && <span className="text-blue-500">{p.schema.type}</span>}
                                      {p.schema?.enum && (
                                        <span className="text-muted-foreground truncate max-w-[200px]">{p.schema.enum.join(' | ')}</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {info.responses && (
                              <div>
                                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1.5">Responses</h4>
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(info.responses).map(([code, resp]) => (
                                    <div key={code} className="flex items-center gap-1.5 text-xs">
                                      <span className={cn('rounded px-1.5 py-0.5 font-mono font-bold',
                                        code.startsWith('2') ? 'bg-emerald-100 text-emerald-700' :
                                        code.startsWith('4') ? 'bg-amber-100 text-amber-700' :
                                        'bg-red-100 text-red-700'
                                      )}>{code}</span>
                                      <span className="text-muted-foreground">{resp.description}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
