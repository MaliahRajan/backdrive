d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra 01_blink.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
