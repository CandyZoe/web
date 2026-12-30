# Bright Workbench and Control Polish

## Intent

The current explorer has a strong 3D language, but its shell is too dark and several existing controls feel visually uneven. This pass keeps the dimensional material system while moving the shell toward a bright, airy workbench and giving shared controls a more consistent surface, edge, focus, hover, and data-panel treatment.

## Approaches

1. Rewrite every component stylesheet individually. This gives maximum local control but risks inconsistent variants, duplicated rules, and regressions across 59 registered components.
2. Replace the existing theme system with a new theme. This would produce a clean look but would break the current theme and variant contracts.
3. Add a final bright shell layer plus a final material-polish layer. This keeps the current DOM, registry, variant IDs, and interaction code intact while making the visual changes reversible and consistent. This is the chosen approach.

## Design

- The explorer shell becomes a bright frost / azure workbench: pale blue ambient gradients, white translucent panels, dark-blue text, cyan-violet accents, and retained technical grid lines.
- Existing component previews keep their selected theme identity, but shared controls gain stronger hover lift, tactile active states, clearer input wells, cleaner tabs, readable tables, and consistent focus rings.
- Obsidian and levitation material tokens are lifted from near-black to brighter graphite/azure surfaces while retaining their metallic and luminous character.
- The material studio receives the same control polish, but its existing studio backgrounds remain unchanged.
- All decorative effects remain pointer-transparent and `prefers-reduced-motion` disables movement.

## Non-goals

- No new component, variant, runtime dependency, or JavaScript behavior.
- No change to theme names, component registration, public APIs, or preview data.
