d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra -pthread 03_overflow.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
