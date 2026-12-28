# Programming module brief

For someone who has never programmed. Lessons in order (slug: scope). Do not teach another lesson's topic; name it in a sentence.

1. `python-basics`: running a program; values, names, int, float, str, bool; arithmetic; if/elif/else; for and while loops; print and f-strings; reading an error message.
2. `python-functions`: def, arguments, return, scope; lists, dictionaries, tuples; looping over them; importing a module; splitting a program into named pieces.
3. `python-numpy`: arrays, shape, dtype; element-wise arithmetic; indexing, slicing and masks; reductions and axis; broadcasting at a first level; why it beats a loop.
4. `plotting-logs`: recording values to CSV; matplotlib line plots with labelled axes; reading a plot to find a fault; logging levels.
5. `state-machines`: states, events, transitions; a table of allowed changes; timeouts; a fault state.
6. `shell-linux`: paths, files, processes, permissions, pipes; ssh in a sentence or two; what not to run with sudo.
7. `git-basics`: repository, commit, diff, log, branch, merge, undo safely.
8. `cpp-basics`: types, compile and run, functions, headers, references, errors the compiler finds.
9. `cpp-robots`: fixed-size data, no allocation in the loop, const, units, integer overflow, loop timing.
10. `containers`: image and container, Dockerfile, volumes, devices; labelled as not run if Docker is unavailable.

## Running example and notation
The wall robot of `what-is-a-robot`: starts 100 cm from a wall, moves at 20 cm/s, stops at 30 cm. Variable names say their unit (`gap_cm`, `speed_cm_s`, `dt_s`).

## Sources
docs.python.org (tutorial, library), numpy.org/doc, matplotlib in-repo help if the site is not reachable, git-scm.com, en.cppreference.com, docs.docker.com.
