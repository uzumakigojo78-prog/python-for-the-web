/* Module 7, lesson 3 glossary additions: Git and GitHub basics (m7-3). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'repository': {
    term: 'Repository (repo)',
    def: 'A project folder that Git keeps a history for. The history lives in a hidden .git folder inside it. A copy on GitHub is also called a repository.',
    where: 'm7-3'
  },
  'git commit': {
    term: 'Commit (Git)',
    def: 'A saved snapshot of the files you staged, with a message, an author, a date and a unique id. Commits form the history of a Git repository. (Not the same as a database commit.)',
    where: 'm7-3'
  },
  'staging area': {
    term: 'Staging area',
    def: 'Git\'s list of changes that will go into the next commit. git add puts changes on it; git commit saves everything on it as one snapshot.',
    where: 'm7-3'
  },
  'github': {
    term: 'GitHub',
    def: 'A website that stores copies of Git repositories online, so you can back them up, share them and work on them with other people. Git is the tool; GitHub is one place to keep a copy.',
    where: 'm7-3'
  },
  'commit hash': {
    term: 'Commit hash (commit id)',
    def: 'The unique id of a commit, a long string of letters and digits such as f4c5f2dc78.... Git usually shows only the first 7 characters.',
    where: 'm7-3'
  },
  'branch': {
    term: 'Branch',
    def: 'A named line of commits in a repository. You make a branch to try something without touching main, then merge it back when it works.',
    where: 'm7-3'
  },
  'merge': {
    term: 'Merge',
    def: 'To bring the commits of one branch into another, for example git merge shout while you are on main.',
    where: 'm7-3'
  },
  'remote': {
    term: 'Remote',
    def: 'Another copy of your repository that your computer knows by a short name, usually origin. Most often it is a repository on GitHub.',
    where: 'm7-3'
  },
  'push': {
    term: 'Push',
    def: 'To send your new commits from your computer to a remote, such as GitHub: git push.',
    where: 'm7-3'
  },
  'pull': {
    term: 'Pull',
    def: 'To fetch new commits from a remote and add them to your branch: git pull.',
    where: 'm7-3'
  },
  'clone': {
    term: 'Clone',
    def: 'To download a complete copy of a repository, with all its history, into a new folder: git clone <address>.',
    where: 'm7-3'
  },
  'readme': {
    term: 'README.md',
    def: 'A text file at the top of a project that says what it is and how to run it. GitHub shows it on the repository\'s front page. The .md means it is written in Markdown.',
    where: 'm7-3'
  },
  'personal access token': {
    term: 'Personal access token',
    def: 'A long, random password-like string that GitHub creates for you, used instead of your account password when a program (such as Git) signs in. Treat it like a password.',
    where: 'm7-3'
  },
  'git credential manager': {
    term: 'Git Credential Manager',
    def: 'A helper that comes with Git for Windows. When Git needs to sign in to GitHub, it opens a browser window for you to sign in, then stores the result safely so you are not asked every time.',
    where: 'm7-3'
  }
});
