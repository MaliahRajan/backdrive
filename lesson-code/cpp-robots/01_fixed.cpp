#include <array>
#include <iostream>
#include <vector>

int main() {
    // A vector grows while the program runs.
    std::vector<double> log_cm;
    int moves = 0;
    for (int i = 0; i < 1000; ++i) {
        auto before = log_cm.capacity();   // room it has now
        log_cm.push_back(100.0);           // add one reading at the end
        if (log_cm.capacity() != before) ++moves;
    }
    std::cout << "vector: got more room " << moves << " times\n";

    // An array has its size fixed before the program runs.
    std::array<double, 4> recent_cm{};     // four zeros
    for (int i = 0; i < 10; ++i) {
        recent_cm[i % 4] = 100.0 - 10 * i; // overwrite the oldest
    }
    std::cout << "array: last four readings:";
    for (double gap_cm : recent_cm) std::cout << " " << gap_cm;
    std::cout << "\n";
    std::cout << "array size is still " << recent_cm.size() << "\n";
    return 0;
}
