#include <iostream>

void by_value(double gap_cm) {          // gets a copy
    gap_cm = gap_cm - 10;
}

void by_reference(double& gap_cm) {     // gets the caller's variable
    gap_cm = gap_cm - 10;
}

double look_only(const double& gap_cm) {  // may read it, may not change it
    return gap_cm / 100;
}

int main() {
    double gap_cm = 100;
    by_value(gap_cm);
    std::cout << "after by_value:     " << gap_cm << " cm\n";
    by_reference(gap_cm);
    std::cout << "after by_reference: " << gap_cm << " cm\n";
    std::cout << "in metres:          " << look_only(gap_cm) << " m\n";
    return 0;
}
