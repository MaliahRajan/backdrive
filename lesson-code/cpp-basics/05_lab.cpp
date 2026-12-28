// The cases in the lab, run for real. Each line: type, how it is passed, trips, final gap.
#include <iostream>

void int_value(int gap_cm)       { gap_cm = gap_cm - 17.5; }
void int_ref(int& gap_cm)        { gap_cm = gap_cm - 17.5; }
void double_value(double gap_cm) { gap_cm = gap_cm - 17.5; }
void double_ref(double& gap_cm)  { gap_cm = gap_cm - 17.5; }

int main() {
    for (int trips = 1; trips <= 8; ++trips) {
        int a = 100, b = 100;
        double c = 100, d = 100;
        for (int i = 0; i < trips; ++i) {
            int_value(a);
            int_ref(b);
            double_value(c);
            double_ref(d);
        }
        std::cout << "int value " << trips << " " << a << "\n";
        std::cout << "int ref " << trips << " " << b << "\n";
        std::cout << "double value " << trips << " " << c << "\n";
        std::cout << "double ref " << trips << " " << d << "\n";
    }
    return 0;
}
