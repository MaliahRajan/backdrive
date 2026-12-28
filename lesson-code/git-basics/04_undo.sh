export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
work=$(mktemp -d) && cd "$work" || exit 1
git init -q -b main
git config user.name "Robot Learner"
git config user.email "learner@example.com"
echo 'SPEED_CM_S = 20' > drive.py
git add drive.py
git commit -q -m "Drive at 20 cm/s"

echo 'SPEED_CM_S = 999' > drive.py
git restore drive.py                # throws the uncommitted edit away
cat drive.py

echo 'SPEED_CM_S = 90' > drive.py
git commit -q -a -m "Drive at 90 cm/s"
git revert --no-edit HEAD > /dev/null   # a new commit that undoes the last one
cat drive.py
git log --format=%s
