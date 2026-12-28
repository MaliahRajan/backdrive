export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
work=$(mktemp -d) && cd "$work" || exit 1
git init -q -b main
git config user.name "Robot Learner"
git config user.email "learner@example.com"
echo 'SPEED_CM_S = 20' > drive.py
git add drive.py
git commit -q -m "Drive at 20 cm/s"

git switch -q -c gentle-stop        # make a branch and move to it
echo 'SLOW_AT_CM = 50' > stop.py
git add stop.py
git commit -q -m "Slow down near the wall"
echo "on the branch:"
ls

git switch -q main
echo "back on main:"
ls

git merge -q gentle-stop
echo "after the merge:"
ls
git log --format=%s
