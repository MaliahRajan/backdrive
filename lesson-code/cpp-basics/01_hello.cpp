#include <iostream>

int main() {
    int gap_cm = 100;           // a whole number
    double speed_cm_s = 20.0;   // a number with a fraction
    bool motors_on = true;      // true or false

    double time_s = (gap_cm - 30) / speed_cm_s;

    std::cout << "gap_cm = " << gap_cm << "\n";
    std::cout << "drive for " << time_s << " s\n";
    std::cout << "motors_on = " << motors_on << "\n";
    std::cout << "7 / 2 = " << 7 / 2 << "\n";
    std::cout << "7.0 / 2 = " << 7.0 / 2 << "\n";
    return 0;
}
