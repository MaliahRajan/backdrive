import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO,
                    format="%(levelname)s %(message)s")

readings_cm = [44, 42, 0, 38, 36, 34, 32, 30]
logging.info("run started")
for step, reading_cm in enumerate(readings_cm):
    logging.debug("step %d reading %d cm", step, reading_cm)
    if reading_cm == 0:
        logging.warning("step %d: no echo, reading ignored", step)
    elif reading_cm <= 30:
        logging.info("step %d: wall at %d cm, stopping", step, reading_cm)
