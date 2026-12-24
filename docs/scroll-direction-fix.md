# Directional reveal correction
The owner's second recording was captured on the immutable original staging URL (commit 29e2e7d), not the newer corrective preview ee72e6b. Refreshing an immutable deployment URL does not select a newer commit.

This batch adds an explicit one-shot downward reveal controller to the already fail-open motion rules. At a restored scroll position, earlier sections are considered settled. Downward scrolling triggers finite entrances for intersecting elements; upward movement, resize and skipped content settle rather than replay. Hero role progress remains intentionally scroll-linked and reversible. No pending element is clipped or hidden while waiting. Reduced motion retains settled content.

The exact source footer Hugeicons arrow-right-02 instance I1038037678:993;1038037847:30185 has Figma rotation +90 degrees, equivalent to CSS/SVG -90 degrees. Use the shared source icon arrow-up rather than the duplicate bitmap/mask export.

The standalone directional controller was transpiled and tested in Chromium at 1440, 834, 390 and 320 widths for forward scroll, reverse scroll, fast jumps and restored scroll. This is not a full deployed-page visual or interaction test. The new E2E tests are prepared for actual app verification. No production promotion or main-branch change.
