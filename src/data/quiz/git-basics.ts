import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You create a new file, stop.py, and run git commit -a -m \"Add stop\". Nothing else is changed. What happens?", right: "No commit is made, because stop.py is not tracked yet", wrong: ["stop.py is committed", "An empty stop.py is committed", "Git deletes stop.py"], why: "-a stages changes to files Git already tracks. A new file needs git add." },
    { q: "In a diff, what does a line starting with - mean?", right: "That line is in the old version and not in the new one", wrong: ["The line is a comment", "The line was added", "The line contains a negative number"], why: "Minus marks removed lines and plus marks added ones." },
    { q: "You are on main and want the work from branch try in main. What do you run?", right: "git merge try", wrong: ["git switch try", "git branch main", "git restore try"], why: "Merge brings the named branch into the one you are on." },
    { q: "Which command can lose an edit that Git cannot bring back?", right: "git restore on a file with unstaged changes", wrong: ["git log", "git revert of a commit", "git restore --staged on a staged file"], why: "The edit existed only in the working folder, and restore overwrites it." },
  ],
  check: [
    { q: "What does git add do?", right: "Puts the current content of a file in the staging area", wrong: ["Saves a permanent version with a message", "Creates a new repository", "Sends the file to a server"], why: "Committing is the separate step that saves the version." },
    { q: "When does a merge conflict arise?", right: "When both sides changed the same lines differently", wrong: ["Whenever two branches both have commits", "When the code does not run", "When a branch has a long name"], why: "Git combines changes to separate places by itself." },
    { q: "What does git revert do?", right: "Adds a new commit that undoes an earlier one", wrong: ["Deletes the earlier commit from the history", "Throws away unstaged edits", "Moves you to another branch"], why: "The history keeps both, which is why it is safe for shared work." },
  ],
} satisfies LessonQuiz;
