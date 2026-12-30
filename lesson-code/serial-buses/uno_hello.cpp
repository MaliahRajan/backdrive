#include "uno.h"
// Say something twice a second at 9600 baud.
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("hello robot");
  delay(500);
}
