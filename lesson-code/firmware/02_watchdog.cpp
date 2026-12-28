#include <iostream>

constexpr int timeout_ms = 500;    // the watchdog's patience

// The program hangs at 2000 ms. When does the motor stop?
int motor_stops_at(bool watchdog) {
    int fed_ms = 0;
    bool hung = false;
    for (int now_ms = 0; now_ms < 10000; ++now_ms) {
        if (now_ms == 2000) hung = true;
        if (!hung) fed_ms = now_ms;          // a healthy trip feeds the watchdog
        // The watchdog is hardware: it counts even when the program does not.
        if (watchdog && now_ms - fed_ms > timeout_ms) return now_ms;
    }
    return -1;                               // still running after 10 s
}

int main() {
    std::cout << "no watchdog:   " << motor_stops_at(false) << "\n";
    std::cout << "with watchdog: " << motor_stops_at(true) << "\n";
    return 0;
}
