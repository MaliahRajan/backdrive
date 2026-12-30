#include "uno.h"
// The same, with interrupts held back while the count is copied.
volatile unsigned int pulses = 0;

void count_pulse() {
  pulses = pulses + 1;
  PINB = _BV(4);                      // flip pin 12, to show that the handler ran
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
    copy = pulses;                    // nothing can change it in here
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
