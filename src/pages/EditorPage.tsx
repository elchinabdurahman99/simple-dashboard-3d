import { useEffect, useState } from 'react';
import { useDesignerStore } from '../store/useDesignerStore';
import Editor3DCanvas from '../components/Editor3DCanvas';
import ObjectDetailsPanel from '../components/ObjectDetailsPanel';

function EditorPage() {
  const { designers, loadAll, loading, error } = useDesignerStore();
  const [activeDesignerId, setActiveDesignerId] = useState<string | undefined>(undefined);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!activeDesignerId && designers.length > 0) {
      setActiveDesignerId(designers[0].id);
    }
  }, [activeDesignerId, designers]);

  return (
    <section aria-labelledby="editor-heading" className="page editor-page">
      <div className="page-header">
        <h2 id="editor-heading">Editor (3D)</h2>
      </div>

      {loading && <p className="status-text">Loading data…</p>}
      {error && (
        <p className="status-text status-error" role="alert">
          {error}
        </p>
      )}

      <div className="editor-controls">
        <label htmlFor="active-designer">
          Active designer
          <select
            id="active-designer"
            value={activeDesignerId ?? ''}
            onChange={(e) => setActiveDesignerId(e.target.value || undefined)}
          >
            <option value="">Select designer</option>
            {designers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName}
              </option>
            ))}
          </select>
        </label>
        <p className="muted">
          Double-click on the grid to create a new object for the active designer. Drag objects on
          the plane, hover to highlight, click to select.
        </p>
      </div>

      <div className="editor-split">
        <Editor3DCanvas activeDesignerId={activeDesignerId} />
        <ObjectDetailsPanel />
      </div>
    </section>
  );
}

export default EditorPage;

