"""Six steps that each work 95 times in 100: how often does the whole job work?"""
for steps in (1, 3, 6, 10):
    print(f"{steps:2} steps at 95%: {0.95 ** steps:.0%}")
print()
print("tries  if failures are unrelated  if 30% of failures always repeat")
fail = 0.2
repeat = 0.3 * fail          # this part of all jobs fails every time
for tries in (1, 2, 3, 5):
    free = 1 - fail ** tries
    stuck = 1 - repeat - (1 - repeat) * ((fail - repeat) / (1 - repeat)) ** tries
    print(f"{tries:5}  {free:25.1%}  {stuck:32.1%}")
