#include "uno.h"
// Light the LED while the button is pressed. Something is wrong with pin 2.
void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT);          // nothing holds the pin when the button is up
}

void loop() {
  digitalWrite(13, digitalRead(2) == LOW);
}
