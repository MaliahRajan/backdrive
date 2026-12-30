#include "uno.h"
// The knob on A0 sets how much of the time pin 9 is on.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int duty = analogRead(A0) / 4;      // 0..1023 becomes 0..255
  analogWrite(9, duty);
  Serial.print("duty ");
  Serial.println(duty);
  delay(300);
}
