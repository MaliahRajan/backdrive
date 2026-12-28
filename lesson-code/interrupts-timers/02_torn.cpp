#include <cstdint>
#include <iostream>

// A count shared with a handler. An 8-bit processor reads it one byte at a time.
std::uint16_t count = 255;

void handler() {          // a pulse arrives: add one
    count = count + 1;
}

int main() {
    std::uint16_t low = count & 0xFF;      // keep the lowest 8 bits (0xFF is eight ones)
    handler();                             // the interrupt lands right here
    std::uint16_t high = count >> 8;       // move down 8 places: the high byte

    std::cout << "before: 255\n";
    std::cout << "after:  " << count << "\n";
    std::cout << "read:   " << high * 256 + low << "\n";
    return 0;
}
