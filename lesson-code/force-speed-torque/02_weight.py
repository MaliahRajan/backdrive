# Mass is how much stuff. Weight is how hard the Earth pulls on it.
G = 9.81   # newtons of pull on each kilogram

for thing, mass in [("apple", 0.1), ("cup of water", 0.5), ("small robot", 2.0)]:
    print(f"{thing:13s} {mass:4.1f} kg  weighs {mass * G:5.2f} N")
