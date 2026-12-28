#include <iostream>

// A pretend board. Time is a number that this program moves on itself.
constexpr int half_ms = 500;       // light on for this long, then off
constexpr int press_ms = 400;      // the button goes down here
constexpr int length_ms = 300;     // and stays down this long

bool button_down(int now_ms) {
    return now_ms >= press_ms && now_ms < press_ms + length_ms;
}

// Version 1: wait inside the loop. Returns when the press is seen, or -1.
int with_delay() {
    int now_ms = 0;
    while (now_ms < 3000) {
        if (button_down(now_ms)) return now_ms;
        now_ms += half_ms;         // light on, delay
        now_ms += half_ms;         // light off, delay
    }
    return -1;
}

// Version 2: never wait. Each trip asks the clock whether it is time.
int with_clock() {
    bool light = false;
    int changed_ms = 0;
    for (int now_ms = 0; now_ms < 3000; ++now_ms) {   // one trip per ms
        if (now_ms - changed_ms >= half_ms) {
            light = !light;
            changed_ms = now_ms;
        }
        if (button_down(now_ms)) return now_ms;
    }
    return -1;
}

int main() {
    std::cout << "button down from " << press_ms << " to " << press_ms + length_ms << " ms\n";
    std::cout << "with delay: seen at " << with_delay() << "\n";
    std::cout << "with clock: seen at " << with_clock() << "\n";
    return 0;
}
