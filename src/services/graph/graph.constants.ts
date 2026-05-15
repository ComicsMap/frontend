export const SCALE_X = 8;
export const SCALE_Y = 12;

export const VIEWPORT_DEBOUNCE_MS = 80;

export const WINDOW_MAX_NODES = 500;

export const TILE_SIZE_X = 100;
export const TILE_SIZE_Y = 100;

export const TILE_PREFETCH_RINGS = 3;
export const TILE_REFETCH_RING = 1;

// Velocity threshold (world units / ms) below which we treat motion as
// stationary and skip directional prefetch.
export const TILE_VELOCITY_MIN = 0.05;
// Velocity at which directional prefetch is fully extended.
export const TILE_VELOCITY_MAX = 0.5;
// Extra tiles added in the dominant direction at TILE_VELOCITY_MAX.
export const TILE_VELOCITY_MAX_EXTRA_RINGS = 2;
