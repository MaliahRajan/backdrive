# A model of where a container's files live. This is not Docker.
volume = []                          # kept by Docker, outside any container


def new_container(use_volume):
    own_layer = []                   # this container's own writable files
    return volume if use_volume else own_layer


for use_volume in [False, True]:
    print("with a volume" if use_volume else "without a volume")
    for number in [1, 2, 3]:
        log = new_container(use_volume)      # create
        log.append(f"run {number}")          # the program writes a line
        print(f"  container {number} sees {len(log)} line(s)")
        del log                              # remove the container
    print(f"  left in the volume afterwards: {len(volume)}")
