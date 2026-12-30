#include "uno.h"
// The same, but the servo does not follow the knob. Why?
void setup() {
  pinMode(9, OUTPUT);
  TCCR1A = _BV(COM1A1) | _BV(WGM11);              // timer 1 makes the pulses on pin 9
  TCCR1B = _BV(WGM13) | _BV(WGM12) | _BV(CS11);
  ICR1 = 39999;                                   // one pulse every 20 ms
  Serial.begin(9600);
}

void loop() {
  long us = 1000 + analogRead(A0) * 1000L / 1023;
  OCR1A = us;
  Serial.print("asked ");
  Serial.print(us);
  Serial.println(" us");
  delay(100);
}
