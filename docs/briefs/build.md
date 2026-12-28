# Building the robot module brief

For people who want to make a real robot and have never held a soldering iron. Lessons in order (slug: scope). Do not teach another lesson's topic; name it in a sentence.

1. `bench-tools`: a safe bench; the few tools worth owning; the multimeter (voltage, continuity, resistance, current and why current is the risky one); a bench supply with a current limit; measuring before powering.
2. `soldering`: what a solder joint is; iron, tip, temperature, flux, solder; through-hole and wire joints step by step; recognising bad joints; removing solder; burns, fumes, lead, eyes.
3. `wiring-connectors`: wire gauge, current and voltage drop; common robot connectors; crimping; strain relief.
4. `wiring-harness`: power and signal layout, grounding, labelling, moving joints, fault finding.
5. `cad`: parametric parts, measuring, clearances and fits.
6. `printing-3d`: how filament printing works, materials, orientation and strength, settings.
7. `mechanical-assembly`: screws, inserts, bearings, thread locking, order of assembly.
8. `first-build`: a two-joint arm from parts list to first power-on. Written from calculation and simulation only: the page says plainly that nobody has built it, and someone must before sales open.

`linkages` and `loads-materials` come first: four-bar and slider-crank motion; stress, strain, bending deflection of a beam, safety factor (openstax.org University Physics vol 1).

## Rules special to this module
- Nothing has been built or tried by the course author. Say so on the page, once, plainly.
- Safety steps come before the step they protect, not after. Cite a maker's manual or a safety body you fetched for each hazard.
- A simulation cannot teach a hand skill. Say what to practise on real parts.
- No product recommendations or prices presented as current. Name a tool by what it must do.
- The lab has missions (`src/labs/missions.ts`, see `src/labs/ui/pid-tuning-fault.ts`): at least three goals, one of which is finding something that is wrong.
- Open part 1 or 2 with the lab ("Try it first"), then explain.
- British spelling.
