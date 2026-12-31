/** Parts a lesson can ask for, with shop pages that were opened and matched by title on 31 December 2026.
 *  No prices, no affiliate codes. Stock changes, so it is not stated. */
export type Shop = 'ElectronicsComp (India)' | 'Adafruit' | 'SparkFun' | 'Pololu';
export interface Part { name: string; for: string; links: [shop: Shop, url: string][] }
const ec = (path: string): [Shop, string] => ['ElectronicsComp (India)', `https://www.electronicscomp.com/${path}`];
const ada = (id: number): [Shop, string] => ['Adafruit', `https://www.adafruit.com/product/${id}`];

export const parts = {
  uno: { name: 'Arduino Uno R3 or compatible board', for: 'The computer. It runs your rule.', links: [ec('uno-r3-compatible-best-price-india'), ada(50)] },
  sonar: { name: 'HC-SR04 ultrasonic distance sensor', for: 'Measures how far away the wall is.', links: [ec('ultrasonic-distance-sensor-module-hc-sr04-india'), ada(3942), ['SparkFun', 'https://www.sparkfun.com/ultrasonic-distance-sensor-hc-sr04.html']] },
  l298n: { name: 'L298N dual motor driver module', for: 'Lets the small signals of the board switch the motor current, for two motors.', links: [ec('l298n-dual-h-bridge-dc-stepper-motor-driver-controller-module')] },
  drv8833: { name: 'DRV8833 dual motor driver board', for: 'A smaller driver for two low-voltage motors. It wastes less voltage than an L298N.', links: [['Pololu', 'https://www.pololu.com/product/2130']] },
  drv8871: { name: 'DRV8871 motor driver board', for: 'Drives one brushed motor both ways. Needs at least 6.5 V.', links: [ada(3190)] },
  chassis: { name: 'Two-wheel robot chassis kit', for: 'The body: two gear motors, wheels and a support wheel.', links: [ec('2-wheel-smart-car-chassis-kit-india')] },
  ttmotor: { name: 'TT gear motor, 3 to 6 V', for: 'A cheap geared motor to experiment with.', links: [ada(3777)] },
  micromotor: { name: 'Micro metal gear motor, 6 V', for: 'A small, strong geared motor.', links: [['Pololu', 'https://www.pololu.com/product/993']] },
  battery: { name: 'Holder for four AA cells, with a switch', for: 'Power for the motors.', links: [ada(830)] },
  breadboard: { name: 'Breadboard', for: 'Join wires without soldering.', links: [ada(239)] },
  jumpers: { name: 'Jumper wires', for: 'The connections.', links: [ada(758)] },
  meter: { name: 'Digital multimeter', for: 'Measures the voltage and current you have been calculating.', links: [ec('dt830d-digital-multimeter-price-india'), ada(2034)] },
  lidar: { name: '360° lidar, such as the Slamtec RPLIDAR A1', for: 'Measures distance all round. By far the most expensive part here.', links: [['ElectronicsComp (India)', 'https://www.electronicscomp.com/lidar-sensor'], ada(4010)] },
  encodermotor: { name: 'N20 gear motor with a magnetic encoder, 6 V', for: 'A small motor that also reports how far it has turned: the angle sensor a control loop needs.', links: [ada(4638)] },
  webcam: { name: 'USB webcam', for: 'The eye. A webcam you already own will do.', links: [ec('arducam-8mp-1080p-usb-camera-module-1-4-cmos-imx219-mini-uvc-usb20-webcam-with-microphone'), ada(5733)] },
  pizero: { name: 'Raspberry Pi Zero 2 W', for: 'The small computer that a Robot HAT sits on.', links: [ec('raspberry-pi-zero-2-w-india'), ada(5291)] },
} satisfies Record<string, Part>;
export type PartId = keyof typeof parts;
