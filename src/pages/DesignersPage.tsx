import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDesignerStore } from '../store/useDesignerStore';
import type { Designer } from '../types';

const designerSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  workingHours: z
    .number({ invalid_type_error: 'Working hours are required' })
    .min(1, 'Working hours must be at least 1')
});

type DesignerFormValues = z.infer<typeof designerSchema>;

function DesignersPage() {
  const { designers, objects, loadAll, loading, error, addDesigner } = useDesignerStore();
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<DesignerFormValues>({
    resolver: zodResolver(designerSchema),
    defaultValues: {
      fullName: '',
      workingHours: 40
    }
  });

  const attachedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const obj of objects) {
      counts[obj.designerId] = (counts[obj.designerId] ?? 0) + 1;
    }
    return counts;
  }, [objects]);

  const onSubmit = async (data: DesignerFormValues) => {
    await addDesigner(data);
    reset();
    setShowForm(false);
  };

  return (
    <section aria-labelledby="designers-heading" className="page designers-page">
      <div className="page-header">
        <h2 id="designers-heading">Designers</h2>
        <button type="button" className="primary-button" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'Add new'}
        </button>
      </div>

      {loading && <p className="status-text">Loading designers…</p>}
      {error && (
        <p className="status-text status-error" role="alert">
          {error}
        </p>
      )}

      {showForm && (
        <form
          className="card form"
          onSubmit={handleSubmit(onSubmit)}
          aria-label="Add new designer"
        >
          <div className="form-field">
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              {...register('fullName')}
              type="text"
              autoComplete="name"
              aria-invalid={errors.fullName ? 'true' : 'false'}
            />
            {errors.fullName && (
              <span className="field-error" role="alert">
                {errors.fullName.message}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="workingHours">Working hours / week</label>
            <input
              id="workingHours"
              type="number"
              min={1}
              max={80}
              {...register('workingHours', { valueAsNumber: true })}
              aria-invalid={errors.workingHours ? 'true' : 'false'}
            />
            {errors.workingHours && (
              <span className="field-error" role="alert">
                {errors.workingHours.message}
              </span>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save designer'}
            </button>
          </div>
        </form>
      )}

      <div className="card">
        <table className="data-table">
          <caption className="sr-only">List of designers with workload</caption>
          <thead>
            <tr>
              <th scope="col">Full name</th>
              <th scope="col">Working hours</th>
              <th scope="col">Attached objects</th>
            </tr>
          </thead>
          <tbody>
            {designers.length === 0 && !loading ? (
              <tr>
                <td colSpan={3}>No designers yet. Add one to get started.</td>
              </tr>
            ) : (
              designers.map((designer: Designer) => (
                <tr key={designer.id}>
                  <td>{designer.fullName}</td>
                  <td>{designer.workingHours}</td>
                  <td>{attachedCounts[designer.id] ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default DesignersPage;

