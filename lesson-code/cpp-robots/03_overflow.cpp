#include <cstdint>
#include <iostream>

int main() {
    std::uint16_t clock_ms = 65530;   // 16 bits: 0 to 65535
    std::uint16_t start_ms = clock_ms;
    clock_ms += 10;                   // runs past the top
    std::cout << "clock now reads " << clock_ms << "\n";

    int plain = clock_ms - start_ms;  // worked out as int
    std::uint16_t elapsed = clock_ms - start_ms;  // kept in 16 bits
    std::cout << "difference as int:      " << plain << "\n";
    std::cout << "difference as uint16_t: " << elapsed << "\n";

    std::uint32_t top = 4294967295u;  // largest 32-bit unsigned
    std::cout << "32-bit microseconds wrap after " << top / 1000000 / 60 << " minutes\n";
    std::cout << "32-bit milliseconds wrap after " << top / 1000 / 3600 / 24 << " days\n";
    return 0;
}
