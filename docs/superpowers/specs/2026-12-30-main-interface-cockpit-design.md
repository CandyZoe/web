# Main Interface Cockpit Visual Upgrade

## Goal

Make the CandyUI explorer feel like a premium WebGL control cabin instead of a flat documentation page, while preserving all current component discovery, preview, inspector, and responsive behavior.

## Direction

Use a dark graphite / blue-black base with cyan, violet, and warm-gold accents. The page should read as a layered instrument surface:

- ambient radial light and a restrained technical grid in the shell;
- translucent glass-metal header, sidebar, search, cards, and inspector panels;
- a brighter hero command deck with stronger typography and data readouts;
- lift, edge-light, and depth on interactive cards without becoming distracting;
- clear keyboard focus and a reduced-motion mode for accessibility.

## Constraints

- Keep the existing DOM, JavaScript behavior, component registration, and preview theme variables intact.
- Put the upgrade in a final, dedicated stylesheet so it can be reviewed or removed independently.
- Do not add a dependency or image asset.
- Keep the existing responsive breakpoints and mobile drawer behavior.
- Do not reduce contrast for body text or focus states.

## Acceptance criteria

- `index.html` loads the cockpit stylesheet after the existing explorer styles.
- Header, sidebar, hero, search, component cards, theme cards, preview cards, inspector, pagination, and footer share one coherent dark/glass visual system.
- Hover depth and glow are present on interactive cards, but `prefers-reduced-motion: reduce` disables movement.
- Keyboard focus remains visibly outlined.
- Existing component registry and functional regression tests remain unchanged and passing.
