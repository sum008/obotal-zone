---
type: study-topic
area: Game Development and Physics
topic: Advanced Character Physics — Jakobsen
author: Thomas Jakobsen
tags:
  - game-development
  - physics-engine
  - verlet-integration
  - constraints
  - collision-detection
---

# Advanced Character Physics — Jakobsen

> This note distills the supplied paper by Thomas Jakobsen. The original 19-page PDF is preserved as [[advanced_character_physics.pdf]].

## 1. What problem is the paper solving?

Interactive physics has a different priority from high-precision engineering simulation. A game must produce believable, stable motion within a strict per-frame time budget.

The paper's approach combines:

1. Verlet integration.
2. Collision and penetration handling by positional projection.
3. Iterative constraint solving using relaxation.
4. Modeling rigid bodies as particles connected by constraints.
5. Collision detection that provides penetration information.
6. Practical friction handling.

The important design choice is that these techniques reinforce each other. Position-based state makes constraints straightforward; constraints make cloth and rigid shapes possible; projection handles collisions in the same positional framework.

## 2. Verlet integration: store two positions

A conventional particle often stores position \(x\) and velocity \(v\). The paper instead stores:
- current position \(x_t\),
- previous position \(x_{t-\Delta t}\).

Velocity is implicit in the displacement between those positions:

$$
v_t \approx \frac{x_t-x_{t-\Delta t}}{\Delta t}
$$

For constant acceleration \(a_t\), the basic update is:

$$
x_{t+\Delta t} =
2x_t-x_{t-\Delta t}+a_t\Delta t^2
$$

The sequence is:

1. Save the current position.
2. Compute the new position from current position, previous position, and acceleration.
3. Move the old current position into the previous-position slot.

Pseudocode:

```python
previous = position.copy()
position = position + (position - old_position) + acceleration * dt * dt
old_position = previous
```

The exact code depends on how the state variables are named. The key equation is the relationship between the current position, previous position, and acceleration.

### Why this representation is useful

- Velocity is implicit, so the simulation state is compact.
- Position corrections from constraints and collisions are direct.
- The method is simple and fast.
- It is well suited to particle systems, cloth, and constrained structures.

It is not automatically more accurate than every other integrator. It is attractive because of its simplicity and practical stability in this style of simulation.

## 3. Damping and friction are not the same thing

A common damped form is:

$$
x_{t+\Delta t} =
x_t + \lambda(x_t-x_{t-\Delta t}) + a_t\Delta t^2
$$

where \(\lambda\) controls how much of the previous displacement is retained. Values slightly below 1 introduce global motion damping.

This is not the same as contact friction:
- **Damping** reduces motion generally.
- **Friction** acts at contact and resists relative tangential motion between surfaces.

Treating these as separate mechanisms avoids using global drag as a substitute for realistic contact behavior.

## 4. Constraints: correct positions to satisfy geometry

A distance constraint connects particles \(p_1\) and \(p_2\) and tries to maintain a rest length \(L\):

$$
C(p_1,p_2)=\|p_2-p_1\|-L=0
$$

If the current distance differs from \(L\), the solver moves the particles to reduce the error.

For equal-mass particles, a simple correction splits the positional error between both endpoints. If one endpoint is fixed, the movable endpoint receives the full correction.

A conceptual solver step:

```python
delta = p2 - p1
distance = delta.length()
error = distance - rest_length
correction = (error / distance) * delta

p1 += 0.5 * correction
p2 -= 0.5 * correction
```

The sign convention depends on which direction `delta` is defined; implement and test it consistently. Avoid division by zero when the particles coincide.

## 5. Relaxation: solve constraints iteratively

A system can contain many constraints that interact. Correcting one constraint may slightly violate another. The paper uses iterative relaxation:

1. Predict particle positions.
2. Iterate over constraints.
3. Correct positions to reduce each constraint error.
4. Repeat for a chosen number of iterations.
5. Continue to the next simulation step.

More iterations generally improve constraint satisfaction but cost more CPU time. The number of iterations is therefore a quality/performance control.

```mermaid
flowchart TD
    A["Accumulate forces"] --> B["Verlet prediction"]
    B --> C["Collision / penetration projection"]
    C --> D["Constraint iteration"]
    D --> E{"More solver iterations?"}
    E -->|Yes| D
    E -->|No| F["Commit positions / next frame"]
```

## 6. Collision response by projection

A collision detector identifies penetration and supplies a correction direction/depth. Instead of relying only on an impulse to change velocity, the simulation projects the particle or body out of the obstacle.

The conceptual sequence:
1. Detect an overlap.
2. Determine the penetration depth and a suitable contact normal.
3. Move the particle/body out of penetration.
4. Reconcile the resulting motion with constraints and friction.

Projection directly repairs invalid positions. This is especially useful in position-based simulation, but collision detection and correction still need careful handling for fast-moving objects and complex shapes.

## 7. Rigid bodies from particles and constraints

A rigid shape can be approximated by a set of particles connected with enough distance constraints to preserve its shape.

For example, a 2D triangular body can use three particles and constraints along its three edges. A larger body may need additional constraints, such as diagonals, to resist unwanted deformation.

```mermaid
flowchart TD
    A["Choose rigid-body sample points"] --> B["Create particles"]
    B --> C["Connect particles with distance constraints"]
    C --> D["Predict positions"]
    D --> E["Solve constraints repeatedly"]
    E --> F["Approximate rigid shape"]
```

The structure behaves rigidly only to the extent that the chosen constraints and solver iterations preserve its geometry. Sparse constraints can allow shear or deformation.

## 8. Friction

Friction is a contact phenomenon. When a particle slides along a surface, the tangential component of its relative motion can be reduced according to a friction model.

A useful conceptual decomposition at a contact is:

- normal direction: controls penetration correction and normal response;
- tangential direction: controls sliding and friction.

Do not blindly apply the same friction multiplier to every velocity component or every wall collision. The contact normal determines which part of the motion is normal and which part is tangential.

## 9. A practical simulation loop

A typical position-based particle step can be organized as:

1. Accumulate external accelerations (gravity, wind, user forces).
2. Predict new positions with Verlet integration.
3. Detect and project collisions.
4. Iterate constraints and contact corrections.
5. Update any derived velocity from current and previous positions.
6. Apply contact-friction or damping logic in a consistent place.
7. Clear force accumulators and proceed to the next fixed time step.

The exact ordering of collision projection and constraint solving can vary by implementation. Interacting constraints and contacts may require multiple passes.

## 10. Practical lessons

- Use a fixed or carefully controlled time step; the equations assume a defined \(\Delta t\).
- Guard against zero-length constraints.
- More solver iterations improve stiffness but cost time.
- A rigid body needs enough independent constraints to resist deformation.
- Collision correction must use a reliable normal and penetration depth.
- Damping and friction solve different problems.
- Position-based correction is powerful, but it does not eliminate tunneling or all collision edge cases.

## Related material

- [[Game Development and Physics]]
- [[advanced_character_physics.pdf]]

## Source

Thomas Jakobsen, *Advanced Character Physics*, IO Interactive. The supplied PDF is retained in the original-source attachments.
