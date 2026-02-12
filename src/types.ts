export type ObjectSize = 'small' | 'normal' | 'large';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Designer {
  id: string;
  fullName: string;
  /**
   * Working hours per week.
   */
  workingHours: number;
}

export interface DesignObject {
  id: string;
  name: string;
  designerId: string;
  color: string;
  position: Vec3;
  size: ObjectSize;
}

