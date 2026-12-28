d=$(mktemp -d)
g++ -std=c++17 -Wall -Wextra 02_torn.cpp -o "$d/app" || exit 1
"$d/app"
rm -r "$d"
