// Two ways to repeat every 20 ms, worked out on paper-time, not on a real clock.
#include <algorithm>
#include <iostream>

void simulate(bool deadline, int work_ms, bool slow_trip) {
    const int period_ms = 20;
    int now = 0, next = 0, last = 0;
    int shortest = 1000000, longest = 0;
    for (int k = 0; k < 100; ++k) {
        if (deadline) now = std::max(now, next);    // sleep until the deadline
        if (k > 0) {
            shortest = std::min(shortest, now - last);
            longest = std::max(longest, now - last);
        }
        last = now;
        now += (slow_trip && k == 10) ? 65 : work_ms;
        if (deadline) next += period_ms;
        else now += period_ms;                      // sleep for a whole period
    }
    if (deadline) now = std::max(now, next);
    std::cout << (deadline ? "until " : "for   ") << work_ms << " " << slow_trip << " total " << now
              << " gaps " << shortest << " to " << longest << "\n";
}

int main() {
    for (bool slow_trip : {false, true})
        for (bool deadline : {false, true})
            for (int work_ms : {0, 5, 15, 25})
                simulate(deadline, work_ms, slow_trip);
    return 0;
}
