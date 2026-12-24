# Beng Espoir — Portfolio v2

A redesign and upgrade of my personal portfolio, bringing together my work as a Product Designer and Software Engineer. The goal is a responsive, accessible, thoughtfully crafted website that demonstrates both design and engineering capabilities.

## Project status

Initial Next.js foundation on the development branch. The Figma design remains the source of truth. The temporary build-check page is not the approved portfolio. The first dependency installation and build are pending verification.

## Objectives

- Showcase selected projects through clear, evidence-based case studies.
- Preserve the approved visual identity, reusable components, layout, and motion from Figma.
- Support desktop, tablet, and mobile experiences with accessible interactions.
- Build a maintainable component architecture and validate the implementation against the original design.

## Design-to-code workflow

The portfolio follows an adapted UX deliverables workflow:

| Deliverable | Purpose |
| --- | --- |
| Intent map | Define what recruiters, clients, and collaborators need to accomplish. |
| Context document | Capture project goals, audience, constraints, and design decisions. |
| Design system | Document tokens, typography, component variants, and responsive layouts. |
| Behavior specification | Define navigation, interactions, motion, and component states. |
| Working prototype | Implement the approved design as a functional website. |
| Evaluation | Check visual fidelity, accessibility, responsiveness, and functionality against acceptance criteria. |

### Figma handoff

1. Export the full Figma file using BE Design Inspector, including component definitions, motion references, and portfolio layouts.
2. Extract the package into a local `design-reference/` directory and inspect its inventory, warnings, assets, and reference screenshots.
3. Use the approved design as the implementation reference; document any missing information rather than inventing design details.
4. Establish reusable foundations and components, then assemble the pages and responsive states.
5. Compare the implemented screens with the Figma references and review changes before merging.

The raw design export is intentionally excluded from version control. Commit only assets and documentation approved for publication; do not publish confidential client material, private design data, or credentials.

## Development workflow

- `main` contains the reviewed baseline.
- Use focused feature branches and pull requests for implementation changes.
- Check layout fidelity, keyboard navigation, contrast, reduced-motion behavior, and responsive breakpoints before merging.
- Document local setup and build commands once the application stack is selected.

## Getting started

```bash
git clone https://github.com/BengEspoir/porfolio-v2.git
cd porfolio-v2
```

On the development branch, use Node.js 22 and run `npm install` followed by `npm run dev`. See [development instructions](docs/development.md) and [technical architecture](docs/architecture.md). The first install must generate a genuine lockfile; subsequent installs should use `npm ci`. Do not publish the temporary foundation as the portfolio.

## Author

**Beng Espoir** — Product Designer & Software Engineer

[GitHub](https://github.com/BengEspoir)

## License

No open-source license has been selected. Do not assume that the portfolio's source code, design assets, or case study content are licensed for redistribution.
