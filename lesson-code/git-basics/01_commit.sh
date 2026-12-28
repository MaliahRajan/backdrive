# A throwaway folder, and settings that keep your own Git configuration out of it.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
work=$(mktemp -d) && cd "$work" || exit 1

git init -q -b main
git config user.name "Robot Learner"
git config user.email "learner@example.com"

echo 'SPEED_CM_S = 20' > drive.py
git status --short                  # ?? means Git is not tracking it yet
git add drive.py
git status --short                  # A means added, ready to commit
git commit -q -m "Drive at 20 cm/s"

echo 'SPEED_CM_S = 35' > drive.py
git status --short                  # M means modified
git diff | tail -n 3
git commit -q -a -m "Raise speed to 35 cm/s"
git log --format=%s
