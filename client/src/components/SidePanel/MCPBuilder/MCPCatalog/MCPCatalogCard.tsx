import { useState } from 'react';
import {
  Cloud,
  Code,
  Database,
  MessageCircle,
  Layout,
  Search,
  Shield,
  Activity,
  Sparkles,
  Wrench,
  ExternalLink,
  Copy,
  CopyCheck,
  Download,
} from 'lucide-react';
import { Button, useToastContext } from '@librechat/client';
import type { MCPCatalogTemplate, MCPCatalogCategory } from './mcpCatalogData';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

const CATEGORY_ICON_MAP: Record<MCPCatalogCategory, React.ElementType> = {
  cloud: Cloud,
  development: Code,
  data: Database,
  communication: MessageCircle,
  productivity: Layout,
  search: Search,
  security: Shield,
  observability: Activity,
  ai: Sparkles,
  utilities: Wrench,
};

interface MCPCatalogCardProps {
  template: MCPCatalogTemplate;
  onInstall: (template: MCPCatalogTemplate) => void;
}

function generateYamlSnippet(template: MCPCatalogTemplate): string {
  const lines = [`  ${template.id}:`, '    type: stdio'];

  if (template.command) {
    lines.push(`    command: ${template.command}`);
  }

  if (template.args && template.args.length > 0) {
    lines.push('    args:');
    for (const arg of template.args) {
      lines.push(`      - "${arg}"`);
    }
  }

  if (template.envVars && template.envVars.length > 0) {
    lines.push('    env:');
    for (const envVar of template.envVars) {
      lines.push(`      ${envVar}: "\${${envVar}}"`);
    }
  }

  return lines.join('\n');
}

export default function MCPCatalogCard({ template, onInstall }: MCPCatalogCardProps) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [copied, setCopied] = useState(false);
  const IconComponent = CATEGORY_ICON_MAP[template.category];
  const isStdio = template.transportType === 'stdio';

  const handleCopyConfig = () => {
    if (copied) {
      return;
    }
    const yaml = generateYamlSnippet(template);
    navigator.clipboard.writeText(yaml).then(() => {
      setCopied(true);
      showToast({ message: localize('com_ui_copied_to_clipboard') });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className={cn(
        'group flex flex-col gap-2 rounded-lg p-3',
        'border border-border-light bg-transparent',
        'transition-colors hover:border-border-medium',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-tertiary">
          <IconComponent className="size-5 text-text-secondary" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-text-primary">{template.name}</span>
            {template.featured && (
              <span className="shrink-0 rounded-full bg-surface-submit/15 px-1.5 py-0.5 text-[10px] font-medium text-surface-submit">
                {localize('com_mcp_featured')}
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-text-secondary">{template.description}</p>
        </div>
      </div>

      {template.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {template.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded bg-surface-tertiary px-1.5 py-0.5 text-[10px] text-text-tertiary"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1">
          <span
            className={cn(
              'rounded px-1.5 py-0.5 text-[10px] font-medium',
              isStdio
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'bg-green-500/10 text-green-600 dark:text-green-400',
            )}
          >
            {template.transportType.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <a
            href={template.documentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-text-secondary transition-colors hover:text-text-primary"
            aria-label={`${template.name} ${localize('com_mcp_docs')}`}
          >
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>

          {isStdio ? (
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={handleCopyConfig}
              aria-label={localize('com_mcp_copy_yaml')}
            >
              {copied ? (
                <CopyCheck className="size-3" aria-hidden="true" />
              ) : (
                <Copy className="size-3" aria-hidden="true" />
              )}
              {localize('com_mcp_copy_yaml')}
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => onInstall(template)}
              aria-label={localize('com_mcp_install')}
            >
              <Download className="size-3" aria-hidden="true" />
              {localize('com_mcp_install')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
