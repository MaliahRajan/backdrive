#include "uno.h"
// Count the same encoder with an interrupt on every edge.
volatile long position = 0;
volatile uint8_t last = 0;
unsigned long told = 0;
const int8_t STEP[16] = { 0, 1, -1, 0, -1, 0, 0, 1, 1, 0, 0, -1, 0, -1, 1, 0 };

void edge() {
  uint8_t now = (digitalRead(2) << 1) | digitalRead(3);
  position += STEP[(last << 2) | now];
  last = now;
}

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  attachInterrupt(digitalPinToInterrupt(2), edge, CHANGE);
  attachInterrupt(digitalPinToInterrupt(3), edge, CHANGE);
  Serial.begin(115200);
}

void loop() {
  if (millis() - told >= 100) {
    told = millis();
    long copy;
    ATOMIC_BLOCK(ATOMIC_RESTORESTATE) { copy = position; }
    Serial.print("pos ");
    Serial.println(copy);
  }
  delay(2);                     // the same other work
}
