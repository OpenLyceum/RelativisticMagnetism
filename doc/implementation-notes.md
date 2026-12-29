# Relativistic Magnetism — Implementation Notes

How the code is put together and why. Physics and numbers: [model.md](./model.md).

## Architecture

```
src/
  common/
    model/frameTransform.ts   pure: boosts of density, current and velocity; fields; forces
    model/FrameModel.ts       the observer, composed by both screen models
    view/                     frame slider, charge rows, force arrows, chart frame, formatting
  two-frames/
    model/trajectory.ts       pure: the released charge's motion
    model/TwoFramesModel.ts   inputs, plus everything derived from them
  real-wire/
    model/copper.ts           pure: mobile charge, electron excess, drawn excess
    model/RealWireModel.ts
```

Models store only the student's inputs. One derived object per screen (`ReleaseState`, `WireState`)
holds everything the observer measures, and the views read from it. The screens share formulas and
components but no state.

## Key design decisions

- **The slider stores a fraction, not a speed.** The observer stays in the charge's frame when u
  changes, and the endpoints are exact: `boostVelocity(u, u)` is 0, so the magnetic force is too.
  Every slider also rounds shift + arrow steps, which skip `constrainValue`, so that repeated fine
  steps reach the ends exactly. A row speed of 1e-17 would otherwise still count as a current.
- **Net charge is transformed, never summed.** An imbalance of 10⁻²⁵ vanishes in double precision if
  the two species are added. `boostSource` works from the current instead.
- **The run's clock is proper time.** Pausing and moving the frame slider shows the same event to a
  different observer. Changing the setup returns the charge to the release point.
- **The path is integrated once, in the lab.** Other frames get transformed events, so observers
  cannot drift apart. `eventAt` takes a partial Runge–Kutta step from the table instead of
  interpolating.
- **Charge rows have no stored phase.** Each is drawn at x′ = na′ + v′t′, so any frame and any time
  can be drawn directly, and everything pivots about the release event.
- **The arrow scale ignores the observer.** `forceScale` uses the force in the charge's frame, the
  largest any observer measures. Rescaling with the slider would hide the growth by γ_u. On Real Wire,
  forces span many decades, so each setup is normalized and the readouts carry the size.
- **Arrows describe the instant of release.** They stay at the release point during a run, because the
  magnetic force is exactly zero in the charge's frame only at that instant.
- **The trail is drawn over the force arrows.** In the charge's frame it runs along the total-force
  arrow, so it is outlined in the background colour.
- **The observer cannot move while the prediction prompt is open.** The question and its feedback are
  true only in the charge's frame.
- **The graph's axes follow the setup, not the observer.** Both clocks share one time axis, so the
  curve visibly stays put on the charge's clock and changes on the observer's.
- **The direction of B is a preference, off by default.** `fieldDirection` (Preferences → Simulation, or
  `?fieldDirection=true`) marks it at the left end of the wire on both screens, and in the spoken text.
  The play area has no control for it, and working it out is a useful exercise. The mark follows the
  sign of the model's field. It applies at once and Reset All leaves it alone.

## Formatting

Values are strings with Unicode superscripts so that one string can be both spoken and drawn.
`ReadoutText` converts the superscripts to RichText markup, because common fonts draw them unevenly.

## Accessibility

- `createFrameDescriptionProperty` writes the sentence for the current frame. The slider speaks it
  after each move and the screen summary contains it, so the two always agree.
- While a prediction is pending that sentence is replaced, so it does not give the answer away.
- Opening the prompt hides the button that had focus, so focus moves to the first choice.
  Closing it returns focus to that button and speaks the frame description.
- Readout rows, velocity labels and the Real Wire equation are also paragraphs, built from the values
  they draw. Readouts that would give the answer away are spoken as hidden while it is pending.
- The end of a run is announced from `runFractionProperty`, so stepping to the end counts too.
- Electric arrows are solid; magnetic arrows are hollow and dashed.

## Testing

- `tests/frameTransform.test.ts` checks the worked example in `model.md`, the invariants over a grid of
  speeds, and that the magnetic force only falls along the slider.
- `tests/trajectory.test.ts` checks conserved quantities and compares the path with an independent
  integration in the charge's frame.
- `tests/RealWireModel.test.ts` checks the copper table, including the values double precision could lose.
- `tests/browser/` (`npm run test:browser`) checks keyboard focus, announcements and the text a screen
  reader gets.
- Nothing is created at runtime and views are never disposed, so the memory-leak suite covers `TimeModel`
  and checks that using the screen models adds no listeners.

## Known gaps

- No second current-carrying wire, and no test charge moving against the current.
