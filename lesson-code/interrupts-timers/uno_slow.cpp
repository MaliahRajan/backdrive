#include "uno.h"
// The same, but the handler takes far too long.
volatile unsigned int pulses = 0;

void count_pulse() {
  pulses = pulses + 1;
  PINB = _BV(4);                      // flip pin 12, to show that the handler ran
  delayMicroseconds(600);             // work that belongs in loop()
}

unsigned int last = 0;
unsigned long told = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(12, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), count_pulse, RISING);
  Serial.begin(115200);
}

void loop() {
  unsigned int copy;
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
    copy = pulses;
  }
  if (copy - last > 100) {            // the count cannot jump this far in one trip
    Serial.print("torn: ");
    Serial.print(last);
    Serial.print(" then ");
    Serial.println(copy);
  }
  last = copy;
  if (millis() - told >= 500) {
    told = millis();
    Serial.print("count ");
    Serial.println(copy);
  }
}
