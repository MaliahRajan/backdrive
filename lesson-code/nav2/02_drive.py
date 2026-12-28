from _nav import navigate

for box in ("none", "open"):
    r = navigate(box=box)
    print(f"box {box}: {len(r['path']) - 1} squares driven, scraped: {r['scraped']}")
    for line in r["log"]:
        print("   ", line)
