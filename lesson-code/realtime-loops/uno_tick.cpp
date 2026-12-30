#include "uno.h"
// A loop that should run every 10 ms. Three switches change what it prints.
unsigned long due = 0;
bool talk, long_line;

void setup() {
  pinMode(8, OUTPUT);
  pinMode(4, INPUT_PULLUP);       // switch: print on each tick
  pinMode(5, INPUT_PULLUP);       // switch: print a long line
  pinMode(6, INPUT_PULLUP);       // switch: use a fast serial port
  delayMicroseconds(10);
  talk = digitalRead(4) == LOW;
  long_line = digitalRead(5) == LOW;
  Serial.begin(digitalRead(6) == LOW ? 115200 : 9600);
  due = micros();
}

void loop() {
  if (micros() - due >= 10000) {
    due += 10000;
    PINB = _BV(0);                // flip pin 8: one tick
    if (talk) Serial.println(long_line ? "motor 1.00 sensor 2.00 battery 7.40 ok" : "ok");
  }
}
