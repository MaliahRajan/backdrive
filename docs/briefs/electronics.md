# Electronics and power module brief

For someone who has never wired anything. Safety comes before the step it protects. Nothing is built or tried by the author: say so once.

1. `voltage-current`: charge, current, voltage, resistance; Ohm's law; series and parallel; the water picture and where it fails; why a short circuit is dangerous.
2. `power-batteries`: P = VI, energy in watt hours, capacity in amp hours, runtime estimate with losses, C rating, lithium cell care (charging, damage, fire).
3. `regulators`: linear against switching, efficiency, heat, dropout, brownout when motors start.
4. `power-safety`: fuses (what they protect: the wire), sizing, switches, emergency stop that cuts power without software, reverse polarity, a power-on checklist.
5. `robot-computers`, `gpio-pwm`, `analogue-signals`, `serial-buses`, `can-rs485`: choosing a computer, pins, sampling, buses.
6. `kicad`, `robot-hat` (exist as short drafts): boards and wiring the computer.

## Running example and notation
A small wheeled robot: a 3-cell lithium-ion battery, 11.1 V nominal, 2.2 Ah (example figures), two motors of up to 1.5 A each (example), a 5 V computer drawing up to 2 A (example). Symbols V, I, R, P, E. Invented parts are called examples.

## Sources
openstax.org University Physics vol 2 (chapters on current and circuits), docs.arduino.cc or raspberrypi.com only if they load, documentation on allowed hosts. Safety claims need a safety body or maker's page you fetched; otherwise say less.
