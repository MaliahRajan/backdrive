import sys
import importlib

sys.dont_write_bytecode = True          # leave no cache files beside the programs
f = importlib.import_module("02_fuse")

log = f.drive()
print("setup                                   position cm   heading error deg")
for name, settings in [("honest: wheel turn sd 0.2", dict()),
                       ("too sure: wheel turn sd 0.002", dict(sd_wheel_w=0.002)),
                       ("fixes 1 s old, treated as new", dict(delay=1.0)),
                       ("fixes 2 s old, treated as new", dict(delay=2.0))]:
    cm, deg, _ = f.fuse(log, **settings)
    print(f"{name:39s} {cm:12.1f}   {deg:17.1f}")
