// ====================================================================
// src/app.ts
// Browser entry point: boots application initialization via app/init.ts
// and re-exports selected helpers.
// The original DOMContentLoaded listener has been fully migrated to app/init.ts.
// ====================================================================

import './app/init.js';

// Convenience re-export of buildCdfPoints from app/charts.ts
export { buildCdfPoints } from './app/charts.js';
