#include "uno.h"
// Waits for a sensor to say it is ready (pin 4 low). No watchdog.
void setup() {
  pinMode(13, OUTPUT);
  pinMode(4, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("start");
}

void loop() {
  while (digitalRead(4) == HIGH) {}   // an unplugged sensor never says ready
  digitalWrite(13, !digitalRead(13));
  delay(250);
}
