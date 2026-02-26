import { useState, useMemo } from 'react';
import { FilterInput } from '@librechat/client';
import type { MCPCatalogCategory, MCPCatalogTemplate } from './mcpCatalogData';
import { MCP_CATALOG, CATEGORY_LABELS } from './mcpCatalogData';
import MCPCatalogCard from './MCPCatalogCard';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

interface MCPCatalogPanelProps {
  onInstall: (template: MCPCatalogTemplate) => void;
}

export default function MCPCatalogPanel({ onInstall }: MCPCatalogPanelProps) {
  const localize = useLocalize();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MCPCatalogCategory | 'all'>('all');

  const categories = useMemo(() => {
    const categorySet = new Set<MCPCatalogCategory>();
    for (const item of MCP_CATALOG) {
      categorySet.add(item.category);
    }
    return Array.from(categorySet);
  }, []);

  const filteredTemplates = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return MCP_CATALOG.filter((template) => {
      if (activeCategory !== 'all' && template.category !== activeCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.tags.some((tag) => tag.includes(query))
      );
    });
  }, [searchQuery, activeCategory]);

  const featuredTemplates = useMemo(
    () => filteredTemplates.filter((t) => t.featured),
    [filteredTemplates],
  );
  const otherTemplates = useMemo(
    () => filteredTemplates.filter((t) => !t.featured),
    [filteredTemplates],
  );

  return (
    <div className="flex flex-col gap-3">
      <FilterInput
        inputId="mcp-catalog-filter"
        label={localize('com_mcp_search_catalog')}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="scrollbar-thin flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
            activeCategory === 'all'
              ? 'bg-surface-submit text-white'
              : 'bg-surface-tertiary text-text-secondary hover:text-text-primary',
          )}
          onClick={() => setActiveCategory('all')}
        >
          {localize('com_mcp_all')}
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
              activeCategory === category
                ? 'bg-surface-submit text-white'
                : 'bg-surface-tertiary text-text-secondary hover:text-text-primary',
            )}
            onClick={() => setActiveCategory(category)}
          >
            {localize(CATEGORY_LABELS[category])}
          </button>
        ))}
      </div>

      {filteredTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border-light p-6 text-center">
          <p className="text-sm text-text-secondary">{localize('com_mcp_no_results')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {featuredTemplates.length > 0 && activeCategory === 'all' && !searchQuery.trim() && (
            <>
              <p className="text-xs font-medium uppercase tracking-wider text-text-tertiary">
                {localize('com_mcp_featured')}
              </p>
              {featuredTemplates.map((template) => (
                <MCPCatalogCard key={template.id} template={template} onInstall={onInstall} />
              ))}
              {otherTemplates.length > 0 && (
                <p className="pt-2 text-xs font-medium uppercase tracking-wider text-text-tertiary">
                  {localize('com_mcp_all_servers')}
                </p>
              )}
            </>
          )}
          {(activeCategory !== 'all' || searchQuery.trim()
            ? filteredTemplates
            : otherTemplates
          ).map((template) => (
            <MCPCatalogCard key={template.id} template={template} onInstall={onInstall} />
          ))}
        </div>
      )}
    </div>
  );
}
