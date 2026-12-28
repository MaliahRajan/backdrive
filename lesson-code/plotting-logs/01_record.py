import csv

dt_s = 0.1          # time between readings, in seconds
speed_cm_s = 20     # the command sent to the motors
true_gap_cm = 100.0 # where the pretend robot really is

rows = []
for step in range(41):
    reading_cm = true_gap_cm
    if step == 12 or step == 21:     # the pretend sensor drops out twice
        reading_cm = 0
    if 0 < reading_cm <= 30:         # a believable reading, close enough: stop
        speed_cm_s = 0
    rows.append([round(step * dt_s, 1), reading_cm, speed_cm_s])
    true_gap_cm = true_gap_cm - speed_cm_s * dt_s
    true_gap_cm = round(true_gap_cm, 1)

with open("drive.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["t_s", "reading_cm", "speed_cm_s"])
    writer.writerows(rows)

print("rows written:", len(rows))
with open("drive.csv") as file:
    lines = file.read().splitlines()
for line in lines[:4] + ["..."] + lines[12:15]:
    print(line)
