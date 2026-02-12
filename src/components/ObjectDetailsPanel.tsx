import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDesignerStore } from '../store/useDesignerStore';
import type { ObjectSize } from '../types';

const editSchema = z.object({
  designerId: z.string().min(1, 'Designer is required'),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Color must be a hex value like #ff8844'),
  size: z.enum(['small', 'normal', 'large'])
});

type EditFormValues = z.infer<typeof editSchema>;

const sizeLabels: Record<ObjectSize, string> = {
  small: 'Small',
  normal: 'Normal',
  large: 'Large'
};

function ObjectDetailsPanel() {
  const { designers, objects, selectedObjectId, updateObjectById } = useDesignerStore();
  const selected = useMemo(
    () => objects.find((o) => o.id === selectedObjectId),
    [objects, selectedObjectId]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    values: selected
      ? {
          designerId: selected.designerId,
          color: selected.color,
          size: selected.size
        }
      : undefined
  });

  if (!selected) {
    return (
      <aside className="side-panel" aria-label="Selected object details">
        <h3>Selected object</h3>
        <p className="muted">No object selected. Click one in the scene.</p>
      </aside>
    );
  }

  const onSubmit = async (data: EditFormValues) => {
    await updateObjectById(selected.id, {
      designerId: data.designerId,
      color: data.color,
      size: data.size
    });
    reset(data);
  };

  const designerName =
    designers.find((d) => d.id === selected.designerId)?.fullName ?? 'Unassigned';

  return (
    <aside className="side-panel" aria-label="Selected object details">
      <h3>Selected object</h3>
      <p className="muted">
        <strong>Name:</strong> {selected.name}
      </p>
      <p className="muted">
        <strong>Designer:</strong> {designerName}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="form compact-form">
        <div className="form-field">
          <label htmlFor="edit-designer">Designer</label>
          <select
            id="edit-designer"
            {...register('designerId')}
            aria-invalid={errors.designerId ? 'true' : 'false'}
          >
            <option value="">Select designer</option>
            {designers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName}
              </option>
            ))}
          </select>
          {errors.designerId && (
            <span className="field-error" role="alert">
              {errors.designerId.message}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="edit-color">Color</label>
          <input
            id="edit-color"
            type="color"
            {...register('color')}
            aria-invalid={errors.color ? 'true' : 'false'}
          />
          {errors.color && (
            <span className="field-error" role="alert">
              {errors.color.message}
            </span>
          )}
        </div>

        <div className="form-field">
          <span>Size</span>
          <div className="radio-row">
            {(['small', 'normal', 'large'] as ObjectSize[]).map((size) => (
              <label key={size}>
                <input type="radio" value={size} {...register('size')} /> {sizeLabels[size]}
              </label>
            ))}
          </div>
          {errors.size && (
            <span className="field-error" role="alert">
              {errors.size.message}
            </span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </aside>
  );
}

export default ObjectDetailsPanel;

