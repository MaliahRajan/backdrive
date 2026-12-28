#include <iostream>

void slow_down(const double& speed_cm_s) {
    speed_cm_s = speed_cm_s / 2;
}

int main() {
    double speed_cm_s = 20;
    slow_down(speed_cm_s);
    std::cout << sped_cm_s << "\n";
    return 0;
}
