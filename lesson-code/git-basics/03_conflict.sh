export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
work=$(mktemp -d) && cd "$work" || exit 1
git init -q -b main
git config user.name "Robot Learner"
git config user.email "learner@example.com"
echo 'SPEED_CM_S = 20' > drive.py
git add drive.py
git commit -q -m "Drive at 20 cm/s"

git switch -q -c faster
echo 'SPEED_CM_S = 35' > drive.py
git commit -q -a -m "Try 35"
git switch -q main
echo 'SPEED_CM_S = 10' > drive.py
git commit -q -a -m "Try 10"

git merge faster > /dev/null || echo "merge stopped: conflict"
cat drive.py
git merge --abort
echo "after abort:"
cat drive.py
