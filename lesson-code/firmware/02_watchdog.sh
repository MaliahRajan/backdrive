d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra 02_watchdog.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
