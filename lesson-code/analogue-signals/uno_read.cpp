#include "uno.h"
// Read the knob on A0, and print the converter's number and the voltage.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);            // 0 to 1023 for 0 to 5 V
  long mv = raw * 5000L / 1023;        // long, and multiply before dividing
  Serial.print(raw);
  Serial.print(" steps, ");
  Serial.print(mv);
  Serial.println(" mV");
  delay(100);
}
