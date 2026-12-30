#include "uno.h"
// The same, but the volts are wrong. Why?
void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  int volts = raw * 5 / 1023;          // whole numbers only
  Serial.print(raw);
  Serial.print(" steps, ");
  Serial.print(volts);
  Serial.println(" V");
  delay(100);
}
