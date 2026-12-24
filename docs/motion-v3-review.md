# Homepage motion refinement — V3

The owner provided two recordings: current preview and Framer reference. The latter supplies motion quality, not visual layout. The previous homepage mounted legacy metric and project-card code even though source-measured review components existed. This batch mounts shared metric, CTA, action, reason and project-card components; corrects SVG path fills and duplicate group offsets; and retains actual image fills only for genuine visual artwork.

- Metrics: zero-to-final, once in view, 1600ms; six inline SVG laurels, base-to-tip stem/leaf draw, no raster background. Source vector path values rounded to practical precision.
- Source Hugeicons: location and software engineering outlines, corrected stacked-arrow coordinates, centred circle.
- Project panel: Figma 93.3% white fill, 22px backdrop blur, 24px radius, 0/12/36 shadow; native text independent of mockup images. Entrance, delayed text and arrow, hover movement. Static fine grain only over artwork.
- Text: soft feathered mask and modest rise, no pre-intersection clipping. Hero side copy gains contrast during the early scroll. Hanging ornaments drift gradually.
- Reasons: native-scroll four-card deal when desktop stage fits; mobile peel where spare height permits; short-screen fallback unfolds in flow. Reduced motion and no-JS static grid.
- Timeline: the dates, roles and copy are pulled in by the same scroll progress as the connecting line.
- Ribbon: continuous 80s loop; pause on hover/focus/offscreen. Testimonials: 12s automatic rail, mouse drag, native swipe, keyboard arrows, hover/focus stops. Removed per-section pause controls; one discreet footer motion preference remains for accessibility.
- Cursor: contextual brand-blue View project pill, desktop fine pointer only; keeps native pointer available. This is a candidate interaction, not a replacement for the user's design.

The build and deployed browser checks must still be verified. Full per-rendered-line segmentation, final phone peeling polish, exact source responsive visual comparison, separately articulated avatar eyes, remaining pages and actual content clearance are not completed. This batch is a preview correction, not a production release.
