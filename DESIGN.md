# Stella & Sage — observed design contract

This document records the existing public homepage direction inspected on December 4, 2026. It is not a site redesign. The booth experience is an isolated extension of that direction; other theme surfaces were not comprehensively inventoried.

## Brand overview

Stella & Sage provides custom apparel and online group stores for teams, military and veteran groups, clubs, businesses and events. Its public presentation emphasizes real group merchandise, individual ordering and a friendly self-service experience. The booth adds a short guided demonstration alongside physical samples.

## Design thesis

Show real gear and let visitors try a useful interaction immediately, with navy structure, warm paper surfaces and clear next actions.

## Colors

Observed in `assets/ss-home-mobile.css`: navy ink `#142238` (`--ink`) for text and primary actions; paper `#faf9f5` (`--paper`) for page surfaces; muted slate `#5b6470` (`--muted`) for supporting copy; toned gold `#ddc18c` (`--gold`) for restrained emphasis. Booth controls use these same roles, with dark selected borders and explicit pressed states.

## Typography

The public homepage's `.ss-ad` uses `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. The booth follows that body stack, using 14–16px copy and 30–45px headings with close line height and negative letter spacing. Its Georgia/Times wordmark reflects the serif printed booth identity. The existing personalization renderer owns the existing Google-font lettering presets; no new font provider is added.

## Spacing and composition

Existing public layout uses a roughly 1160px content width, 24px mobile gutters, generous section spacing, 8–18px radii and 44–54px touch targets. Booth layout keeps a compact three-step header, large sample view with controls beside it on tablet, and stacked layout on phone. Product images remain contained, uncropped and visibly identifiable as examples.

## Components

Primary actions are solid navy with white text. Secondary actions are clear text buttons. Selection controls have both a pressed state and a dark border. Input labels remain visible. Product cards use actual catalog photos; dialogs contain the same product's real colors, sizes and sample prices. QR handoff names its destination and clarifies that customization is not transferred. Shared-tablet mode exposes reset controls and keeps sign-in and real store creation on the visitor's phone.

## Dos and Don'ts

- Reuse real public product imagery and the existing personalization renderer.
- Keep kiosk changes isolated from the public homepage and phone onboarding.
- Preserve visible focus, minimum touch sizes, semantic controls and responsive stacking.
- Identify Raptors as an example store; do not imply a visitor's organization has been created.
- Do not introduce automatic payout, delivery or fundraising promises into the demonstration.
- Do not persist visitor inputs or expose account/admin actions on the communal tablet.

## Motion philosophy

The booth adds no autoplay or animated transitions. User actions directly switch views. Inactivity resets include a visible warning and a Keep exploring action. Respect reduced motion and preserve focus when a dialog closes.
