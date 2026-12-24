# Component-first correction — batch 01

The owner's live review found blank content and visual deviations. The original
intersection implementation clipped elements to a zero visible region before
their observer could fire. This correction eliminates pending clipping and
uses finite, fail-open entrances. The existing homepage has only received
this corrective motion change; the revised visual components are reviewed in
isolation at /review/components before the next assembly pass.

## Component source contracts

| Component | Final Figma reference | Implementation |
| --- | --- | --- |
| Wordmark | desktop node 1038037678:22, 265×43 | CSS badge, original lettering asset |
| Navigation | 1038037678:10, 10763, 28378 instance, 31317 | Native layout, real links, original menu geometry |
| CTA tray | 1038037678:154, 10897, 21175, 31412 | Native glass surface, shared highlight, semantic links |
| Portrait | 1038037678:151, 10894, 21172, 31409 | CSS disc, original independent transparent portrait, CTA |
| Project figures | 1038037678:86, 10831, 21109, 31364 | Real text, count-up, original SVG laurels (compact omits them) |
| Reason cards | 1038037678:375, 11118, 21396, 31633 | CSS frame, shadow, native decorative numeral and text |
| Featured projects | 1238.41×504; 758.97×406; 349.84×388; 287.06×365 | CSS gradient, rings, device containers and glass; individual project screenshots as artwork |

## Review notes

- Source components are separate from page assembly. Do not mount the revised
  family on the homepage until comparison at the four source widths.
- The source arrow-down instance rotates the same Hugeicons right-arrow path
  by 90 degrees. The previous archive's duplicate arrow and duplicate menu
  assets are not the reference for corrected components.
- Main branch remains untouched. No new binary assets are required for this batch.
- The mobile menu expansion and component hover choreography are candidate
  implementations. Native CSS approximates Figma glass. Browser fonts can
  produce small wrapping differences; do not claim pixel equivalence until
  visual comparisons.
- The earlier deck overlap is disabled on the existing homepage to restore
  readability; the full scroll-pinned deck and mobile peeling need a separate
  component review before mounting. Remaining service, testimonial, insight,
  FAQ, footer and advanced case-study components are not approved yet.
- Tests are written but must run in a real browser before approval. A clean
  Vercel build is necessary but not sufficient.
