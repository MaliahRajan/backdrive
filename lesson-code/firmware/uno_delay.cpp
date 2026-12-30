#include "uno.h"
// Blink with delay(), and look at the button once a trip.
void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);   // the button pulls pin 2 low
  Serial.begin(9600);
  Serial.println("start");
}

void loop() {
  if (digitalRead(2) == LOW) Serial.println("pressed");
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
