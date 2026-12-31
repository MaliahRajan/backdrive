import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "You edit drive.py, run git add drive.py, edit it again and then commit. Which version is saved?", right: "The first edit, as it was when you added it", wrong: ["The second edit", "Both, as two commits", "Neither, and Git shows an error"], why: "git add copies the file as it is at that moment." },
    { q: "You are on main and want the work from branch try in main. What do you run?", right: "git merge try", wrong: ["git switch try", "git branch main", "git restore try"], why: "Merge brings the named branch into the one you are on." },
    { q: "Which command can lose an edit that Git cannot bring back?", right: "git restore on a file with unstaged changes", wrong: ["git log", "git revert of a commit", "git restore --staged on a staged file"], why: "The edit existed only in the working folder, and restore overwrites it." },
  ],
  check: [
    { q: "What does git add do?", right: "Puts the current content of a file in the staging area", wrong: ["Saves a permanent version with a message", "Creates a new repository", "Sends the file to a server"], why: "Committing is the separate step that saves the version." },
    { q: "When does a merge conflict arise?", right: "When both sides changed the same lines differently", wrong: ["Whenever two branches both have commits", "When the code does not run", "When a branch has a long name"], why: "Git combines changes to separate places by itself." },
    { q: "What does git revert do?", right: "Adds a new commit that undoes an earlier one", wrong: ["Deletes the earlier commit from the history", "Throws away unstaged edits", "Moves you to another branch"], why: "The history keeps both, which is why it is safe for shared work." },
  ],
} satisfies LessonQuiz;
