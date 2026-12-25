# Adaptive portfolio theme

The existing circular Electric Blue E wordmark badge is represented by a self-contained SVG browser icon. The site title template uses the short ASCII hyphen, with individual routes supplying their own title.

Theme defaults to the device color scheme until the visitor explicitly toggles it. The accessible header button stores the choice locally; the root initializes before first paint. Adaptive color tokens preserve Electric Blue brand fills, high-contrast on-brand text, fixed photography, project artwork and logo marks. Inverse navigation/footer surfaces become light in dark mode. The wordmark lettering uses a monochrome treatment only, not an image-wide inversion.

Preview only. No backend or environment variable changes. Browser tests cover persisted theme, metadata, mobile menu and compact overflow. Verify actual contrast, image-backed regions, keyboard focus and responsive layout on every route before public release. Existing screenshots and visual assets are not recolored. No language toggle or localization added by this change.
