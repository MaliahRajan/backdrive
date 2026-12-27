# Content review log

## Method
One fresh reviewer per lesson (brief: `brief.md`) reported problems without editing. Fixes were then applied, programs rerun, figures regenerated and tests run.

Recomputed independently: the saturation reset logic and nan handling, the XL330 limit registers, the proportional rest angle with a weak motor, the feedforward rest angle, the state-space held-input eigenvalues, the MPC worst-case iteration count and the PID slow-loop settling. Other findings were applied on the reviewer's quoted source or calculation.

## Control (10 of 10 reviewed, fixes applied, 27 December 2026)
| Lesson | Reported errors | Most serious |
|---|---|---|
| feedback | 3 | Lab plot made a runaway joint look stopped |
| proportional | 4 | Lab said "rests" while the arm was still swinging |
| integral | 1 | "Any Ki gets there" was false; advice could drop a held arm |
| derivative | 3 | Current limit advised in a mode where it is not listed as acting |
| pid-tuning | 6 | Called a 30 ms loop unstable; order of tuning steps unsafe |
| feedforward | 5 | 24 degrees was a cut-off value, the arm rests 26 low |
| saturation-safety | 7 | Servo limits that do nothing; "pull the cable" test; reset could restart by itself |
| state-space | 5 | Snippet sent full torque on an invalid reading |
| lqr | 4 | A torque clip in a printed case was not stated |
| mpc | 4 | "Fits in the loop" was false with a speed limit |

## Motors (8 of 8 reviewed, fixes applied, 27 December 2026)
| Lesson | Reported errors | Most serious |
|---|---|---|
| dc-motor | 4 | Stall guard could start driving again by itself |
| brushless-motor | 3 | Opening story touched motor wires to a battery as if harmless |
| steppers-servos | 4 | Lab note described the wrong pulse range |
| gearing-torque | 4 | Example motor gave torque at its no-load speed; worm gears presented as safe to hold a lift |
| backdrivability | 4 | A suggested exercise crashed the program |
| encoders | 1 | Code sketch did not run |
| dynamixel | 5 | Servo angle drawn a quarter turn out; sweep script's first move could be large |
| choosing-motor | 3 | A 1600 W heat figure came from a cap in the program |

## Short drafts and project guides (9 of 9 reviewed, fixes applied, 27 December 2026)
| Lesson | Reported errors | Most serious |
|---|---|---|
| lerobot | 7 | Lab policy never stopped at the goal, so its status message was wrong; a command moved a real arm with no warning |
| microduck (and voice guide) | 9 | Simulator commands failed as written; lesson still described the old nine-lesson course |
| kicad | 6 | CI commands would not fail on a broken board |
| walking | 4 | Action penalty shown at its first-stage value only, so a suggested experiment would change nothing |
| opencv | 2 | Project's pass test came out backwards for someone facing the camera |
| robot-model | 4 | Actuator values presented as the ones used for training, which replaces them |
| onnx | 3 | Missing package; weights can be written to a second file |
| robot-hat | 6 | Wrong audio overlay; lab showed servos working on a voltage that would damage them |
| mujoco | 5 | Suggested experiments could not be carried out with the script given |

Checked again against the source before applying: the sheet names and simulator needs (microduck, kicad), the action-penalty schedule (walking), the audio overlay (robot-hat). The lerobot and KiCad lab faults were confirmed in the code and have new tests. Other findings were applied on the reviewer's quoted source. No Python `mujoco`, OpenCV, PyTorch or KiCad run, and nothing on hardware.

## Not done
- Videos were checked by title and channel only.
- Nothing was run on hardware; a robotics engineer should review the safety advice.
- Figures and labs were not all viewed by eye after the text changes.

## Still to review
Nothing left in the plan. Practice sums, legal pages and planned lesson titles were read with no changes; the legal pages still hold placeholders (name, address, support email, law, record period) that only the owner can fill.
- `bench-tools` and `soldering` have not had an independent review. Both give safety advice, so review them before anyone relies on them.
- The lab missions added on 27 December 2026 are tested to be passable and not passed untouched; no reviewer has judged whether they teach well.
