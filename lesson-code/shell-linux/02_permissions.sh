work=$(mktemp -d) && cd "$work" || exit 1

printf '#!/bin/sh\necho "motors stay off in this demo"\n' > start.sh
chmod 644 start.sh                 # start from a known state
ls -l start.sh | cut -c1-10
./start.sh 2>/dev/null || echo "refused: no permission to execute"

chmod u+x start.sh                 # let the owner execute it
ls -l start.sh | cut -c1-10
./start.sh
