#include "uno.h"
// Blink by asking the clock, so the button is looked at on every trip.
unsigned long changed = 0;
bool light = false;
bool was_down = false;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("start");
}

void loop() {
  unsigned long now = millis();
  if (now - changed >= 500) {
    light = !light;
    digitalWrite(13, light);
    changed = now;
  }
  bool down = digitalRead(2) == LOW;
  if (down && !was_down) Serial.println("pressed");
  was_down = down;
}
