import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { RotateCcw, Trash2 } from 'lucide-react';
import { getDeletedStaticCases, restoreCase } from '../../lib/caseStore.js';

export default function AdminHome() {
  const { reload } = useOutletContext();
  const [deletedCases, setDeletedCases] = useState(null);
  const [restoring, setRestoring] = useState(null);

  const refresh = () => getDeletedStaticCases().then(setDeletedCases);
  useEffect(() => { refresh(); }, []);

  const restore = async (id) => {
    setRestoring(id);
    await restoreCase(id);
    await reload();
    await refresh();
    setRestoring(null);
  };

  return (
    <div className="stack gap-16">
      <div className="card card-pad" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <p className="muted">Pick a case from the sidebar to edit it, or add a new one.</p>
      </div>

      {deletedCases?.length > 0 && (
        <div className="card card-pad">
          <b className="row gap-8"><Trash2 size={16} /> Deleted cases</b>
          <p className="muted small mt-8">These were removed from the dashboard and are hidden from the site. Restore one to bring it back.</p>
          <div className="stack gap-8 mt-12">
            {deletedCases.map((c) => (
              <div key={c.id} className="row" style={{ justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2, #f8fafc)' }}>
                <span>{c.title}</span>
                <button type="button" className="btn btn-ghost btn-sm" disabled={restoring === c.id} onClick={() => restore(c.id)}>
                  <RotateCcw size={14} /> {restoring === c.id ? 'Restoring…' : 'Restore'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
