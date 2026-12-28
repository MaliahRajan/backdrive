#include "02_wall.h"

// Definitions: how each function works.
bool must_stop(double gap_cm, double limit_cm) {
    return gap_cm <= limit_cm;
}

double next_gap(double gap_cm, double speed_cm_s, double dt_s) {
    return gap_cm - speed_cm_s * dt_s;
}
