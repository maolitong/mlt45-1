import type { ConstraintViolation } from '../mission/types';

export interface ConstraintContext {
  maxAltitude: number;
  minAltitude: number;
  minWaypointDistance: number;
}

export const DEFAULT_CONTEXT: ConstraintContext = {
  maxAltitude: 120,
  minAltitude: 5,
  minWaypointDistance: 2,
};

export interface ConstraintChecker {
  name: string;
  check: (ctx: ConstraintContext) => ConstraintViolation[];
}
