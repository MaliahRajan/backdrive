#include "uno.h"
// Try every address and report who answers.
void setup() {
  Serial.begin(9600);
  i2cBegin();
}

void loop() {
  int found = 0;
  for (uint8_t address = 8; address < 120; address++) {
    if (i2cStart(address, false)) {
      char hex[3];
      Serial.print("found 0x");
      Serial.println(itoa(address, hex, 16));
      found++;
    }
    i2cStop();
  }
  if (found == 0) Serial.println("nothing found");
  delay(1000);
}
