/** A one-line repository for the git-basics lab. tests/unit/tool-git.test.ts checks it against lesson-code/git-basics/. */
export type Action = 'set20' | 'set35' | 'set90' | 'add' | 'commit' | 'branch' | 'main' | 'try' | 'merge' | 'restore' | 'revert';
export type Branch = 'main' | 'try';
export interface Commit { id: number; speed: number; parents: number[]; on: Branch; revert?: boolean }

export function repo(history: Action[]) {
  const commits: Commit[] = [{ id: 0, speed: 20, parents: [], on: 'main' }];
  const tips: Partial<Record<Branch, number>> = { main: 0 };
  let head: Branch = 'main', working = 20, staged = 20;
  let note = 'One commit so far.', lost = false, merged = false;
  const tip = () => commits[tips[head]!]!;
  const dirty = () => working !== tip().speed || staged !== tip().speed;
  const make = (speed: number, parents: number[], revert?: boolean) => {
    const id = commits.length;
    commits.push({ id, speed, parents, on: head, revert });
    tips[head] = id;
  };
  const reaches = (from: number, to: number): boolean => from === to || commits[from]!.parents.some((p) => reaches(p, to));
  const ancestors = (from: number): number[] => [from, ...commits[from]!.parents.flatMap(ancestors)];
  const change = (to: Branch) => {
    const target = tips[to];
    if (target === undefined) note = `There is no branch called ${to} yet.`;
    else if (dirty() && commits[target]!.speed !== tip().speed) note = 'Git refuses: switching would overwrite your uncommitted change.';
    else {
      const keep = dirty();
      head = to;
      if (!keep) working = staged = tip().speed;
      note = `Now on ${to}.`;
    }
  };
  for (const a of history) {
    if (a.startsWith('set')) { working = Number(a.slice(3)); note = 'Edited the file. Git has not saved this.'; }
    else if (a === 'add') { staged = working; note = 'Staged the file as it is now.'; }
    else if (a === 'commit') {
      if (staged === tip().speed) note = 'Nothing to commit. Did you add the change?';
      else { make(staged, [tips[head]!]); note = 'Committed what was staged.'; }
    } else if (a === 'branch') {
      if (tips.try !== undefined) note = 'The branch try already exists.';
      else { tips.try = tips[head]; head = 'try'; note = 'Made the branch try and moved to it.'; }
    } else if (a === 'main' || a === 'try') change(a);
    else if (a === 'restore') {
      // As in Git, the file is copied back from the staging area.
      if (working === staged) note = 'Nothing to restore.';
      else { working = staged; lost = true; note = 'Restored. The unstaged edit is gone.'; }
    } else if (a === 'revert') {
      const c = tip();
      if (dirty()) note = 'Commit or restore your change before reverting.';
      else if (c.parents.length !== 1) note = 'This model cannot revert the first commit or a merge.';
      else {
        const before = commits[c.parents[0]!]!.speed;
        make(before, [c.id], true);
        working = staged = before;
        note = 'Made a new commit that undoes the last one.';
      }
    } else {
      const other = tips.try;
      if (head !== 'main') note = 'Switch to main first.';
      else if (other === undefined) note = 'There is no branch to merge.';
      else if (dirty()) note = 'Commit or restore your change before merging.';
      else if (reaches(tips.main!, other)) note = 'Already up to date.';
      else if (reaches(other, tips.main!)) { tips.main = other; working = staged = tip().speed; merged = true; note = 'Merged: main moved forward to try.'; }
      else {
        const seen = new Set(ancestors(other));
        const base = commits[Math.max(...ancestors(tips.main!).filter((id) => seen.has(id)))]!.speed;
        const ours = tip().speed, theirs = commits[other]!.speed;
        if (ours !== theirs && ours !== base && theirs !== base) note = 'Conflict: both branches changed the same line. Merge stopped and undone.';
        else {
          make(ours === base ? theirs : ours, [tips.main!, other]);
          working = staged = tip().speed;
          merged = true;
          note = 'Merged with a new commit that has two parents.';
        }
      }
    }
  }
  return { commits, tips, head, working, staged, note, lost, merged };
}
