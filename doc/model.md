# Relativistic Magnetism — Model

The physics behind each screen, the units, the ranges, and the simplifications. The code is
described in [implementation-notes.md](./implementation-notes.md).

## Overview

A charge moving beside a current-carrying wire feels a force. In the lab the wire is neutral and
the force is magnetic. For an observer riding along with the charge, the charge is at rest, so
there is no magnetic force, yet it still accelerates toward or away from the wire. The two
accounts agree because length contraction gives the wire a net charge in the second frame.

One control carries the whole sim: a **frame slider** that moves the observer continuously from
the lab frame to the charge's frame.

| Screen | Situation | What students do |
|---|---|---|
| **Two Frames** | Two rows of charge ±λ moving at ±v, and a test charge moving at u | Move between frames, watch the rows contract unequally, see the magnetic force give way to an electric one, and check that the charge's path is the same events in every frame |
| **Real Wire** | Copper: ions at rest, electrons drifting at about 0.1 mm/s | Find how small the charge imbalance is, and why the force is appreciable anyway |

The setup is that of *Modern Physics*, Chapter 2, "Application: Magnetism as a Relativistic
Effect".

### Ideas the sim targets

| Students often say | What the sim shows |
|---|---|
| "The electrons contract, so the wire should be charged in the lab." | The wire is neutral in the lab by construction. The spacing of the moving charges in *their own* frame is larger, by γ, than their spacing in the lab. |
| "The force is the same in both frames." | It is larger by γ_u in the charge's frame. What agrees is the motion: the same events, and the same distance from the wire at each reading of the charge's own clock. |
| "There is no magnetic field in the charge's frame." | The field is still there, and stronger (B′ = γ_u B). The magnetic *force* is zero because the charge is not moving. |

## Conventions

- The wire lies along x. The test charge is a distance s from it, on the +y side, and moves
  in the +x direction at speed u.
- **Lab frame S:** the frame in which the wire is neutral.
- **Observer frame S′:** moves at speed w along +x, with 0 ≤ w ≤ u.
- **Charge's frame:** the inertial frame w = u, in which the charge is at rest *at the moment of
  release*. It is not an accelerating frame that follows the charge afterwards.
- Primes mark quantities measured by the observer. s is transverse, so it is the same for all.
- Force components are along y: negative is toward the wire, positive is away from it.
- γ_w = 1/√(1 − w²/c²), and similarly for γ_u and γ_v.

The slider position f runs from 0 (lab) to 1 (charge's frame), with w = f u. Storing f rather than
w keeps the slider at the charge's frame when the student changes u.

## Changing frames

These relations are shared by both screens.

**Sources.** Charge density and current mix under a boost along the wire:

$$
\lambda_\text{net}' = \gamma_w\left(\lambda_\text{net} - \frac{wI}{c^2}\right),
\qquad
I' = \gamma_w\left(I - w\lambda_\text{net}\right)
$$

With λ_net = 0 in the lab, these reduce to λ_net′ = −γ_w wI/c² and I′ = γ_w I.

**Fields at the test charge.** For a long straight wire, with E′ positive away from the wire:

$$
E' = \frac{\lambda_\text{net}'}{2\pi\varepsilon_0 s},
\qquad
B' = \frac{\mu_0 I'}{2\pi s}
$$

**Forces at release.** The charge moves at u′ = (u − w)/(1 − uw/c²) for the observer, so

$$
F_E' = qE', \qquad F_B' = -q\,u'B', \qquad
F' = F_E' + F_B' = \frac{F_\text{lab}}{\gamma_w\left(1 - uw/c^2\right)}
$$

$$
F_\text{lab} = -\frac{\mu_0 I}{2\pi s}\,qu
$$

A positive charge moving along the current is attracted. The two ends of the slider are:

| | Lab frame (w = 0) | Charge's frame (w = u) |
|---|---|---|
| λ_net′ | 0 | −γ_u uI/c² |
| Magnetic force | F_lab | 0 |
| Electric force | 0 | γ_u F_lab |
| Total | F_lab | γ_u F_lab |

