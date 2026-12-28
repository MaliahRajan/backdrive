#include <chrono>
#include <iostream>
#include <thread>

int main() {
    using namespace std::chrono;
    constexpr milliseconds period{10};
    const auto start = steady_clock::now();
    auto next = start;
    for (int k = 0; k < 5; ++k) {
        // read sensors, decide, command motors
        next += period;
        std::this_thread::sleep_until(next);
    }
    const auto took = steady_clock::now() - start;
    std::cout << "5 trips took at least 50 ms: "
              << (took >= 5 * period ? "yes" : "no") << "\n";
    return 0;
}
