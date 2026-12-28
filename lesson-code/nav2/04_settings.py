from _nav import navigate

print("radius  inflation  result            squares  scraped")
for radius in (5, 15, 30):
    for inflate in (False, True):
        r = navigate(radius=radius, inflate=inflate)
        print(f"{radius:6d}  {str(inflate):9s}  {r['log'][-1]:18s}{len(r['path']) - 1:7d}  {r['scraped']}")
