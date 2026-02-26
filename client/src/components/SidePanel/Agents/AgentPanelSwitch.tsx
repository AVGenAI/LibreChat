import { useEffect, useCallback } from 'react';
import { AgentPanelProvider, useAgentPanelContext } from '~/Providers/AgentPanelContext';
import { AgentTemplatesPanel } from './AgentTemplates';
import type { AgentTemplate } from './AgentTemplates/agentTemplateData';
import { Panel, isEphemeralAgent } from '~/common';
import VersionPanel from './Version/VersionPanel';
import { useChatContext } from '~/Providers';
import ActionsPanel from './ActionsPanel';
import AgentPanel from './AgentPanel';

export default function AgentPanelSwitch() {
  return (
    <AgentPanelProvider>
      <AgentPanelSwitchWithContext />
    </AgentPanelProvider>
  );
}

function AgentPanelSwitchWithContext() {
  const { conversation } = useChatContext();
  const { activePanel, setActivePanel, setCurrentAgentId, setPendingTemplate } =
    useAgentPanelContext();

  useEffect(() => {
    const agent_id = conversation?.agent_id ?? '';
    if (!isEphemeralAgent(agent_id)) {
      setCurrentAgentId(agent_id);
    }
  }, [setCurrentAgentId, conversation?.agent_id]);

  const handleUseTemplate = useCallback(
    (template: AgentTemplate) => {
      setPendingTemplate({
        name: template.name,
        description: template.description,
        instructions: template.instructions,
      });
      setCurrentAgentId(undefined);
      setActivePanel(Panel.builder);
    },
    [setPendingTemplate, setCurrentAgentId, setActivePanel],
  );

  if (activePanel === Panel.templates) {
    return <AgentTemplatesPanel onUseTemplate={handleUseTemplate} />;
  }
  if (activePanel === Panel.actions) {
    return <ActionsPanel />;
  }
  if (activePanel === Panel.version) {
    return <VersionPanel />;
  }
  return <AgentPanel />;
}