**What is invariant.** The rate of change of transverse momentum with respect to the charge's own
time τ is the same for every observer at release:

$$
\frac{dp_y}{d\tau} = \gamma_{u'}F' = \gamma_u F_\text{lab}
$$

This is the precise sense in which the observers agree although their forces differ.

**Why u stops at 0.90c.** The electric force always grows as the slider moves. The magnetic force
falls steadily only for u below about 0.918c. Above that it first *rises*, because B′ grows faster
than u′ falls. The limit of 0.90c keeps the crossover simple, and the arrows honest.

## Screen 1: Two Frames

Two rows of charge, +λ moving at +v and −λ moving at −v, so I = 2λv. In the observer's frame each
row has its own speed, and therefore its own contraction:

$$
v_\pm' = \frac{\pm v - w}{1 \mp vw/c^2},
\qquad
\lambda_\pm' = \pm\gamma_w\lambda\left(1 \mp \frac{vw}{c^2}\right)
$$

$$
\lambda_\text{net}' = \lambda_+' + \lambda_-' = -\gamma_w\,\frac{2\lambda vw}{c^2}
$$

**Charge spacing.** If the charges in each row are a₀ apart in the lab, the observer sees

$$
a_\pm' = \frac{a_0}{\gamma_w\left(1 \mp vw/c^2\right)}
$$

In its own rest frame each row has spacing γ_v a₀. The rows are therefore *already* contracted in
the lab, equally, and that is why the lab wire is neutral. At w = v the observer rides with the
positive row and sees exactly this spacing.

### Quantities and ranges

| Quantity | Default | Range |
|---|---|---|
| Row speed v | 0.50c | 0 to 0.90c |
| Test-charge speed u | 0.60c | 0.10c to 0.90c |
| Distance s | 2.0 cm | 1.0 to 3.0 cm |
| Test charge q | +e (positron) | ±e (positron or electron) |
| Slider position f | 0 (lab) | 0 to 1 |
| Row density λ | 1 µC/m | fixed |
| Drawn spacing a₀ | 1 cm | fixed |

λ and the choice of a real electron or positron put the fields in the kV/m and mT range, forces in
femtonewtons, and visibly curved paths over a few centimetres. Only the row speeds are unrealistic.

### Worked example (default settings)

| | Lab | Charge's frame |
|---|---|---|
| λ₊ (µC/m) | +1.000 | +0.875 |
| λ₋ (µC/m) | −1.000 | −1.625 |
| λ_net (µC/m) | 0 | −0.750 |
| Spacing a₊, a₋ (cm) | 1.00, 1.00 | 1.14, 0.62 |
| I (A) | 299.8 | 374.7 |
| E (kV/m) | 0 | −674 |
| B (mT) | 3.00 | 3.75 |
| Magnetic force (fN) | −86.4 | 0 |
| Electric force (fN) | 0 | −108.0 |
| **Total force (fN)** | **−86.4** | **−108.0** |

The ratio of the totals is γ_u = 1.25.

### Motion of the charge

The charge is released at the origin at t = 0. In the lab the wire produces only a magnetic field,
so the charge's speed, and hence γ, never changes. With U = γu/c the spatial part of the
four-velocity, and lengths and cτ in the same unit:

$$
\frac{dy}{d(c\tau)} = U_y,\quad
\frac{dx}{d(c\tau)} = U_x,\quad
\frac{dU_x}{d(c\tau)} = \kappa\frac{U_y}{y},\quad
\frac{dU_y}{d(c\tau)} = -\kappa\frac{U_x}{y},
\qquad
\kappa = \frac{q\mu_0 I}{2\pi m c}
$$

At the defaults κ = 0.035. The path is computed once in the lab with a fourth-order Runge–Kutta
method, then Lorentz-transformed for the observer:

$$
x' = \gamma_w(x - wt), \qquad t' = \gamma_w\left(t - \frac{wx}{c^2}\right), \qquad y' = y, \qquad \tau' = \tau
$$

Two exact results check the integration: U_x² + U_y² is constant, and U_x − κ ln(y/s) is constant.

A run ends at the same *event* for every observer: when the distance from the wire has changed by
40 %, or when the charge has travelled 8 cm in the lab, whichever comes first. At the defaults that
is after 0.355 ns of the charge's own time, which the lab clock reads as 0.443 ns. Playback is
slowed so that every run lasts about six seconds.

Two displays make the agreement visible:

- **Trail.** Dots mark equal intervals of proper time. Moving the slider stretches or squeezes the
  trail along x, but each dot keeps its distance from the wire.
- **Distance graph.** Distance from the wire against the charge's own time τ is one curve,
  identical for every observer. Against the observer's time t′ it changes with the slider.

### What the arrows and readouts refer to

Force arrows and readouts always describe the **instant of release**, when the charge moves exactly
parallel to the wire. Once the charge picks up transverse velocity, the magnetic force gains a
component along the wire, and even in the charge's frame it is no longer exactly zero. The motion
includes this effect. The arrows leave it out, and stay at the release point during a run.

## Screen 2: Real Wire

Copper ions with density +Λ are at rest in the lab. Conduction electrons with density −Λ drift at
v_d in the −x direction, so I = Λv_d is along +x.

$$
\Lambda = neA, \qquad
n = \frac{\rho N_A}{M} = 8.49\times10^{28}\ \text{m}^{-3}, \qquad
\Lambda = 1.36\times10^{4}\ \text{C/m for } A = 1\ \text{mm}^2
$$

using one conduction electron per atom, ρ = 8960 kg/m³ and M = 63.546 g/mol.

In the observer's frame both species move, the electrons slightly faster:

$$
\lambda_\text{ion}' = \gamma_w\Lambda, \qquad
\lambda_e' = -\gamma_w\Lambda\left(1 + \frac{wv_d}{c^2}\right), \qquad
\frac{\lambda_\text{net}'}{\Lambda} = -\gamma_w\,\frac{wv_d}{c^2}
$$

The fields and forces follow from the shared relations above.

### Quantities and ranges

| Quantity | Default | Range |
|---|---|---|
| Drift speed v_d | 0.1 mm/s | 0.01 to 1 mm/s |
| Current I (derived) | 1.36 A | 0.136 to 13.6 A |
| Test-charge speed u (logarithmic) | 0.1 mm/s | 10⁻⁴ to 10⁸ m/s |
| Distance s from the wire's axis | 10 mm | 5 to 50 mm |
| Test charge q | +e | ±e |
| Exaggeration of spacing | ×1 | ×1 to ×10²⁵, in powers of ten |

### How small, and why it still matters

Values in the charge's frame, for v_d = 0.1 mm/s and s = 10 mm. The force is the lab value; at
these speeds γ_u changes it noticeably only in the last row, by 6 %.

| Test-charge speed | Imbalance λ_net′/Λ | λ_net′ | Force F_lab | Force ÷ electron's weight |
|---|---|---|---|---|
| 0.1 mm/s | 1.1 × 10⁻²⁵ | 0.0094 e per metre | 4.4 × 10⁻²⁸ N | 49 |
| 1 km/s | 1.1 × 10⁻¹⁸ | 9.4 × 10⁴ e per metre | 4.4 × 10⁻²¹ N | 4.9 × 10⁸ |
| 10⁶ m/s | 1.1 × 10⁻¹⁵ | 9.4 × 10⁷ e per metre | 4.4 × 10⁻¹⁸ N | 4.9 × 10¹¹ |
| 10⁸ m/s | 1.2 × 10⁻¹³ | 1.0 × 10¹⁰ e per metre | 4.4 × 10⁻¹⁶ N | 4.9 × 10¹³ |

At 0.1 mm/s the imbalance is less than one elementary charge in 100 m of wire, and the force,
although dozens of times an electron's weight, is far too small to measure in practice. At the
speeds found in an electron beam the force bends the path easily. It gets there because the tiny
fraction multiplies more than 10⁴ coulombs of mobile charge in every metre.

### Neutral in the lab

The electrons' spacing in their own frame exceeds their lab spacing by the fraction v_d²/2c², about
6 × 10⁻²⁶ at 0.1 mm/s. Nothing forces them to close up when the current starts, because they are
not joined by rigid rods. The circuit stays neutral overall, so their *lab* spacing stays
equal to the ions' and their *own-frame* spacing is what grows. This is the situation of Bell's
spaceships, treated in the same chapter.

### Exaggeration control

The true difference in spacing is far below one pixel. The control multiplies it by X, for the
drawing only:

$$
\frac{a_e'}{a_\text{ion}'}\bigg|_\text{drawn} = \frac{1}{1 + \min\left(X\,wv_d/c^2,\ 1\right)}
$$

Once the drawn density difference reaches 100 % it stops growing and the sim says the drawing is
off scale. The common factor γ_w is drawn true to scale. Readouts, fields and forces never use X.
At ×1 the wire looks perfectly neutral while the force readout is not zero, which is the point of
the screen.

## Prediction prompt

Before the student reaches the charge's frame, the sim can ask:

> The charge is at rest in this frame, so there is no magnetic force. What pulls it toward the wire?

| Choice | Response |
|---|---|
| Nothing. The force disappears. | The charge still accelerates toward the wire, and all observers must agree on that. |
| **The wire has a net charge in this frame.** | Correct. The rows contract by different amounts, leaving a net charge and an electric field. |
| A magnetic force, because the wire's charges are moving. | There is a magnetic field, but the magnetic force on a charge is proportional to its own speed, which is zero here. |

When the force is repulsive, the wording becomes "What pushes it away from the wire?". The prompt
is unavailable when v = 0, since there is then no force to explain.

## Numerical notes

- **λ_net′ is never found by subtraction on Screen 2.** An imbalance of 10⁻²⁵ is lost in double
  precision (1 + 10⁻²⁵ evaluates to exactly 1). It is computed from −γ_w wI/c².
- For the same reason the electrons' own-frame excess spacing is computed as v_d²/2c², not γ − 1.
- The path uses 400 Runge–Kutta steps. The transformed lab path agrees with an independent integration of
  E′ and B′ in the charge's frame to better than 10⁻¹¹ m.

## Simplifications and assumptions

- The wire is infinitely long, straight and thin, and in vacuum. On Screen 1 the two rows
  lie on the same line; they are drawn slightly apart for clarity.
- Charge is treated as a continuous density for the fields. The drawn charges show spacing, not
  the actual number of carriers.
- The test charge does not disturb the wire, and it does not radiate.
- The rows on Screen 1 keep their speeds. What drives them, and what holds each row together, is
  not modelled.
- The real wire has uniform electron drift. Thermal motion, resistance, the surface charges that
  drive the current and the very small self-pinch of the current are left out.
- Screen 2 is not animated in real time: 0.1 mm/s and 10⁸ m/s cannot share a clock. Arrows show
  directions, not relative speeds.
- The sim shows that magnetic and electric forces trade places in this arrangement. It does not
  claim that every magnetic field can be removed by a change of frame: here cB > E in the lab, and
  that holds for every observer.

## References

- *Modern Physics* (QuadriviumPress), Chapter 2, *Special Relativity*: "Application: Magnetism as a
  Relativistic Effect", Bell's spaceship paradox, and the exercise on a wire carrying charges at
  ±0.90c.
- E. M. Purcell and D. J. Morin, *Electricity and Magnetism*, 3rd ed. (Cambridge, 2013), Chapter 5,
  *The Fields of Moving Charges*.
- D. J. Griffiths, *Introduction to Electrodynamics*, 4th ed. (Cambridge, 2017), §12.3,
  *Relativistic Electrodynamics*.
- Physical constants: CODATA 2022. Copper density and molar mass: standard handbook values.
