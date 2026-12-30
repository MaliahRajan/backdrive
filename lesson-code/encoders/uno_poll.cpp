#include "uno.h"
// Count an encoder on pins 2 and 3 by looking every 2 ms.
long position = 0;
uint8_t last = 0;
unsigned long told = 0;
// Change in position for each pair (old state, new state).
const int8_t STEP[16] = { 0, 1, -1, 0, -1, 0, 0, 1, 1, 0, 0, -1, 0, -1, 1, 0 };

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  Serial.begin(115200);
}

void loop() {
  uint8_t now = (digitalRead(2) << 1) | digitalRead(3);
  position += STEP[(last << 2) | now];
  last = now;
  if (millis() - told >= 100) {
    told = millis();
    Serial.print("pos ");
    Serial.println(position);
  }
  delay(2);                     // other work
}
