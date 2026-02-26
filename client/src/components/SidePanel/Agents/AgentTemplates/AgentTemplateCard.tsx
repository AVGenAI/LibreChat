import {
  Headset,
  Terminal,
  Database,
  Shield,
  Briefcase,
  Sparkles,
  Rocket,
} from 'lucide-react';
import { Button } from '@librechat/client';
import type { AgentTemplate, AgentTemplateCategory } from './agentTemplateData';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

const CATEGORY_ICON_MAP: Record<AgentTemplateCategory, React.ElementType> = {
  itsm: Headset,
  devops: Terminal,
  data: Database,
  security: Shield,
  productivity: Briefcase,
  general: Sparkles,
};

interface AgentTemplateCardProps {
  template: AgentTemplate;
  onUseTemplate: (template: AgentTemplate) => void;
}

export default function AgentTemplateCard({ template, onUseTemplate }: AgentTemplateCardProps) {
  const localize = useLocalize();
  const IconComponent = CATEGORY_ICON_MAP[template.category];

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

      {template.suggestedMcpServers.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {template.suggestedMcpServers.map((server) => (
            <span
              key={server}
              className="rounded bg-surface-tertiary px-1.5 py-0.5 text-[10px] text-text-tertiary"
            >
              {server}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end pt-1">
        <Button
          variant="default"
          size="sm"
          className="h-7 gap-1 px-3 text-xs"
          onClick={() => onUseTemplate(template)}
          aria-label={`${localize('com_agent_tpl_use')} ${template.name}`}
        >
          <Rocket className="size-3" aria-hidden="true" />
          {localize('com_agent_tpl_use')}
        </Button>
      </div>
    </div>
  );
}
