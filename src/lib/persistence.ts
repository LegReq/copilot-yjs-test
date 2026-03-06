import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { WebsocketProvider } from 'y-websocket';

export type PersistenceProvider = IndexeddbPersistence | WebsocketProvider;

export interface PersistenceConfig {
  useWebsocket?: boolean;
  websocketUrl?: string;
  room?: string;
}

export function setupPersistence(doc: Y.Doc, config: PersistenceConfig = {}): PersistenceProvider {
  const { useWebsocket = false, websocketUrl = 'ws://localhost:1234', room = 'default' } = config;

  if (useWebsocket) {
    const provider = new WebsocketProvider(websocketUrl, room, doc);

    provider.on('sync', (isSynced: boolean) => {
      console.log(`WebSocket sync: ${isSynced}`);
    });

    provider.on('connection-close', () => {
      console.log('WebSocket connection closed');
    });

    provider.on('connection-error', () => {
      console.log('WebSocket connection error');
    });

    return provider;
  } else {
    const provider = new IndexeddbPersistence('workspace-db', doc);

    provider.on('synced', () => {
      console.log('Synced from IndexedDB');
    });

    return provider;
  }
}

export function destroyPersistence(provider: PersistenceProvider): void {
  if (provider instanceof WebsocketProvider) {
    provider.disconnect();
  } else if (provider instanceof IndexeddbPersistence) {
    provider.destroy();
  }
}
