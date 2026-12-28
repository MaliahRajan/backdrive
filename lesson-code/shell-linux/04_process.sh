# Start a program that only waits, standing in for a robot program.
sleep 30 &
pid=$!                              # the number of the process just started

if kill -0 "$pid" 2>/dev/null; then
    echo "it is running"
fi
kill "$pid"                         # ask it to end
wait "$pid" 2>/dev/null
code=$?
echo "exit status: $code"
kill -0 "$pid" 2>/dev/null || echo "it has ended"
