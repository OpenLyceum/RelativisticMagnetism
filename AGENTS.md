# AGENTS.md — Relativistic Magnetism

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

Relativistic Magnetism (`relativistic-magnetism`) shows magnetism as a consequence of length contraction.
One frame slider moves the observer from the lab to the test charge's rest frame. Physics and numbers:
[`doc/model.md`](doc/model.md). Design reasons: [`doc/implementation-notes.md`](doc/implementation-notes.md).

## Key files

| File | Purpose |
|---|---|
| `src/RelativisticMagnetismColors.ts` | All `ProfileColorProperty` instances |
| `src/RelativisticMagnetismConstants.ts` | Named numeric constants |
| `src/RelativisticMagnetismNamespace.ts` | Namespace for color property names |
| `src/i18n/StringManager.ts` | Singleton localized string accessor |
| `src/common/RelativisticMagnetismPanel.ts` | Pre-themed `Panel` wrapper |
| `src/common/RelativisticMagnetismButtonOptions.ts` | Flat button / combo-box option bundles |
| `src/common/RelativisticMagnetismControlOptions.ts` | Shared checkbox / slider / NumberControl options |
| `src/common/TimeModel.ts` | Play/pause, speed, and elapsed time composed by screen models |
| `src/common/model/frameTransform.ts` | Pure physics shared by both screens |
| `src/common/model/FrameModel.ts` | The observer: slider fraction and speed |
| `src/common/view/FrameSliderNode.ts` | The frame slider |
| `src/common/view/FieldDirectionNode.ts` | Direction of B beside the wire, shown by the `fieldDirection` preference / query parameter |
| `src/two-frames/model/trajectory.ts` | Exact motion of the released charge |
| `src/two-frames/model/TwoFramesModel.ts` | Simulation state and logic |
| `src/two-frames/view/TwoFramesScreenView.ts` | Visual nodes, layout, a11y wiring |
| `src/real-wire/model/copper.ts` | Mobile charge and the electron excess in copper |
| `src/real-wire/model/RealWireModel.ts` | Simulation state and logic |
| `src/real-wire/view/RealWireScreenView.ts` | Visual nodes, layout, a11y wiring |

## Rules that are easy to break

- Never compute the net charge on Real Wire by adding ion and electron densities: it rounds to 0.
  Use `boostSource` in `src/common/model/frameTransform.ts`.
- The force-arrow scale must not depend on the frame slider, or the growth by γ_u disappears.
- The run's clock is the charge's proper time. Moving the frame slider must not restart or shift a run.
- Arrows and readouts describe the instant of release, not the moving charge.
- Keep u ≤ 0.90c: above about 0.918c the magnetic force rises before it falls.
- Exaggeration changes the drawing only.
- A pending prediction hides the answer in the drawing, the readouts **and** the spoken descriptions.

## Compliance carve-outs

None yet.
