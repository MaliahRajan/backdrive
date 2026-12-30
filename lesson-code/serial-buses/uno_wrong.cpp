#include "uno.h"
// Ask a temperature sensor on the I2C bus for one byte: the degrees.
const uint8_t ADDRESS = 0x49;

void setup() {
  Serial.begin(9600);
  i2cBegin();
}

void loop() {
  if (i2cStart(ADDRESS, true)) {       // true: we want to read
    int degrees = i2cRead(false);      // false: this is the last byte
    Serial.print("temp ");
    Serial.println(degrees);
  } else {
    Serial.println("no answer");       // nothing took that address
  }
  i2cStop();
  delay(500);
}
