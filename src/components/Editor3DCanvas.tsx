import { Canvas, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { useEffect, useMemo, useCallback, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDesignerStore } from '../store/useDesignerStore';
import type { DesignObject, ObjectSize, Vec3 } from '../types';
import { Plane, Vector3 } from 'three';

const objectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Color must be a hex value like #ff8844'),
  size: z.enum(['small', 'normal', 'large'])
});

type ObjectFormValues = z.infer<typeof objectSchema>;

const sizeToScale: Record<ObjectSize, number> = {
  small: 0.4,
  normal: 0.7,
  large: 1
};

const GROUND_PLANE = new Plane(new Vector3(0, 1, 0), 0);
const _tmpIntersection = new Vector3();

interface Editor3DCanvasProps {
  activeDesignerId?: string;
}

function Editor3DCanvas({ activeDesignerId }: Editor3DCanvasProps) {
  const { objects, addObject, updateObjectById, selectedObjectId, setSelectedObject } =
    useDesignerStore();
  const [hoveredId, setHoveredId] = useState<string | undefined>(undefined);
  const [pendingPosition, setPendingPosition] = useState<Vec3 | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [isDraggingAny, setIsDraggingAny] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ObjectFormValues>({
    resolver: zodResolver(objectSchema),
    defaultValues: {
      name: '',
      color: '#ff8844',
      size: 'normal'
    }
  });

  const handleBackgroundDoubleClick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      if (!activeDesignerId) {
        setFormError('Select a designer before creating an object.');
        return;
      }
      const point = event.point;
      setPendingPosition({ x: point.x, y: 0, z: point.z });
      setShowCreateForm(true);
      setFormError(undefined);
    },
    [activeDesignerId]
  );

  useEffect(() => {
    if (!showCreateForm) return;
    // Focus name field as soon as the form opens.
    nameInputRef.current?.focus();
  }, [showCreateForm]);

  const onCreateObject = async (data: ObjectFormValues) => {
    if (!pendingPosition || !activeDesignerId) {
      setShowCreateForm(false);
      return;
    }
    const created = await addObject({
      name: data.name,
      color: data.color,
      size: data.size,
      designerId: activeDesignerId,
      position: pendingPosition
    });
    if (created) {
      setSelectedObject(created.id);
    }
    reset();
    setPendingPosition(null);
    setShowCreateForm(false);
  };

  const objectsSorted = useMemo(() => objects, [objects]);

  return (
    <div className="editor-layout">
      <div className="canvas-wrapper" aria-label="3D editor viewport">
        <Canvas camera={{ position: [4, 4, 6], fov: 50 }} gl={{ alpha: false }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 8, 4]} intensity={0.7} />
          <gridHelper args={[20, 20, '#1e293b', '#1e293b']} />
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            onDoubleClick={handleBackgroundDoubleClick}
            receiveShadow
          >
            <planeGeometry args={[20, 20]} />
            <meshStandardMaterial color="#020617" transparent opacity={0} />
          </mesh>

          {objectsSorted.map((obj) => (
            <ObjectMesh
              key={obj.id}
              object={obj}
              hovered={hoveredId === obj.id}
              selected={selectedObjectId === obj.id}
              onHoverChange={(hover) => setHoveredId(hover ? obj.id : undefined)}
              onSelect={() => setSelectedObject(obj.id)}
              onDragEnd={(pos) => updateObjectById(obj.id, { position: pos })}
              onDraggingChange={setIsDraggingAny}
            />
          ))}

          <OrbitControls makeDefault enabled={!isDraggingAny} />
        </Canvas>

        {showCreateForm && (
          <div className="floating-form">
            <form onSubmit={handleSubmit(onCreateObject)} aria-label="Create object">
              <div className="form-field">
                <label htmlFor="obj-name">Name</label>
                <input
                  id="obj-name"
                  type="text"
                  {...register('name', {
                    setValueAs: (v) => v,
                    // Use RHF's ref but also keep our local ref for focusing.
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    // @ts-expect-error: RHF register returns a ref callback type compatible with input refs.
                    ref: (el: any) => {
                      nameInputRef.current = el as HTMLInputElement | null;
                    }
                  })}
                  aria-invalid={errors.name ? 'true' : 'false'}
                />
                {errors.name && (
                  <span className="field-error" role="alert">
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="obj-color">Color</label>
                <input
                  id="obj-color"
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
                  <label>
                    <input type="radio" value="small" {...register('size')} /> Small
                  </label>
                  <label>
                    <input type="radio" value="normal" {...register('size')} /> Normal
                  </label>
                  <label>
                    <input type="radio" value="large" {...register('size')} /> Large
                  </label>
                </div>
                {errors.size && (
                  <span className="field-error" role="alert">
                    {errors.size.message}
                  </span>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="primary-button" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating…' : 'Create object'}
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setPendingPosition(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {formError && (
        <p className="status-text status-error" role="alert">
          {formError}
        </p>
      )}
    </div>
  );
}

interface ObjectMeshProps {
  object: DesignObject;
  hovered: boolean;
  selected: boolean;
  onHoverChange: (hover: boolean) => void;
  onSelect: () => void;
  onDragEnd: (position: Vec3) => void;
  onDraggingChange: (dragging: boolean) => void;
}

function ObjectMesh({
  object,
  hovered,
  selected,
  onHoverChange,
  onSelect,
  onDragEnd,
  onDraggingChange
}: ObjectMeshProps) {
  const [position, setPosition] = useState<[number, number, number]>([
    object.position.x,
    0,
    object.position.z
  ]);
  const [dragging, setDragging] = useState(false);

  const scale = sizeToScale[object.size];
  const yOnGround = 0.5 * scale;

  useEffect(() => {
    if (dragging) return;
    setPosition([object.position.x, 0, object.position.z]);
  }, [dragging, object.position.x, object.position.z]);

  const baseColor = object.color;
  const color = selected ? '#f97316' : hovered ? '#e5e5e5' : baseColor;

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(true);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(false);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as unknown as { setPointerCapture?: (id: number) => void }).setPointerCapture?.(
      e.pointerId
    );
    setDragging(true);
    onDraggingChange(true);
    onSelect();
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setDragging(false);
    onDraggingChange(false);
    const [x, , z] = position;
    onDragEnd({ x, y: 0, z });
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging) return;
    e.stopPropagation();
    // Drag on the ground plane (y=0), not on the object's surface.
    const hit = e.ray.intersectPlane(GROUND_PLANE, _tmpIntersection);
    if (!hit) return;
    setPosition([hit.x, 0, hit.z]);
  };

  return (
    <group>
      <mesh
        position={[position[0], yOnGround, position[2]]}
        scale={scale}
        castShadow
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Html
        position={[position[0], yOnGround + 0.8 * scale, position[2]]}
        center
        distanceFactor={6}
      >
        <span className="object-label">{object.name}</span>
      </Html>
    </group>
  );
}

export default Editor3DCanvas;

