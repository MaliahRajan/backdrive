#include "uno.h"
// The same wait, with a watchdog that resets the chip after one second of silence.
void setup() {
  pinMode(13, OUTPUT);
  pinMode(4, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("start");
  wdt_enable(WDTO_1S);
}

void loop() {
  while (digitalRead(4) == HIGH) {}   // not fed in here
  wdt_reset();                        // fed only after a healthy wait
  digitalWrite(13, !digitalRead(13));
  delay(250);
}
