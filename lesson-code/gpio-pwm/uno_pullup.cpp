#include "uno.h"
// Light the LED while the button is pressed.
void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);   // a resistor inside the chip holds the pin high
}

void loop() {
  digitalWrite(13, digitalRead(2) == LOW);
}
