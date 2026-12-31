// Drive forward, stop before the wall. For an Arduino Uno, an HC-SR04 and an L298N.
const int TRIG = 9, ECHO = 10, LEFT = 5, RIGHT = 6;
const int STOP_AT = 30;  // cm

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);                   // sense: time the echo
  int cm = us / 58;
  int power = (us > 0 && cm > STOP_AT) ? 150 : 0;         // think: no echo means stop
  analogWrite(LEFT, power);                               // act
  analogWrite(RIGHT, power);
  delay(60);
}
