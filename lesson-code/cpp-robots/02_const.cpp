#include <iostream>

constexpr double wall_start_cm = 100.0;
constexpr double stop_at_cm = 30.0;
constexpr double speed_cm_s = 20.0;
constexpr int period_ms = 20;
constexpr double dt_s = period_ms / 1000.0;          // ms to s
constexpr double step_cm = speed_cm_s * dt_s;        // cm/s times s
constexpr int trips = static_cast<int>((wall_start_cm - stop_at_cm) / step_cm);

int main() {
    std::cout << "one loop lasts " << dt_s << " s\n";
    std::cout << "the robot moves " << step_cm << " cm in it\n";
    std::cout << "about " << trips << " loops to the stopping point\n";

    double wrong_cm = speed_cm_s * period_ms;        // ms used as s
    std::cout << "with ms taken for s: " << wrong_cm << " cm per loop\n";
    return 0;
}
