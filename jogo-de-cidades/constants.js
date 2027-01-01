// GENERATED from the Rust sources by scripts/constants.mjs — do not edit.
// SIDE and TYPES: core/src/entities/types.rs. FIELDS: web/src/renderer/mod.rs.
// DISTRICT_TINTS: web/src/renderer/land.rs. STREET_WHOLE_TOOLS: web/src/ui/menu.rs.
export const SIDE = 128;
/** Bytes per cell of grid: type, occupation, connected, standard, level, how much fits and district. */
export const FIELDS = 7;
/** Cell type names in grid-byte order (the `Cell` enum discriminants). */
export const TYPES = ["Free","Water","Street","Housing","Commerce","Industry","Building","Bridge","Construction"];
/** District tints, districts 1 to 8, the same the renderer paints on land. */
export const DISTRICT_TINTS = ["#e53935","#fb8c00","#fdd835","#43a047","#009688","#1e88e5","#8e24aa","#ec407a"];
/** Tools whose hold on a street applies to the whole street. */
export const STREET_WHOLE_TOOLS = ["WaterMain","Collector","TreeStreet","BikeLane","BusLane","MarketStreet"];
