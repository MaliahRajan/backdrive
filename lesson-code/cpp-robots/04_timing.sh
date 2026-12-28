d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra -pthread 04_timing.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
