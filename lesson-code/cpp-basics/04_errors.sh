# Compile a broken program and keep only the lines that say "error".
d=$(mktemp -d)
if LC_ALL=C g++ -std=c++17 -Wall -Wextra 04_oops.cpp -o "$d/oops" 2> "$d/log"; then
    echo "it compiled"
else
    grep "error" "$d/log"
    echo "no program was made"
fi
rm -r "$d"
