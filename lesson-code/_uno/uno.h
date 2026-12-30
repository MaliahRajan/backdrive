// A short stand-in for the Arduino core, written for these lessons: the same names, for an Uno only.
#pragma once
#include <avr/interrupt.h>
#include <avr/io.h>
#include <avr/wdt.h>
#include <stdlib.h>
#include <util/atomic.h>
#include <util/delay.h>

#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define CHANGE 1
#define FALLING 2
#define RISING 3
#define A0 14
#define noInterrupts() cli()
#define interrupts() sei()

void setup();
void loop();

// Pins 0-7 are port D, 8-13 port B, A0-A5 (14-19) port C.
static volatile uint8_t *mode_reg(uint8_t p) { return p < 8 ? &DDRD : p < 14 ? &DDRB : &DDRC; }
static volatile uint8_t *out_reg(uint8_t p) { return p < 8 ? &PORTD : p < 14 ? &PORTB : &PORTC; }
static volatile uint8_t *in_reg(uint8_t p) { return p < 8 ? &PIND : p < 14 ? &PINB : &PINC; }
static uint8_t pin_bit(uint8_t p) { return 1 << (p < 8 ? p : p < 14 ? p - 8 : p - 14); }

void pinMode(uint8_t pin, uint8_t mode) {
  if (mode == OUTPUT) *mode_reg(pin) |= pin_bit(pin);
  else {
    *mode_reg(pin) &= ~pin_bit(pin);
    if (mode == INPUT_PULLUP) *out_reg(pin) |= pin_bit(pin);
    else *out_reg(pin) &= ~pin_bit(pin);
  }
}

static void pwm_off(uint8_t pin) {
  if (pin == 9) TCCR1A &= ~_BV(COM1A1);
  if (pin == 10) TCCR1A &= ~_BV(COM1B1);
}

void digitalWrite(uint8_t pin, uint8_t value) {
  pwm_off(pin);
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
    if (value) *out_reg(pin) |= pin_bit(pin);
    else *out_reg(pin) &= ~pin_bit(pin);
  }
}

int digitalRead(uint8_t pin) { return (*in_reg(pin) & pin_bit(pin)) ? HIGH : LOW; }

// PWM on pins 9 and 10 only (timer 1, about 490 times a second).
void analogWrite(uint8_t pin, int value) {
  pinMode(pin, OUTPUT);
  if (value <= 0) { digitalWrite(pin, LOW); return; }
  if (value >= 255) { digitalWrite(pin, HIGH); return; }
  TCCR1B = _BV(CS11) | _BV(CS10);
  TCCR1A |= _BV(WGM10) | (pin == 9 ? _BV(COM1A1) : _BV(COM1B1));
  if (pin == 9) OCR1A = value;
  else OCR1B = value;
}

int analogRead(uint8_t pin) {
  ADMUX = _BV(REFS0) | ((pin >= A0 ? pin - A0 : pin) & 7);
  ADCSRA = _BV(ADEN) | _BV(ADSC) | 7;
  while (ADCSRA & _BV(ADSC)) {}
  return ADC;
}

// Time, counted by timer 0: one overflow every 1.024 ms.
static volatile unsigned long ms_count = 0, overflows = 0;
static unsigned int ms_extra = 0;
ISR(TIMER0_OVF_vect) {
  ms_count++;
  ms_extra += 24;
  if (ms_extra >= 1000) { ms_extra -= 1000; ms_count++; }
  overflows++;
}

unsigned long millis() {
  unsigned long m;
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) { m = ms_count; }
  return m;
}

unsigned long micros() {
  unsigned long n;
  uint8_t t;
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
    n = overflows;
    t = TCNT0;
    if ((TIFR0 & _BV(TOV0)) && t < 255) n++;
  }
  return (n * 256 + t) * 4;
}

void delay(unsigned long ms) {
  unsigned long start = micros();
  while (ms > 0) {
    while (ms > 0 && micros() - start >= 1000) { ms--; start += 1000; }
  }
}

void delayMicroseconds(unsigned int us) {
  while (us--) _delay_us(1);
}

#define digitalPinToInterrupt(pin) ((pin) - 2)
static void (*handlers[2])() = { 0, 0 };
ISR(INT0_vect) { handlers[0](); }
ISR(INT1_vect) { handlers[1](); }
void attachInterrupt(uint8_t n, void (*handler)(), uint8_t when) {
  handlers[n] = handler;
  EICRA = (EICRA & ~(3 << (2 * n))) | (when << (2 * n));
  EIMSK |= 1 << n;
}

// Serial port with a 64-byte queue, so printing waits only when the queue is full.
static char tx_buf[64];
static volatile uint8_t tx_head = 0, tx_tail = 0;
ISR(USART_UDRE_vect) {
  UDR0 = tx_buf[tx_tail];
  tx_tail = (tx_tail + 1) % 64;
  if (tx_head == tx_tail) UCSR0B &= ~_BV(UDRIE0);
}

struct SerialPort {
  void begin(unsigned long baud) {
    UCSR0A = _BV(U2X0);
    UBRR0 = (F_CPU / 4 / baud - 1) / 2;
    UCSR0B = _BV(TXEN0);
  }
  void print(char c) {
    uint8_t next = (tx_head + 1) % 64;
    while (next == tx_tail) {}
    tx_buf[tx_head] = c;
    tx_head = next;
    UCSR0B |= _BV(UDRIE0);
  }
  void print(const char *s) { while (*s) print(*s++); }
  void print(long v) { char b[12]; print(ltoa(v, b, 10)); }
  void print(unsigned long v) { char b[11]; print(ultoa(v, b, 10)); }
  void print(int v) { print((long)v); }
  void print(unsigned int v) { print((unsigned long)v); }
  template <typename T> void println(T v) { print(v); print('\n'); }
};
static SerialPort Serial __attribute__((unused));

// I2C (the Arduino core calls this Wire). Each step gives up after a while, so a bad bus cannot hang it.
static void i2c_wait() { for (unsigned int i = 0; i < 20000 && !(TWCR & _BV(TWINT)); i++) {} }
void i2cBegin() { TWBR = 72; }  // 100 kHz
bool i2cStart(uint8_t address, bool read) {
  TWCR = _BV(TWINT) | _BV(TWSTA) | _BV(TWEN);
  i2c_wait();
  TWDR = (address << 1) | read;
  TWCR = _BV(TWINT) | _BV(TWEN);
  i2c_wait();
  uint8_t status = TWSR & 0xf8;
  return status == (read ? 0x40 : 0x18);  // did anything answer?
}
uint8_t i2cRead(bool more) {
  TWCR = _BV(TWINT) | _BV(TWEN) | (more ? _BV(TWEA) : 0);
  i2c_wait();
  return TWDR;
}
void i2cStop() {
  TWCR = _BV(TWINT) | _BV(TWSTO) | _BV(TWEN);
  for (unsigned int i = 0; i < 20000 && (TWCR & _BV(TWSTO)); i++) {}
}

int main() {
  MCUSR = 0;
  wdt_disable();
  TCCR0A = _BV(WGM01) | _BV(WGM00);
  TCCR0B = _BV(CS01) | _BV(CS00);
  TIMSK0 = _BV(TOIE0);
  sei();
  setup();
  for (;;) loop();
}
