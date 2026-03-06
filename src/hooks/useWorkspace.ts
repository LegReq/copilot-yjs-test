import { useEffect, useState } from 'react';
import * as Y from 'yjs';
import { getWorkspace } from '../models/workspace';
import { setupPersistence, destroyPersistence, type PersistenceProvider, type PersistenceConfig } from '../lib/persistence';
import type { WorkspaceData } from '../models/workspace';

export interface UseWorkspaceOptions extends PersistenceConfig {
  // allows passing persistence config
}

export function useWorkspace(options: UseWorkspaceOptions = {}) {
  const [doc] = useState(() => new Y.Doc());
  const [provider, setProvider] = useState<PersistenceProvider | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);

  useEffect(() => {
    // Set up persistence (IndexedDB by default, or WebSocket if configured)
    const p = setupPersistence(doc, options);
    setProvider(p);

    return () => {
      destroyPersistence(p);
    };
  }, [doc, options]);

  useEffect(() => {
    const w = getWorkspace(doc);
    setWorkspace(w);

    // subscribe to updates
    const ymap = doc.getMap('workspace');
    const updateHandler = () => {
      setWorkspace(getWorkspace(doc));
    };
    ymap.observe(updateHandler);
    return () => {
      ymap.unobserve(updateHandler);
    };
  }, [doc]);

  return { doc, workspace, provider };
}
