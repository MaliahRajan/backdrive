#ifndef BACKDRIVE_WALL_H
#define BACKDRIVE_WALL_H

// Declarations: what exists, not how it works.
bool must_stop(double gap_cm, double limit_cm);
double next_gap(double gap_cm, double speed_cm_s, double dt_s);

#endif
