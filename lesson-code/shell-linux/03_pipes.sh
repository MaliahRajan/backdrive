work=$(mktemp -d) && cd "$work" || exit 1

cat > run.log <<'END'
INFO run started
WARNING no echo at step 12
INFO reading 56
WARNING no echo at step 21
INFO stopping at 30
END

echo "lines in the log:"
wc -l < run.log
echo "warnings:"
grep WARNING run.log
echo "how many warnings:"
grep WARNING run.log | wc -l
grep WARNING run.log > warnings.txt
echo "first line of warnings.txt:"
head -n 1 warnings.txt
