# Tests for the wall robot's deciding part. No robot needed.
import io
import unittest


def choose_speed(distance_cm):
    """Speed in cm/s for a given distance to the wall."""
    if distance_cm <= 30:
        return 0
    return 20


class StopRule(unittest.TestCase):
    def test_drives_when_far(self):
        self.assertEqual(choose_speed(80), 20)

    def test_stops_when_near(self):
        self.assertEqual(choose_speed(10), 0)

    def test_stops_exactly_at_the_mark(self):
        self.assertEqual(choose_speed(30), 0)


def run():
    tests = unittest.TestLoader().loadTestsFromTestCase(StopRule)
    result = unittest.TextTestRunner(stream=io.StringIO()).run(tests)
    print(f"ran {result.testsRun} tests, {len(result.failures)} failed")
    for test, _ in result.failures:
        print("  failed:", test.id().split(".")[-1])


run()
print("now with <= changed to < by mistake:")


def choose_speed(distance_cm):      # this replaces the function above
    if distance_cm < 30:
        return 0
    return 20


run()
