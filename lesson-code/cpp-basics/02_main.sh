d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra 02_main.cpp 02_wall.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
