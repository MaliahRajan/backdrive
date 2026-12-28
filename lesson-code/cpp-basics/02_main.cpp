#include <iostream>
#include "02_wall.h"

int main() {
    double gap_cm = 100.0;
    int trips = 0;
    while (!must_stop(gap_cm, 30.0)) {
        gap_cm = next_gap(gap_cm, 20.0, 0.5);
        trips = trips + 1;
    }
    std::cout << "stopped at " << gap_cm << " cm after " << trips << " trips\n";
    return 0;
}
