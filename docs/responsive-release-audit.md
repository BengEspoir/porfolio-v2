# Responsive correction — December 25, 2026
Source: user recording Screencast From 2026-12-25 05-50-51.mp4 (116.2 seconds, 1600×900 screen). Sampled across the complete recording.
- 0–18s: About tablet view; toolkit stage visibly collapses to a strip of overlapping logo tiles. Explicit flex basis and stage height fix the normal layout; only a genuinely height-constrained sticky track uses flex growth.
- 22–30s, 114s: tablet hero uses narrow desktop side columns. Center portrait with paired readable copy below at 601–940; rebalance metrics and timeline.
- 38s: tablet menu. Set max viewport-based height and internal scrolling; switch to compact nav earlier at 1180 to avoid tightly packed desktop links.
- 42–90s: featured Work cards overflow grid cells at intermediate widths, inconsistent crop and label sizing. Explicit inline-size/min-inline-size, in-flow glass overlays, adaptive cards and one-column fallback at 760. Also apply bounds to related cards and directory grids.
- 94–102s: process page and related cards. Reduce unnecessary fixed minimum height on tablet and keep output text in flow.
- 106–110s: contact grid has orphan card; span the third card deliberately at tablet; stack at narrow widths.
- Footer links and text use bounded grid tracks and wrap. Keep existing brand tokens, imagery, navigation, content, Resend transport and seasonal decorations.
- Test coverage added for 320, 390, 700, 768, 834, 1024 and 1440 widths. Full live browser suite requires an environment capable of running the repository. Build verification and real device visual approval are distinct. Production email remains deliberately disabled; do not describe a main-branch push as public-form readiness. No access-control, credentials, or production delivery changes.
