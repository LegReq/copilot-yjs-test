import * as Y from 'yjs';
import { v4 as uuidv4 } from 'uuid';

export interface WorkspaceData {
  id: string;
  name: string;
  description: Y.Text; // rich text handled by Yjs
}

// Factory to create a new workspace map inside a Y.Doc
export function createWorkspace(
  doc: Y.Doc,
  initialName = '',
  initialDescription = '',
): WorkspaceData {
  const ymap = doc.getMap<string | Y.Text>('workspace');
  const id = uuidv4();
  ymap.set('id', id);
  ymap.set('name', initialName);
  const text = new Y.Text(initialDescription);
  ymap.set('description', text);
  return {
    id,
    name: initialName,
    description: text,
  };
}

// Get workspace from doc; if not exist creates one
export function getWorkspace(doc: Y.Doc): WorkspaceData {
  const ymap = doc.getMap<string | Y.Text>('workspace');
  let id = ymap.get('id') as string | undefined;
  if (!id) {
    // create default
    return createWorkspace(doc);
  }
  let name = (ymap.get('name') as string) || '';
  let description = ymap.get('description') as Y.Text;
  if (!(description instanceof Y.Text)) {
    // if somehow not set, initialize
    description = new Y.Text();
    ymap.set('description', description);
  }
  return { id, name, description };
}
