import { useState, useRef, useMemo, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { PermissionTypes, Permissions } from 'librechat-data-provider';
import { Button, Spinner, FilterInput, OGDialogTrigger, TooltipAnchor } from '@librechat/client';
import type { MCPCatalogTemplate } from './MCPCatalog/mcpCatalogData';
import { useLocalize, useMCPServerManager, useHasAccess } from '~/hooks';
import { MCPCatalogPanel } from './MCPCatalog';
import MCPConfigDialog from '~/components/MCP/MCPConfigDialog';
import MCPAdminSettings from './MCPAdminSettings';
import MCPServerDialog from './MCPServerDialog';
import MCPServerList from './MCPServerList';
import { cn } from '~/utils';

type PanelTab = 'servers' | 'catalog';

export default function MCPBuilderPanel() {
  const localize = useLocalize();
  const { availableMCPServers, isLoading, getServerStatusIconProps, getConfigDialogProps } =
    useMCPServerManager();

  const hasCreateAccess = useHasAccess({
    permissionType: PermissionTypes.MCP_SERVERS,
    permission: Permissions.CREATE,
  });
  const [activeTab, setActiveTab] = useState<PanelTab>('servers');
  const [showDialog, setShowDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogInstallTemplate, setCatalogInstallTemplate] = useState<MCPCatalogTemplate | null>(
    null,
  );
  const addButtonRef = useRef<HTMLButtonElement | null>(null);
  const configDialogProps = getConfigDialogProps();

  const filteredServers = useMemo(() => {
    if (!searchQuery.trim()) {
      return availableMCPServers;
    }
    const query = searchQuery.toLowerCase();
    return availableMCPServers.filter((server) => {
      const displayName = server.config?.title || server.serverName;
      return (
        displayName.toLowerCase().includes(query) ||
        server.serverName.toLowerCase().includes(query)
      );
    });
  }, [availableMCPServers, searchQuery]);

  const handleCatalogInstall = useCallback((template: MCPCatalogTemplate) => {
    setCatalogInstallTemplate(template);
    setShowDialog(true);
  }, []);

  const handleDialogChange = useCallback((open: boolean) => {
    setShowDialog(open);
    if (!open) {
      setCatalogInstallTemplate(null);
    }
  }, []);

  return (
    <div className="flex h-full w-full flex-col overflow-visible">
      <div role="region" aria-label={localize('com_ui_mcp_servers')} className="mt-2 space-y-2">
        <div
          className="flex rounded-lg border border-border-light bg-surface-secondary p-0.5"
          role="tablist"
          aria-label={localize('com_mcp_panel_tabs')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'servers'}
            className={cn(
              'flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              activeTab === 'servers'
                ? 'bg-surface-primary text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary',
            )}
            onClick={() => setActiveTab('servers')}
          >
            {localize('com_mcp_my_servers')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            className={cn(
              'flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              activeTab === 'catalog'
                ? 'bg-surface-primary text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary',
            )}
            onClick={() => setActiveTab('catalog')}
          >
            {localize('com_mcp_catalog')}
          </button>
        </div>

        {activeTab === 'servers' && (
          <>
            <div className="flex items-center gap-2">
              <FilterInput
                inputId="mcp-filter"
                label={localize('com_ui_filter_mcp_servers')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                containerClassName="flex-1"
              />
              {hasCreateAccess && (
                <MCPServerDialog
                  open={showDialog && !catalogInstallTemplate}
                  onOpenChange={handleDialogChange}
                  triggerRef={addButtonRef}
                >
                  <OGDialogTrigger asChild>
                    <TooltipAnchor
                      description={localize('com_ui_add_mcp')}
                      side="bottom"
                      render={
                        <Button
                          ref={addButtonRef}
                          variant="outline"
                          size="icon"
                          className="shrink-0 bg-transparent"
                          onClick={() => setShowDialog(true)}
                          aria-label={localize('com_ui_add_mcp')}
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </Button>
                      }
                    />
                  </OGDialogTrigger>
                </MCPServerDialog>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <Spinner className="size-6" aria-label={localize('com_ui_loading')} />
              </div>
            ) : (
              <MCPServerList
                servers={filteredServers}
                getServerStatusIconProps={getServerStatusIconProps}
                isFiltered={searchQuery.trim().length > 0}
              />
            )}
          </>
        )}

        {activeTab === 'catalog' && <MCPCatalogPanel onInstall={handleCatalogInstall} />}

        {catalogInstallTemplate && (
          <MCPServerDialog
            open={showDialog && !!catalogInstallTemplate}
            onOpenChange={handleDialogChange}
            triggerRef={addButtonRef}
            catalogTemplate={catalogInstallTemplate}
          />
        )}

        {configDialogProps && <MCPConfigDialog {...configDialogProps} />}
        <MCPAdminSettings />
      </div>
    </div>
  );
}
