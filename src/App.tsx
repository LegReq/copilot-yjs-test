import React, { useEffect, useRef, useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useWorkspace } from './hooks/useWorkspace';
import { WebsocketProvider } from 'y-websocket';

function App() {
  const [useWebsocket, setUseWebsocket] = useState(false);
  const workspaceOptions = React.useMemo(() => ({
    useWebsocket,
    websocketUrl: 'ws://localhost:1234',
    room: 'default',
  }), [useWebsocket]);
  const { workspace, doc, provider } = useWorkspace(workspaceOptions);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  useEffect(() => {
    if (provider) {
      if (provider instanceof WebsocketProvider) {
        // WebSocket provider
        const onSync = (isSynced: boolean) => {
          setConnectionStatus(isSynced ? 'connected' : 'connecting');
        };
        const onClose = () => setConnectionStatus('disconnected');
        const onError = () => setConnectionStatus('disconnected');

        provider.on('sync', onSync);
        provider.on('connection-close', onClose);
        provider.on('connection-error', onError);

        // Check initial state
        if (provider.synced) setConnectionStatus('connected');

        return () => {
          provider.off('sync', onSync);
          provider.off('connection-close', onClose);
          provider.off('connection-error', onError);
        };
      } else {
        // IndexedDB provider
        const onSynced = () => {
          setConnectionStatus('connected');
        };
        provider.on('synced', onSynced);
        if (provider.synced) setConnectionStatus('connected');
        return () => {
          provider.off('synced', onSynced);
        };
      }
    }
  }, [provider]);

  useEffect(() => {
    if (workspace) {
      setName(workspace.name);
      setDescription(workspace.description.toString());
      const text = workspace.description;
      const observer = () => setDescription(text.toString());
      text.observe(observer);
      return () => {
        text.unobserve(observer);
      };
    }
  }, [workspace]);

  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    if (workspace) {
      const ymap = doc.getMap('workspace');
      ymap.set('name', newName);
    }
  };

  const onDescriptionChange = (value: string) => {
    setDescription(value);
    if (workspace) {
      const text = workspace.description;
      doc.transact(() => {
        text.delete(0, text.length);
        text.insert(0, value);
      });
    }
  };

  const quillRef = useRef<ReactQuill>(null);

  if (!workspace) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Workspace</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setUseWebsocket(!useWebsocket)}
            className={`px-3 py-1 rounded text-sm font-medium ${
              useWebsocket
                ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
            }`}
          >
            {useWebsocket ? 'WebSocket' : 'Local'}
          </button>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              connectionStatus === 'connected'
                ? 'bg-green-100 text-green-800'
                : connectionStatus === 'connecting'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
            }`}
          >
            {connectionStatus === 'connected'
              ? '✓ Synced'
              : connectionStatus === 'connecting'
                ? 'Syncing...'
                : 'Disconnected'}
          </span>
        </div>
      </div>
      <div className="mb-4">
        <label className="block font-medium mb-1">Name</label>
        <input
          className="border p-2 w-full"
          value={name}
          onChange={onNameChange}
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Description</label>
        <ReactQuill
          ref={quillRef} 
          theme="snow"
          value={description}
          onChange={onDescriptionChange}
        />
      </div>
    </div>
  );
}

export default App;
