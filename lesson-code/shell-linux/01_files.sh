# Work in a new, empty folder so that nothing of yours is touched.
work=$(mktemp -d) && cd "$work" || exit 1
export LC_ALL=C                     # the same sorting order on every computer

mkdir robot robot/logs
cd robot
echo 'print("driving")' > drive.py
echo 'INFO run started' > logs/run1.log
touch notes.txt

echo "you are in: ${PWD##*/}"
ls
echo "--- logs:"
ls logs
cp drive.py drive_backup.py
mv notes.txt todo.txt
echo "--- after cp and mv:"
ls
