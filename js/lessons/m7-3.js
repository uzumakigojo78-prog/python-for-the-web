/* Module 7, lesson 3: Git and GitHub basics. Done on the learner's own computer (there is no Git in the browser). */
window.LESSONS = window.LESSONS || {};

/* The lesson's own diagram: the places a change travels through in Git. Registered here, beside the
   lesson that uses it, in the same { alt, caption, svg } format as js/diagrams.js. */
if (window.Diagrams) {
  window.Diagrams['git-areas'] = () => ({
    alt: 'Diagram: four boxes in a row. Working folder, your files as they are now. An arrow labelled git add leads to the staging area, the next snapshot being prepared. An arrow labelled git commit leads to the repository, the .git folder with every saved snapshot. An arrow labelled git push leads to GitHub, a copy online; an arrow labelled git pull comes back. Below, the same row as a photo album: the scene, the viewfinder, the album, a copy of the album online.',
    caption: 'A change travels from left to right. **git add** puts it on the staging area, **git commit** saves the staged changes as one snapshot in the repository, and **git push** sends new snapshots to GitHub. **git pull** brings snapshots back. Bottom row: the photo album version.',
    svg: `<svg viewBox="0 0 775 290" role="img" aria-label="The places a change travels through in Git"><defs><marker id="ga-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker></defs>
      <rect x="10" y="30" width="125" height="110" rx="10" class="dg-box"/><text x="72" y="64" class="dg-text" text-anchor="middle">Working folder</text><text x="72" y="88" class="dg-small" text-anchor="middle">your files,</text><text x="72" y="104" class="dg-small" text-anchor="middle">as they are now</text>
      <rect x="220" y="30" width="125" height="110" rx="10" class="dg-box"/><text x="282" y="64" class="dg-text" text-anchor="middle">Staging area</text><text x="282" y="88" class="dg-small" text-anchor="middle">the next snapshot,</text><text x="282" y="104" class="dg-small" text-anchor="middle">being prepared</text>
      <rect x="430" y="30" width="125" height="110" rx="10" class="dg-box"/><text x="492" y="64" class="dg-text" text-anchor="middle">Repository</text><text x="492" y="88" class="dg-small" text-anchor="middle">.git folder: every</text><text x="492" y="104" class="dg-small" text-anchor="middle">saved snapshot</text>
      <rect x="640" y="30" width="125" height="110" rx="10" class="dg-hl"/><text x="702" y="64" class="dg-text" text-anchor="middle">GitHub</text><text x="702" y="88" class="dg-small" text-anchor="middle">a copy online</text><text x="702" y="104" class="dg-small" text-anchor="middle">(a remote)</text>
      <path d="M138 70 L216 70" class="dg-line" marker-end="url(#ga-a)"/><text x="177" y="60" class="dg-code" text-anchor="middle">git add</text>
      <path d="M348 70 L426 70" class="dg-line" marker-end="url(#ga-a)"/><text x="387" y="60" class="dg-code" text-anchor="middle">git commit</text>
      <path d="M558 70 L636 70" class="dg-line" marker-end="url(#ga-a)"/><text x="597" y="60" class="dg-code" text-anchor="middle">git push</text>
      <path d="M636 118 L558 118" class="dg-line" marker-end="url(#ga-a)"/><text x="597" y="136" class="dg-code" text-anchor="middle">git pull</text>
      <text x="282" y="168" class="dg-small" text-anchor="middle">on your computer</text><text x="702" y="168" class="dg-small" text-anchor="middle">on the internet</text>
      <line x1="10" y1="185" x2="765" y2="185" class="dg-dash"/>
      <rect x="10" y="200" width="125" height="70" rx="10" class="dg-box"/><text x="72" y="232" class="dg-text" text-anchor="middle">🖼️ The scene</text><text x="72" y="254" class="dg-small" text-anchor="middle">what is there</text>
      <rect x="220" y="200" width="125" height="70" rx="10" class="dg-box"/><text x="282" y="232" class="dg-text" text-anchor="middle">🔲 Viewfinder</text><text x="282" y="254" class="dg-small" text-anchor="middle">what you frame</text>
      <rect x="430" y="200" width="125" height="70" rx="10" class="dg-box"/><text x="492" y="232" class="dg-text" text-anchor="middle">📸 The album</text><text x="492" y="254" class="dg-small" text-anchor="middle">photos + captions</text>
      <rect x="640" y="200" width="125" height="70" rx="10" class="dg-hl"/><text x="702" y="232" class="dg-text" text-anchor="middle">☁️ Album copy</text><text x="702" y="254" class="dg-small" text-anchor="middle">kept online</text>
    </svg>`
  });
}

window.LESSONS['m7-3'] = {
  id: 'm7-3',
  minutes: 100,
  goal: [
    'explain what problem Git solves, and the difference between Git and GitHub',
    'install Git and set your name, a private commit email address and the default branch `main`',
    'use the everyday loop: `git init`, `git status`, `git add`, `git commit -m`, `git log --oneline` and `git diff`, and predict what `git status` will say',
    'keep the virtual environment, databases and secrets out of Git with `.gitignore`, and share `requirements.txt` instead',
    'undo safely with `git restore` and `git revert`, and know which commands can lose work',
    'make a branch, commit on it and merge it back',
    'put a project on GitHub with `git remote add` and `git push`, and get it back with `git clone` and `git pull`'
  ],
  analogy: {
    icon: '📸',
    md: `Think of a **photo album** for your project.

- The **scene** in front of you is your project folder, as it is right now. It keeps changing while you work.
- Before you take a photo, you decide what goes into the frame: you look through the **viewfinder**. In Git, that is the **[[staging area]]**: you choose which changes go into the next picture.
- You press the shutter. The photo goes into the album with a **caption** and a date. In Git, that is a **[[commit|git commit]]**: a saved snapshot with a message.
- The **album** is the **[[repository]]**: every snapshot, in order, forever. You can always open an old page and see exactly how the project looked that day.
- A **copy of the album** kept online, at a friend's house, survives if your laptop is lost, and other people can look at it. That is **[[GitHub|github]]**.

You never paste over old photos. You add new ones. That is why Git makes it safe to try things: the old pages are still in the album.`
  },
  explain: `:::note This lesson happens on your own computer
There is no Git inside this web page. Every command in this lesson is typed in the [[terminal]] on **your own computer**, in the same way as the commands in Module 1. Keep a terminal and VS Code open next to this page. The outputs shown here are real runs; your [[commit ids|commit hash]] and dates will be different.
:::

### The problem Git solves

Without a tool, people keep old versions of their work like this:

\`\`\`text
app.py
app-old.py
app-final.py
app-final-2.py
app-final-2-really-final.py
app-final-2-really-final-WORKS.py
\`\`\`

Which one is the newest? What changed between \`final-2\` and \`really-final\`? Which change broke the login? Nobody knows. And when two people edit the same project, it gets worse.

**[[Git|git]]** is a program that solves this. It keeps **one** copy of each file in your folder, and a **history** of saved snapshots beside it. For every snapshot it remembers **what** changed, **who** changed it, **when**, and **why** (you write the why in a short message). You can compare any two snapshots, and you can go back.

### Git and GitHub are two different things

People mix these up all the time.

| | Git | GitHub |
|---|---|---|
| What it is | a **program** on your computer | a **website** (a company's service) |
| Needs the internet? | no | yes |
| What it does | saves snapshots of your project in a hidden \`.git\` folder | stores a **copy** of your repository online, to back it up, share it, and work on it with others |
| Cost | free, open source | free account, with paid plans |

You can use Git for years without GitHub. GitHub is one place to keep a copy; GitLab and Bitbucket are others. In this course you use both: Git on your computer, and GitHub as the online copy that lesson [7.5](#/lesson/m7-5) deploys from.

### Three words you need

- **[[Repository|repository]]** (or **repo**): a project folder that Git keeps a history for. \`git init\` turns an ordinary folder into a repository by creating a hidden \`.git\` folder inside it. That \`.git\` folder **is** the album. Never edit or delete it by hand.
- **[[Commit|git commit]]**: one saved snapshot, with a message. Every commit has an id, a [[commit hash]], such as \`f4c5f2d\`. (A database also has a "commit", from lesson [5.3](#/lesson/m5-3). Same word, different idea: there it means "save these changes in the database".)
- **[[Staging area]]**: the list of changes that will go into the **next** commit. You put changes there with \`git add\`.

Why have a staging area at all? Because you often change several things at once, and they belong in **different** snapshots. You fixed a typo in the page **and** started a new feature that does not work yet. You stage only the typo fix and commit it with the message "Fix typo on home page". The half-finished feature waits for a later commit. Each commit stays small and tells one story.

So a change travels through three places on your computer, and a fourth online:`,
  diagram: 'git-areas',
  sections: [
    {
      h: 'Install Git',
      md: `First check whether Git is already there. Open a terminal and type:

\`\`\`terminal
$ git --version
git version 2.56.1.windows.1
\`\`\`

If you see a version number (yours may be different, and on macOS or Linux it has no \`.windows\` part), Git is installed and you can skip to the next section. If you see an error such as \`git: command not found\` or \`The term 'git' is not recognized\`, install it. The official instructions are on [git-scm.com/install](https://git-scm.com/install/). Installers change often, so check that page if a screen looks different from the description here.`,
      tabs: [
        { label: 'Windows', md: `1. Go to [git-scm.com/install/windows](https://git-scm.com/install/windows) and download the installer for **Git for Windows** ("Click here to download"). Most computers need the **x64** setup; a few newer laptops need **ARM64**.
2. Run the installer. It asks many questions. The suggested answers are fine, with one exception worth changing:
   - On the page **Adjusting the name of the initial branch in new repositories**, choose **Override the default branch name for new repositories** and keep \`main\`. (If you miss this, no problem: the next section sets it anyway.)
   - On the page about the **default editor**, you may pick **Visual Studio Code** instead of Vim. Git opens this editor when it needs you to type a longer message.
3. Close **all** terminal windows, open a new one, and run \`git --version\` again.

Git for Windows also installs **[[Git Credential Manager|git credential manager]]**, which later lets you sign in to GitHub through your browser.

If you prefer the command line, the same page lists \`winget install --id Git.Git -e --source winget\`. It notes that this package is not maintained by the Git for Windows project, so it can lag behind the official installer.` },
        { label: 'macOS', md: `Two common ways (see [git-scm.com/install/mac](https://git-scm.com/install/mac)):

- **Apple's command line tools** (no extra software): run \`xcode-select --install\` and click **Install** in the window that appears. Many Macs show this window by themselves the first time you type \`git\`.
- **[[Homebrew|homebrew]]** (from Module 1), which gives a newer version: \`brew install git\`.

Then open a new terminal window and run \`git --version\`.` },
        { label: 'Linux', md: `Use your distribution's [[package manager]] (see [git-scm.com/install/linux](https://git-scm.com/install/linux)):

- Debian and Ubuntu: \`sudo apt-get install git\`
- Fedora: \`sudo dnf install git\`

Then run \`git --version\`.` }
      ]
    },
    {
      h: 'Tell Git who you are (once per computer)',
      md: `Every commit records an **author**: a name and an email address. Git does not know yours yet, so you tell it once. These commands work the same on Windows, macOS and Linux:

\`\`\`terminal
$ git config --global user.name "Sam Rivera"
$ git config --global user.email "12345678+sam-rivera@users.noreply.github.com"
$ git config --global init.defaultBranch main
$ git config --global pull.rebase false
$ git config --global --list
user.name=Sam Rivera
user.email=12345678+sam-rivera@users.noreply.github.com
init.defaultbranch=main
pull.rebase=false
\`\`\`

Line by line:

- \`git config\` changes Git's settings. The [[flag]] \`--global\` means "for every repository of my user account on this computer". Without \`--global\`, the setting applies only to the repository you are standing in.
- \`user.name\` is the name shown on your commits. Use your real name or a nickname; it is public on GitHub.
- \`user.email\` is the email shown on your commits. **Read the warning below before you choose it.**
- \`init.defaultBranch main\` makes new repositories start with a [[branch]] called \`main\`, which is what GitHub uses. Without it, some Git versions still call the first branch \`master\` and print a long hint about it.
- \`pull.rebase false\` tells \`git pull\` to **merge** when your copy and GitHub's copy both have new commits. Git for Windows already does this; on macOS and Linux, Git otherwise stops and asks you to choose (you will see that message in Common mistakes).
- \`--list\` shows what is set now, so you can check your typing.

:::warn Your commit email becomes public
Every commit carries the email address, and anyone who can see your repository can read it. Spammers collect them. GitHub gives every account a **private no-reply address** for exactly this reason. After you create your GitHub account (later in this lesson), open **Settings**, then **Emails** (in the **Access** part of the sidebar), and turn on **Keep my email addresses private**. The page then shows your address, in the form \`ID+USERNAME@users.noreply.github.com\` (\`ID\` is a number). Copy **your own** address into \`git config --global user.email\`. The address in the example above is made up.

Until you have it, you may set any address and change it later; the new address applies to new commits only.
:::

:::tip An editor for longer messages
If you ever type \`git commit\` without \`-m "message"\`, Git opens an editor and waits for you to write the message and **close** the editor. If that editor is Vim (a terminal editor) and you are stuck in it, press **Esc**, type \`:q!\` and press **Enter** to leave without committing. To use VS Code instead, run \`git config --global core.editor "code --wait"\` (\`--wait\` makes Git wait until you close the tab).
:::`
    },
    {
      h: 'The everyday loop',
      md: `Almost all of your Git work is the same short loop. The full, annotated session is in **The code** below; type it along in a practice folder.

| Command | What it does | When |
|---|---|---|
| \`git init\` | turns the current folder into a repository (creates \`.git\`) | once per project |
| \`git status\` | says what changed and what is staged | all the time; it is always safe |
| \`git add <file>\` | puts the changes of that file on the staging area | before each commit |
| \`git add .\` | stages **every** change in this folder and below (\`.\` means "here") | only when \`.gitignore\` is in place |
| \`git commit -m "message"\` | saves the staged changes as one snapshot with that message | when one small step works |
| \`git log --oneline\` | lists the commits, newest first, one per line | to see the history |
| \`git diff\` | shows the changes that are **not staged yet**, line by line | before \`git add\`, to check your work |
| \`git diff --staged\` | shows the changes that **are** staged | before \`git commit\` |

### Reading \`git status\`

\`git status\` sorts every file into one of these groups. Learn to read them; they tell you exactly where each change is in the diagram above.

- **Untracked files**: new files Git has never saved. Git ignores them until you \`git add\` them.
- **Changes not staged for commit**: files Git knows, changed since the last commit, not added yet.
- **Changes to be committed**: on the staging area. The next \`git commit\` saves exactly these.
- **nothing to commit, working tree clean**: every change is saved in a commit. (The *working tree* is your project folder.)

Git also prints hints in brackets, such as \`(use "git add <file>..." to include in what will be committed)\`. Read them: they are often the answer to "what now?".

### Good commit messages

A commit message is a note to a future reader, often you in three months. Write it as a short **command** that completes the sentence "If applied, this commit will ...":

| Weak | Better |
|---|---|
| \`stuff\` | \`Add delete button to task list\` |
| \`fixed it\` | \`Fix crash when the title is empty\` |
| \`changes\` | \`Move database settings into config\` |
| \`final version\` | \`Show the date under each post\` |

Keep the first line under about 50 characters. Commit **often**: every time one small step works. Small commits are easy to understand, and easy to undo.`
    },
    {
      h: 'What must never be committed: .gitignore',
      md: `Some files must **never** go into a repository. Once a file is in a commit, it is in the history, and a copy on GitHub may be public.

| Never commit | Why |
|---|---|
| \`.venv/\` (the [[virtual environment]]) | thousands of files built for **your** computer. They do not work elsewhere, and \`requirements.txt\` rebuilds them in a minute. |
| \`__pycache__/\` | Python's cache of compiled files. Python remakes it whenever it needs it. |
| \`*.db\` and \`instance/\` | the [[database]] is **data**, not code. It may hold users' details, and your test data would overwrite the real data on a server. (Lesson [5.3](#/lesson/m5-3) promised this rule.) |
| \`.env\` and any file with secrets | passwords, [[secret keys|secret key]], API keys. Anyone who reads the repository could use them. |

A **[[.gitignore|gitignore]]** file is a plain text file named \`.gitignore\` (with the dot, no other extension) in the top folder of the project. Each line is a pattern for files Git should pretend not to see:

\`\`\`text
# Virtual environment: rebuilt from requirements.txt
.venv/

# Python's cache of compiled files
__pycache__/

# Databases and Flask's instance folder: data, not code
instance/
*.db

# Secrets: environment files never go into Git
.env
\`\`\`

- A line ending in \`/\` matches a **folder** with that name, anywhere in the project.
- \`*\` means "any characters", so \`*.db\` matches \`todo.db\`, \`blog.db\` and every other file ending in \`.db\`.
- Lines starting with \`#\` are comments.

Create \`.gitignore\` **first**, before your first \`git add\`. It only hides files that are not in a commit yet. A file that was already committed stays tracked until you remove it from Git (see Common mistakes).

To check, run \`git status --ignored\`. It lists what Git is ignoring:

\`\`\`terminal
$ git status --ignored
On branch main
Ignored files:
  (use "git add -f <file>..." to include in what will be committed)
	.venv/
	__pycache__/

nothing to commit, working tree clean
\`\`\`

:::note A small helper from Python itself
Since Python 3.13, \`python -m venv .venv\` puts its own tiny \`.gitignore\` inside \`.venv\`, so Git skips the folder even without your file. Python 3.12 does not, and other tools do not either. Keep \`.venv/\` in your \`.gitignore\` anyway: it works everywhere and tells readers what you meant.
:::

### requirements.txt: the shopping list instead of the shopping

You do not commit \`.venv\`, so how does someone else (or a server in lesson [7.5](#/lesson/m7-5)) get the same packages? With [[requirements.txt]], from lesson [1.6](#/lesson/m1-6): a short list of package names and versions. It **is** committed.

There are two ways to write it:

- **With \`pip freeze\`**, inside the activated virtual environment: it lists every installed package with its exact version.
- **By hand**: write only the packages you installed yourself, one per line, such as \`Flask==3.1.3\`. pip installs their helpers automatically.

This is what \`pip freeze\` gives for a virtual environment where only Flask was installed:

\`\`\`text
blinker==1.9.0
click==8.5.1
Flask==3.1.3
itsdangerous==2.2.0
Jinja2==3.1.6
MarkupSafe==3.0.4
Werkzeug==3.1.9
\`\`\`

\`==\` pins an exact version, so every computer installs the same thing. That is good for an app you deploy.`,
      tabs: [
        { label: 'Windows PowerShell', md: `\`\`\`terminal
(.venv) $ pip freeze | Out-File -Encoding ascii requirements.txt
\`\`\`

Why not \`pip freeze > requirements.txt\`? In **Windows PowerShell 5.1** (the one built into Windows), \`>\` saves the file as UTF-16, a text format that Git treats as a **binary** file: \`git diff\` then shows \`Bin\` instead of the lines. pip can still read it, but GitHub and Git cannot show it properly. \`Out-File -Encoding ascii\` saves plain text. (PowerShell 7 saves plain UTF-8 with \`>\`, so either command works there.) In Command Prompt (cmd), \`>\` is fine.` },
        { label: 'macOS & Linux', md: `\`\`\`terminal
(.venv) $ pip freeze > requirements.txt
\`\`\`

\`>\` sends the list into the file instead of the screen ([[redirection]], from Module 1).` }
      ]
    },
    {
      h: 'If a secret was committed',
      md: `It happens to experienced developers too. You committed \`.env\`, or a password typed into \`app.py\`. Then you noticed, removed the file and committed again. **The secret is still there.** Every old commit is kept, and anyone with the repository can open it. This is a real run:

\`\`\`terminal
$ git log --oneline
f76ef0b Stop tracking .env
46f5033 Add app
$ git show HEAD~1:.env
SECRET_KEY=3f9a1c0d2b7e4f6a
\`\`\`

(\`git show HEAD~1:.env\` means "show the file \`.env\` as it was one commit before the newest one". \`HEAD\` is Git's name for the commit you are on.)

So the order of the fix matters:

1. **Replace the secret first.** Treat it as known to everyone. Make a new secret key, change the password, or create a new API key and delete the old one on the service's website. Once the old secret no longer works, the copy in the history is harmless.
2. Stop tracking the file and keep it out from now on: \`git rm --cached .env\` (removes it from Git, keeps the file on your disk), add \`.env\` to \`.gitignore\`, and commit.
3. Only if the old value **cannot** be changed: rewriting history is possible with special tools, but it is an advanced, risky job, and copies that others already downloaded stay out there. GitHub's guide is [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

The best fix is not to commit secrets at all: keep them in [[environment variables|environment variable]], which lesson [7.4](#/lesson/m7-4) sets up.`
    },
    {
      h: 'Undoing safely',
      md: `Git makes undoing safe, if you pick the right command. These are real runs in the practice repository from **The code**. (The commit "Shout the greeting" in the third example is the one you make in the next section, about branches.)

### Throw away a change you have not staged: \`git restore <file>\`

\`\`\`terminal
$ git status --short
 M greet.py
$ git restore greet.py
\`\`\`

(\`--short\` prints one line per file; \` M\` means "modified, not staged".) \`git restore greet.py\` puts the file back as it was in the last commit. **Careful:** the changes you throw away were never in a commit, so Git cannot bring them back. Check with \`git diff\` first.

### Take a file off the staging area: \`git restore --staged <file>\`

\`\`\`terminal
$ git add greet.py
$ git restore --staged greet.py
$ git status --short
 M greet.py
\`\`\`

This only **unstages**: your edits stay in the file, nothing is lost. Use it when you added a file by mistake.

### Undo a commit that is already saved: \`git revert\`

\`\`\`terminal
$ git revert --no-edit HEAD
[main d680097] Revert "Shout the greeting"
 Date: Mon Dec 21 17:44:40 2026 -0500
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git log --oneline
d680097 Revert "Shout the greeting"
5759a0a Shout the greeting
f4c5f2d Ask for the user's name
7734ae1 Add greeting script
\`\`\`

\`git revert\` does **not** delete anything. It makes a **new** commit that does the opposite of the old one. The history stays honest, and it is safe even after you pushed to GitHub. \`HEAD\` means the newest commit; to undo an older one, use its id from \`git log --oneline\`, for example \`git revert --no-edit 5759a0a\`. Without \`--no-edit\`, Git opens your editor so you can change the message.

### Commands that can lose work

You will find these in answers on the internet. They are real tools, but each one can destroy work that is not saved anywhere else. Do not use them until you understand exactly what they do.

| Command | What it can destroy |
|---|---|
| \`git reset --hard\` | every uncommitted change in every file, at once |
| \`git restore <file>\` / \`git checkout -- <file>\` | the uncommitted changes in that file |
| \`git clean -f\` | untracked files: files you never committed are deleted from disk |
| \`git push --force\` | commits on GitHub that you do not have, for example a teammate's work |
| deleting the \`.git\` folder | the whole history |

A simple habit protects you: **commit before you experiment.** A committed snapshot can almost always be found again.`
    },
    {
      h: 'Branches, the short version',
      md: `A **[[branch]]** is a separate line of commits. \`main\` is the branch you have been on all along. When you want to try something that might not work, you make a branch, commit there, and \`main\` stays untouched. If the idea works, you **[[merge]]** it into \`main\`. If not, you switch back and delete the branch.

A real run in the practice repository:

\`\`\`terminal
$ git switch -c shout
Switched to a new branch 'shout'
$ git commit -am "Shout the greeting"
[shout 5759a0a] Shout the greeting
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git switch main
Switched to branch 'main'
$ git merge shout
Updating f4c5f2d..5759a0a
Fast-forward
 greet.py | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
$ git branch -d shout
Deleted branch shout (was 5759a0a).
\`\`\`

- \`git switch -c shout\` creates (\`-c\`) a branch named \`shout\` and moves you onto it. Between the first two commands, \`greet.py\` was edited to print the greeting in capital letters.
- \`git commit -am "..."\`: \`-a\` stages every change to files Git **already tracks**, then commits. It is a shortcut for \`git add\` plus \`git commit\`. It never adds new, untracked files.
- \`git switch main\` goes back. Look at \`greet.py\` in VS Code now: the capital letters are gone, because \`main\` does not have that commit yet.
- \`git merge shout\` brings the branch's commits into \`main\`. **Fast-forward** means \`main\` had no new commits of its own, so Git only moved \`main\` forward.
- \`git branch -d shout\` deletes the branch name. The commit stays in \`main\`.

If both branches changed the **same lines**, Git cannot choose and reports a *merge conflict*. VS Code then shows both versions and buttons to pick one. For now, keep branches short and merge them soon, and conflicts stay rare.`
    },
    {
      h: 'GitHub: your repository online',
      md: `### 1. Create an account

Go to [github.com/signup](https://github.com/signup) and follow the steps; GitHub asks you to verify your email address. GitHub strongly recommends turning on **two-factor authentication** afterwards (a second check, such as a code from an app on your phone). Then set up the private email address from the warning earlier in this lesson. The official guide: [Creating an account on GitHub](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github).

### 2. Create an empty repository

1. In the upper-right corner of any GitHub page, click the **+** icon, then **New repository**.
2. **Owner**: your account. **Repository name**: for example \`km-converter\` (letters, digits, \`-\`, \`_\` and \`.\`). **Description** is optional.
3. Choose **Public** (anyone on the internet can see the code) or **Private** (only you and people you invite). Public is normal for learning projects and portfolios; that is one more reason never to commit secrets. Both work for lesson [7.5](#/lesson/m7-5).
4. **Leave the README, .gitignore and license options empty.** Your project already has these files. If GitHub creates its own, the repository on GitHub has a commit your computer does not have, and your first push is rejected (see Common mistakes).
5. Click **Create repository**.

GitHub's screens change from time to time. If yours look different, see [Creating a new repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository).

GitHub then shows a "Quick setup" page with your repository's address, such as \`https://github.com/sam-rivera/km-converter.git\`, and the commands for "push an existing repository from the command line".

### 3. Connect and push

In your project folder:

\`\`\`terminal
$ git remote add origin https://github.com/sam-rivera/km-converter.git
$ git push -u origin main
\`\`\`

- \`git remote add origin <address>\` saves the GitHub address under the short name \`origin\`. A **[[remote]]** is another copy of your repository; \`origin\` is the usual name for the main one. Use **your** address from the Quick setup page.
- \`git push -u origin main\` sends ([[pushes|push]]) your \`main\` branch and all its commits to \`origin\`. \`-u\` (short for \`--set-upstream\`) remembers the pair, so from now on \`git push\` and \`git pull\` with no extra words are enough.

### 4. Signing in

GitHub does **not** accept your account password for Git. GitHub's documentation: "Password-based authentication for Git has been removed in favor of more secure authentication methods." The first push asks you to sign in in one of these ways. Check [Caching your GitHub credentials in Git](https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git), because these tools change.`,
      tabs: [
        { label: 'Windows', md: `Git for Windows includes **[[Git Credential Manager|git credential manager]]**. On your first push, a window opens: choose to sign in **with your browser**, sign in to GitHub there, and authorize. Git Credential Manager stores the result in the Windows credential store, so later pushes do not ask again.` },
        { label: 'macOS', md: `Two good options:

- Install Git Credential Manager: \`brew install --cask git-credential-manager\`. Your first push then opens the browser sign-in.
- Or install the **GitHub CLI** (\`brew install gh\`) and run \`gh auth login\`. Choose **GitHub.com**, then **HTTPS**, answer **Y** when it asks to authenticate Git with your GitHub credentials, and log in with the browser.` },
        { label: 'Linux', md: `Install the **GitHub CLI** \`gh\` (instructions for each distribution: [cli.github.com](https://cli.github.com/)), then run \`gh auth login\`. Choose **GitHub.com**, then **HTTPS**, answer **Y** when it asks to authenticate Git with your GitHub credentials, and log in with the browser. Git Credential Manager also runs on Linux.` },
        { label: 'Token (any system)', md: `If Git asks for a **username and password** in the terminal, type your GitHub username, and at the password question paste a **[[personal access token]]**, not your account password. You create one on GitHub under **Settings**, **Developer settings**, **Personal access tokens**. A token is as powerful as a password: never commit it, never paste it into a chat, and give it an expiry date. The browser sign-in above is easier and safer for beginners.` }
      ]
    },
    {
      h: 'Pull, clone and README.md',
      md: `After the first push, the everyday loop gets one more step: **commit, then \`git push\`**. Refresh your repository page on GitHub and your new commits are there.

**[[Pull|pull]]** brings commits from GitHub to your computer: \`git pull\`. You need it when the copy on GitHub has commits you do not have: you edited a file on GitHub's website, a teammate pushed, or you work on two computers. A good habit: \`git pull\` before you start working.

**[[Clone|clone]]** makes a new copy of a whole repository, with its history, in a new folder:

\`\`\`terminal
$ git clone https://github.com/sam-rivera/km-converter.git
\`\`\`

This creates a folder \`km-converter\`, connected to \`origin\` already. A server does the same in lesson [7.5](#/lesson/m7-5). The clone has **no** \`.venv\` (it was never committed), so the next steps on any computer are always: create the virtual environment, activate it, \`pip install -r requirements.txt\`.

**[[README.md|readme]]** is the front page of your repository. GitHub shows it under the file list. It answers: what is this, and how do I run it? The \`.md\` means Markdown: \`#\` makes a heading, \`-\` makes a bullet, and backticks around a word mark it as code. You write one in the mini-project.

:::tip Prefer buttons? VS Code's Source Control view
VS Code has Git built in. Open the **Source Control** view (the branching icon in the left bar, or **Ctrl+Shift+G**; **Control+Shift+G** on macOS). It lists your changes; the **+** next to a file stages it, the message box and the **Commit** button commit, and **Sync Changes** pushes and pulls. The command **Publish to GitHub** (from the Command Palette, **Ctrl+Shift+P**, or **Cmd+Shift+P** on macOS) creates the GitHub repository and pushes in one go. It runs the same Git commands underneath, so learn the commands first: then you understand what the buttons do. See [Source Control in VS Code](https://code.visualstudio.com/docs/sourcecontrol/overview).
:::`
    }
  ],
  code: {
    lang: 'terminal',
    src: `$ mkdir git-practice
$ cd git-practice
$ git init
Initialized empty Git repository in C:/Users/sam/projects/git-practice/.git/
$ git status
On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)
$ # In VS Code, create greet.py with one line: print("Hello!") and save it.
$ git status
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
\tgreet.py

nothing added to commit but untracked files present (use "git add" to track)
$ git add greet.py
$ git status
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
\tnew file:   greet.py

$ git commit -m "Add greeting script"
[main (root-commit) 7734ae1] Add greeting script
 1 file changed, 1 insertion(+)
 create mode 100644 greet.py
$ # Change greet.py so it asks for a name (two lines), and save it.
$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
\tmodified:   greet.py

no changes added to commit (use "git add" and/or "git commit -a")
$ git diff
diff --git a/greet.py b/greet.py
index 693eaec..d0872b1 100644
--- a/greet.py
+++ b/greet.py
@@ -1 +1,2 @@
-print("Hello!")
+name = input("What is your name? ")
+print(f"Hello, {name}!")
$ git add greet.py
$ git commit -m "Ask for the user's name"
[main f4c5f2d] Ask for the user's name
 1 file changed, 2 insertions(+), 1 deletion(-)
$ git log --oneline
f4c5f2d Ask for the user's name
7734ae1 Add greeting script
$ git status
On branch main
nothing to commit, working tree clean`,
    notes: {
      1: ['Makes a new folder named git-practice (run it inside your projects folder from Module 1).', 'A practice repository of its own keeps your experiments away from real projects.'],
      2: ['Moves into the new folder.', 'Git commands work on the repository you are standing in, so the location matters.'],
      3: ['Turns the current folder into a Git repository.', 'Creates the hidden .git folder where the whole history will live. You run it once per project.'],
      4: ['Git confirms and shows where it made .git. On macOS or Linux the path looks like /Users/sam/projects/git-practice/.git/.', 'The folder starts with a dot, so ls and File Explorer hide it unless you ask to see hidden files.'],
      5: ['Asks Git what is going on.', 'git status changes nothing. Run it whenever you are unsure.'],
      6: ['You are on the branch called main.', 'This is the init.defaultBranch setting you made earlier.'],
      8: ['The album is still empty.', 'A brand-new repository has no snapshots until your first commit.'],
      10: ['The folder has no files at all yet, so there is nothing to save.', 'Git gives a hint: create files, then use git add.'],
      11: ['Not a command for Git: a reminder to create the file in VS Code. The # makes the line a comment, so the terminal ignores it if you type it.', 'You edit files in your editor and use Git in the terminal, side by side.'],
      12: ['Asks for the status again after creating greet.py.', 'Checking after every step is how you learn to predict what Git sees.'],
      17: ['A new group: files Git has never saved.', 'Untracked means Git sees the file but will not save it until you git add it.'],
      18: ['Git\'s hint in brackets tells you the next command.', 'Hints like this are often the answer to "what now?".'],
      19: ['The new file, greet.py, is untracked.', 'This is the first box of the diagram: the working folder.'],
      21: ['Summary: there are untracked files, but nothing is staged yet.', 'git commit would save nothing at this moment.'],
      22: ['Puts greet.py on the staging area.', 'You choose what goes into the next snapshot. git add prints nothing when it works.'],
      23: ['Checks again.', 'To see that greet.py moved to a different group.'],
      28: ['greet.py is now in "Changes to be committed": it is staged.', 'This is the second box of the diagram: the staging area.'],
      29: ['The hint says how to take it off the staging area again.', 'In a repository that already has commits, Git suggests git restore --staged instead.'],
      30: ['new file: greet.py will enter the history as a new file.', 'Staged changes are exactly what the next commit will contain.'],
      32: ['Saves the staged changes as a snapshot. -m gives the message right here on the command line.', 'Without -m, Git opens an editor to ask for the message.'],
      33: ['The commit is made on main. root-commit means it is the very first one. 7734ae1 is the start of its id.', 'Your id will be different: it is calculated from the content, the author and the exact time.'],
      34: ['A summary: one file changed, one line added.', 'Lets you check that the commit holds what you expected.'],
      35: ['create mode 100644: a new, ordinary (not executable) file entered the history.', 'You can ignore the number; it describes the file type.'],
      36: ['Another reminder: edit greet.py in VS Code so it reads name = input("What is your name? ") and print(f"Hello, {name}!"), then save.', 'Now a tracked file changes, which looks different in git status.'],
      37: ['Checks the status after the edit.', 'To see the third group of git status.'],
      39: ['A tracked file changed since the last commit, but the change is not staged.', 'Git knows greet.py, so it is "modified", not "untracked".'],
      40: ['Hint: git add stages the change.', 'Same as for a new file.'],
      41: ['Hint: git restore would throw the change away.', 'Careful: the edits would be gone, because they were never committed.'],
      42: ['The file that changed.', 'One line per changed file.'],
      44: ['Summary: nothing is staged yet.', 'git commit -a is a shortcut you meet in the branches section.'],
      45: ['Shows the unstaged changes, line by line.', 'Checking the diff before git add catches mistakes and leftover test code.'],
      46: ['Which file is compared: a/ is the old version, b/ the new one.', 'A diff can cover many files; each starts with a line like this.'],
      47: ['Technical ids of the two versions of the file.', 'You can ignore this line.'],
      48: ['--- marks the old version.', 'Lines starting with - come from it.'],
      49: ['+++ marks the new version.', 'Lines starting with + come from it.'],
      50: ['Where the change is: line 1 of the old file became lines 1 to 2 of the new one.', 'Useful in big files to find the spot.'],
      51: ['A line that was removed (minus sign).', 'The old greeting.'],
      52: ['A line that was added (plus sign).', 'The new input() line.'],
      53: ['Another added line.', 'Changing a line shows as one line removed and one added.'],
      54: ['Stages the modified file.', 'The change moves to the staging area, ready for the commit.'],
      55: ['Commits with a message that says what the change does.', 'In PowerShell and in bash, the double quotes let the message contain an apostrophe and spaces.'],
      56: ['The second commit, on main, with its id.', 'No root-commit this time: it follows the first one.'],
      57: ['Two lines added, one removed.', 'Matches the diff you saw.'],
      58: ['Lists the history, one commit per line, newest first.', '--oneline keeps it short. Plain git log also shows the author, email and date.'],
      59: ['The newest commit: id and message.', 'This is why good messages matter: they are the table of contents of your project.'],
      60: ['The first commit.', 'You could open this snapshot at any time.'],
      61: ['A final check.', 'Ending with a clean status means everything is saved.'],
      62: ['Still on main.', 'Shown on every status.'],
      63: ['Clean: every change is in a commit.', 'The goal at the end of each small step.']
    }
  },
  walkthrough: `What Git does, step by step:

1. **\`git init\`** creates \`.git\`, an empty album. Your folder is now a repository, but it has no commits.
2. You create \`greet.py\`. Git notices a new file, but it is **untracked**: Git does not save files you have not asked it to save.
3. **\`git add greet.py\`** copies the file's current content onto the **staging area**. Nothing is saved in the history yet.
4. **\`git commit -m "..."\`** takes everything on the staging area and stores it as a snapshot in \`.git\`, with your message, your name and email from \`git config\`, and the time. Git calculates an id from all of that. The staging area now matches the commit again.
5. You edit \`greet.py\`. Git compares the file with the last commit and reports it as **modified, not staged**.
6. **\`git diff\`** prints exactly what differs between the file and the staging area: \`-\` lines were removed, \`+\` lines were added.
7. **\`git add\`** and **\`git commit\`** save the second snapshot. It points back to the first one, which is how Git knows the order.
8. **\`git log --oneline\`** walks the chain of commits from the newest back to the first.
9. **\`git status\`** says the working tree is clean: the folder, the staging area and the last commit all hold the same content.`,
  output: `$ git log --oneline
f4c5f2d Ask for the user's name
7734ae1 Add greeting script
$ git status
On branch main
nothing to commit, working tree clean`,
  mistakes: [
    {
      title: 'Running a Git command outside a repository',
      md: 'You opened a new terminal, which starts in your home folder, and typed a Git command before moving into the project. Or you forgot `git init`.',
      code: { lang: 'terminal', src: '$ git status' },
      error: 'fatal: not a git repository (or any of the parent directories): .git',
      fix: 'Git looked for a `.git` folder here and in every folder above, and found none. Move into your project folder with `cd` (check with `pwd` or `ls`). If the project is not a repository yet, run `git init` there, once. Do not run `git init` in your home folder: then everything below it would be one huge repository.'
    },
    {
      title: 'Committing before telling Git who you are',
      md: 'You skipped the `git config` step, so Git has no name and email to put on the commit.',
      code: { lang: 'terminal', src: '$ git commit -m "Add hello"' },
      error: `Author identity unknown

*** Please tell me who you are.

Run

  git config --global user.email "you@example.com"
  git config --global user.name "Your Name"

to set your account's default identity.
Omit --global to set the identity only in this repository.

fatal: unable to auto-detect email address (got 'sam@LAPTOP.(none)')`,
      fix: 'Run the two `git config --global` commands from the section "Tell Git who you are", with your own name and your GitHub no-reply address, then run the same `git commit` again. Your staged changes are still waiting. (The last line shows your own login and computer name.)'
    },
    {
      title: 'Committing without git add first',
      md: 'You created or changed a file and ran `git commit` straight away.',
      code: { lang: 'terminal', src: '$ git commit -m "Add a"' },
      error: `On branch main

Initial commit

Untracked files:
  (use "git add <file>..." to include in what will be committed)
\ta.txt

nothing added to commit but untracked files present (use "git add" to track)`,
      fix: '`git commit` saves only what is on the staging area, and it was empty. Run `git add a.txt` (or `git add .` when your `.gitignore` is in place), then commit. When everything is already committed, the message is `nothing to commit, working tree clean` instead: there is nothing new to save, and that is not a problem.'
    },
    {
      title: 'Committing the virtual environment',
      md: 'You ran `git add .` in a project whose `.venv` was not ignored (for example a virtual environment made with Python 3.12, before you wrote `.gitignore`). The commit summary gives it away: a one-file app should not change 898 files.',
      code: { lang: 'terminal', src: '$ git add .\n$ git commit -m "Add app"' },
      error: `[main (root-commit) bbaf499] Add app
 898 files changed, 143597 insertions(+)
 create mode 100644 .venv/Lib/site-packages/pip-26.2.2.dist-info/INSTALLER`,
      fix: `Add \`.venv/\` to \`.gitignore\`, then tell Git to stop tracking the folder **without** deleting it from your disk, and commit:

\`\`\`terminal
$ git rm -r --cached .venv -q
$ git add .gitignore
$ git commit -m "Stop tracking .venv"
\`\`\`

\`git rm --cached\` removes files from Git only; \`-r\` (recursive) includes everything inside the folder, and \`-q\` (quiet) skips printing 898 lines. The folder stays in the old commit's history, which is harmless for a virtual environment. If it was a **secret** file instead, follow "If a secret was committed": replace the secret first.`
    },
    {
      title: 'Adding the remote twice',
      md: 'You ran `git remote add origin ...` again, perhaps with a corrected address.',
      code: { lang: 'terminal', src: '$ git remote add origin https://github.com/sam-rivera/km-converter.git' },
      error: 'error: remote origin already exists.',
      fix: 'The name `origin` is taken. See what it points to with `git remote -v`. If the address is wrong, change it instead of adding it again: `git remote set-url origin <correct address>`.'
    },
    {
      title: 'Pushing before the first commit',
      md: 'You connected the remote and pushed, but the repository has no commits yet, so there is no `main` branch to send.',
      code: { lang: 'terminal', src: '$ git push -u origin main' },
      error: `error: src refspec main does not match any
error: failed to push some refs to 'https://github.com/sam-rivera/km-converter.git'`,
      fix: 'Make at least one commit (`git add`, `git commit -m "..."`), then push again. Check the branch name with `git status`: if it says `On branch master`, your Git made the first branch `master`; rename it with `git branch -m main`.'
    },
    {
      title: 'Push rejected: GitHub has commits you do not have',
      md: 'You created the GitHub repository **with** a README, or you edited a file on GitHub\'s website, or you pushed from another computer. Then you committed here and pushed.',
      code: { lang: 'terminal', src: '$ git push' },
      error: `To https://github.com/sam-rivera/km-converter.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://github.com/sam-rivera/km-converter.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.`,
      fix: `Git refuses to overwrite commits it does not have. That protects your work. Do what the hint says: \`git pull\` (Git merges GitHub's commits with yours; add \`--no-edit\` to accept the standard merge message without an editor), then \`git push\` again. **Do not** use \`git push --force\`: it would delete the commits on GitHub.

If \`git pull\` itself stops with \`fatal: Need to specify how to reconcile divergent branches.\`, you skipped \`git config --global pull.rebase false\`. Run it, then \`git pull\` again. If \`git pull\` says \`fatal: refusing to merge unrelated histories\`, the GitHub repository was created with its own first commit; the easiest fix for a beginner is to create a new, **empty** repository on GitHub and push there.`
    },
    {
      title: 'A warning about LF and CRLF on Windows',
      md: 'You ran `git add` on Windows and Git printed a warning about line endings.',
      code: { lang: 'terminal', src: '$ git add app.py' },
      error: "warning: in the working copy of 'app.py', LF will be replaced by CRLF the next time Git touches it",
      fix: 'This is a **warning**, not an error: the file was added. Windows and macOS/Linux end lines with different invisible characters (CRLF and LF). Git for Windows converts them so the repository stays consistent for everyone. You can ignore the message.'
    }
  ],
  project: {
    title: 'Put a Flask app under Git, ready for GitHub',
    md: `Build a small, complete Flask app, a **kilometres to miles converter**, and put it under Git the right way: \`.gitignore\` first, then the app, then a README, in **three meaningful commits**. At the end it is ready to push to GitHub, and in lesson [7.5](#/lesson/m7-5) you can deploy an app set up exactly like this.

The app has no accounts, no database and no secrets, so it is safe to make public. It reads the number from the [[query string]] (\`/?km=5\`) with \`request.args\`, like the search form in lesson [4.6](#/lesson/m4-6).

**Folder structure** (the files with \`<-\` notes are not committed):

\`\`\`text
km-converter/
├── .git/                <- Git's history (made by git init)
├── .venv/               <- ignored: rebuilt from requirements.txt
├── __pycache__/         <- ignored: Python's cache
├── templates/
│   └── index.html
├── .gitignore
├── app.py
├── README.md
└── requirements.txt
\`\`\`

### Step 1: the app

Make the folder, a virtual environment, and install Flask, as in Module 1 and Module 4:

\`\`\`terminal
$ mkdir km-converter
$ cd km-converter
$ python -m venv .venv
\`\`\`

(On macOS and Linux: \`python3 -m venv .venv\`.) Activate it (\`.venv\\Scripts\\Activate.ps1\` on Windows PowerShell, \`source .venv/bin/activate\` on macOS and Linux) and run \`pip install Flask\`. Create \`app.py\` (below, with notes) and \`templates/index.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kilometres to miles</title>
</head>
<body>
  <h1>Kilometres to miles</h1>
  <form action="/" method="get">
    <label for="km">Kilometres</label>
    <input id="km" name="km" value="{{ km }}" inputmode="decimal" required>
    <button type="submit">Convert</button>
  </form>
  {% if error %}<p>{{ error }}</p>{% endif %}
  {% if result %}<p><strong>{{ result }}</strong></p>{% endif %}
</body>
</html>
\`\`\`

Start it with \`flask --app app run --debug\` and try \`5\`, \`12.5\` and \`abc\` in the form. You can also press **Run app** under the code below. Stop the server with **Ctrl+C** before you go on.

### Step 2: the repository and the first commit

\`\`\`terminal
$ git init
Initialized empty Git repository in C:/Users/sam/projects/km-converter/.git/
$ git status
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
\t__pycache__/
\tapp.py
\ttemplates/

nothing added to commit but untracked files present (use "git add" to track)
\`\`\`

\`__pycache__/\` appeared when you ran the app; it must not be committed. (\`.venv/\` is not listed only because Python 3.13 and newer hide it by themselves; with Python 3.12 you would see it here.) Create \`.gitignore\` with the content from the section "What must never be committed", and \`requirements.txt\` (\`pip freeze\`, see the tabs in that section). Then:

\`\`\`terminal
$ git status
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
\t.gitignore
\tapp.py
\trequirements.txt
\ttemplates/

nothing added to commit but untracked files present (use "git add" to track)
$ git add .gitignore requirements.txt
$ git commit -m "Add .gitignore and requirements.txt"
[main (root-commit) 5e42ad1] Add .gitignore and requirements.txt
 2 files changed, 19 insertions(+)
 create mode 100644 .gitignore
 create mode 100644 requirements.txt
\`\`\`

\`__pycache__/\` has disappeared from the list: \`.gitignore\` works. (Your \`.gitignore\` may give a different number of insertions if you leave out the comment lines.)

### Step 3: the app, as the second commit

\`\`\`terminal
$ git add app.py templates
$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
\tnew file:   app.py
\tnew file:   templates/index.html

$ git commit -m "Add kilometres to miles converter"
[main fc959d2] Add kilometres to miles converter
 2 files changed, 43 insertions(+)
 create mode 100644 app.py
 create mode 100644 templates/index.html
\`\`\`

\`git add templates\` adds a whole folder with everything in it.

### Step 4: a README, as the third commit

Create \`README.md\`:

\`\`\`text
# Kilometres to miles

A small Flask web app: type a distance in kilometres and it shows the distance in miles.

## Run it on your computer

1. Create a virtual environment and activate it:
   - Windows PowerShell: \`python -m venv .venv\` then \`.venv\\Scripts\\Activate.ps1\`
   - macOS / Linux: \`python3 -m venv .venv\` then \`source .venv/bin/activate\`
2. Install the packages: \`pip install -r requirements.txt\`
3. Start the app: \`flask --app app run --debug\`
4. Open http://127.0.0.1:5000 in your browser.
\`\`\`

\`\`\`terminal
$ git add README.md
$ git commit -m "Add README with setup steps"
[main a583fed] Add README with setup steps
 1 file changed, 12 insertions(+)
 create mode 100644 README.md
$ git log --oneline
a583fed Add README with setup steps
fc959d2 Add kilometres to miles converter
5e42ad1 Add .gitignore and requirements.txt
$ git status
On branch main
nothing to commit, working tree clean
\`\`\`

Three commits, and each message says what that step added.

### Step 5: ready for GitHub

Create an **empty** repository named \`km-converter\` on GitHub (section "GitHub: your repository online"), then:

\`\`\`terminal
$ git remote add origin https://github.com/sam-rivera/km-converter.git
$ git push -u origin main
Enumerating objects: 12, done.
Counting objects: 100% (12/12), done.
Delta compression using up to 12 threads
Compressing objects: 100% (11/11), done.
Writing objects: 100% (12/12), 2.02 KiB | 1.01 MiB/s, done.
Total 12 (delta 3), reused 0 (delta 0), pack-reused 0 (from 0)
To https://github.com/sam-rivera/km-converter.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
\`\`\`

Use your own address. The output above comes from a practice run that pushed to a repository on the same computer instead of GitHub; with GitHub, the sign-in step comes first, and the numbers depend on your files. Refresh the GitHub page: your files and your README are there, and \`.venv\`, \`__pycache__\` are not.

**Check that it rebuilds.** This is what a server does in lesson [7.5](#/lesson/m7-5). In a different folder, \`git clone\` your repository, go into it, create and activate a new virtual environment, run \`pip install -r requirements.txt\` and \`flask --app app run\`. If the app starts, your repository is complete: nothing it needs lives only on your computer.

:::why Why this is "deployable"
A hosting service starts from your repository and nothing else. It needs the code (\`app.py\`, \`templates/\`), the package list (\`requirements.txt\`), and to know which file holds the app (\`app.py\`, with the Flask object called \`app\`). Your private things (\`.venv\`, databases, secrets) stay on your computer. Lesson [7.4](#/lesson/m7-4) adds a secret key from an environment variable, and lesson [7.5](#/lesson/m7-5) puts this kind of repository on the internet.
:::`,
    code: {
      lang: 'python', flask: true, file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)

MILES_PER_KM = 0.621371


@app.route("/")
def index():
    km_text = request.args.get("km", "").strip()
    result = None
    error = None
    if km_text:
        try:
            km = float(km_text)
        except ValueError:
            error = "Please type a number, for example 5 or 12.5."
        else:
            miles = km * MILES_PER_KM
            result = f"{km:g} km is {miles:.2f} miles."
    return render_template("index.html", km=km_text, result=result, error=error)


if __name__ == "__main__":
    app.run(debug=True)
`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kilometres to miles</title>
</head>
<body>
  <h1>Kilometres to miles</h1>
  <form action="/" method="get">
    <label for="km">Kilometres</label>
    <input id="km" name="km" value="{{ km }}" inputmode="decimal" required>
    <button type="submit">Convert</button>
  </form>
  {% if error %}<p>{{ error }}</p>{% endif %}
  {% if result %}<p><strong>{{ result }}</strong></p>{% endif %}
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Kilometres to miles' } },
        { method: 'GET', path: '/?km=5', expect: { status: 200, contains: '5 km is 3.11 miles.' } },
        { method: 'GET', path: '/?km=12.5', expect: { status: 200, contains: '12.5 km is 7.77 miles.' } },
        { method: 'GET', path: '/?km=abc', expect: { status: 200, contains: 'Please type a number, for example 5 or 12.5.' } }
      ],
      notes: {
        1: ['Imports Flask, render_template (fills in an HTML template) and request (the incoming request).', 'The three things this small app needs.'],
        3: ['Creates the Flask application object and names it app.', 'flask --app app run, and a hosting service later, look for an object called app in app.py.'],
        5: ['A constant: how many miles are in one kilometre.', 'A named value is easier to read and check than a bare number inside a calculation.'],
        8: ['Connects the address / to the function below.', 'The whole app is one page.'],
        9: ['The view function for the home page.', 'Flask calls it for every request to /.'],
        10: ['Reads km from the query string (/?km=5), or an empty string when it is missing, and removes spaces around it.', 'The form uses method="get", so the value arrives in the address, in request.args.'],
        11: ['No result yet.', 'The template shows a result only when there is one.'],
        12: ['No error yet.', 'Same idea for the error message.'],
        13: ['Only does the work when the visitor typed something.', 'On the first visit, km_text is empty and the page shows only the form.'],
        14: ['Starts a try block: the next line may fail.', 'Visitors can type anything into a form.'],
        15: ['Turns the text into a number, such as 5.0 or 12.5.', 'float() raises ValueError for text like "abc".'],
        16: ['Runs when the text was not a number.', 'Instead of a crash (500 error), the visitor gets a helpful message.'],
        17: ['The message shown on the page.', 'Says what went wrong and gives an example of good input.'],
        18: ['else runs only when the try block had no error.', 'Keeps the calculation away from the error case.'],
        19: ['Converts kilometres to miles.', 'The constant from line 5 does the work.'],
        20: ['Builds the answer text. :g writes 5.0 as 5, and :.2f rounds the miles to two decimal places.', 'A short, readable sentence for the page.'],
        21: ['Fills in templates/index.html with the typed text, the result and the error, and sends it back.', 'Putting km back into the input box lets the visitor see and change what they typed. Jinja escapes it, so it is safe to show.'],
        24: ['Runs the next line only when you start the file with python app.py.', 'A hosting service imports app.py instead, so this line does not run there.'],
        25: ['Starts the development server with debug mode.', 'For your own computer only. Lesson 7.5 uses a real web server.']
      }
    },
    output: `GET /?km=5 shows: 5 km is 3.11 miles.
GET /?km=abc shows: Please type a number, for example 5 or 12.5.
git log --oneline shows three commits:
a583fed Add README with setup steps
fc959d2 Add kilometres to miles converter
5e42ad1 Add .gitignore and requirements.txt`
  },
  exercise: {
    md: `**Predict, then check.** Work in your \`git-practice\` repository from **The code**. Its status is clean. Before running each command, write down what you expect \`git status --short\` to print. (\`--short\` prints one line per file: \`??\` means untracked, a letter in the **first** column means staged, a letter in the **second** column means changed but not staged; \`A\` is added, \`M\` is modified.)

1. Create a new file \`notes.txt\` containing \`buy milk\`, and save it. Run \`git status --short\`.
2. Run \`git add notes.txt\`. Run \`git status --short\`.
3. Add a second line, \`call Sam\`, to \`notes.txt\` and save it. Run \`git status --short\`. (This one is the tricky one.)
4. Commit **only** what is staged, with the message \`Add notes\`. Run \`git status --short\` again.
5. Finish with a commit that also saves the second line, so that \`git status\` says \`working tree clean\`. Then run \`git log --oneline\`.

Compare each prediction with the real output. Where you were wrong, explain to yourself why.`,
    starter: {
      lang: 'terminal',
      src: `$ # 1. after creating notes.txt
$ git status --short
$ # 2.
$ git add notes.txt
$ git status --short
$ # 3. after adding the second line
$ git status --short
$ # 4. commit only what is staged
$ # 5. save the second line too, then show the history`
    },
    hints: [
      'A brand-new file that Git has never seen is untracked: `??`.',
      '`git add` copies the file\'s content **as it is at that moment** onto the staging area. A later edit is not on the staging area yet.',
      'For step 3, the file has a staged part (the first line) and an unstaged part (the second line). Both columns of the short status have a letter.',
      'For step 5: `git add notes.txt`, then `git commit -m "Add second note"`.'
    ],
    solution: {
      lang: 'terminal',
      src: `$ git status --short
?? notes.txt
$ git add notes.txt
$ git status --short
A  notes.txt
$ git status --short
AM notes.txt
$ git commit -m "Add notes"
[main ce9aeef] Add notes
 1 file changed, 1 insertion(+)
 create mode 100644 notes.txt
$ git status --short
 M notes.txt
$ git add notes.txt
$ git commit -m "Add second note"
[main cfd1e32] Add second note
 1 file changed, 1 insertion(+)
$ git status
On branch main
nothing to commit, working tree clean
$ git log --oneline
cfd1e32 Add second note
ce9aeef Add notes
f4c5f2d Ask for the user's name
7734ae1 Add greeting script`
    },
    solutionMd: `- **Step 1, \`??\`**: Git has never saved \`notes.txt\`, so it is untracked.
- **Step 2, \`A \`**: the letter is in the first column: the new file is staged (Added).
- **Step 3, \`AM\`**: this is the lesson of the exercise. The staging area holds \`notes.txt\` **as it was when you ran \`git add\`** (one line). The second line came later, so it is modified but not staged (\`M\` in the second column). \`git add\` is not "watch this file"; it is "take a copy now".
- **Step 4**: the commit says **1 insertion**: only the staged first line went in. Afterwards \` M\` (second column) shows the second line is still waiting.
- **Step 5**: \`git add\` and a second commit save it; the status is clean.

Your commit ids will differ, and your history may have more commits if you did the branch and revert examples too.`,
    output: `?? notes.txt
A  notes.txt
AM notes.txt
 M notes.txt`
  },
  quiz: [
    {
      q: 'What is the difference between Git and GitHub?',
      answer: 2,
      options: [
        ['They are two names for the same program', 'No. One is a program, the other is a website. You can use Git without ever opening GitHub.'],
        ['Git is the website and GitHub is the program you install', 'No, it is the other way around.'],
        ['Git is a program on your computer that keeps the history; GitHub is a website that stores a copy of repositories online', 'Yes. Git works offline. GitHub is one place to keep, share and deploy a copy.'],
        ['GitHub is needed to make commits', 'No. Commits are made by Git on your computer, with no internet. GitHub only receives them when you push.']
      ]
    },
    {
      q: 'You changed `app.py` and ran `git add app.py`. Then you changed `app.py` again and ran `git commit -m "Fix title"` without another `git add`. What is in the commit?',
      answer: 0,
      options: [
        ['Only the first change: the version of app.py as it was when you ran git add', 'Yes. git add copies the content at that moment onto the staging area. The second change is still "modified, not staged".'],
        ['Both changes, because Git commits the newest version of every file', 'No. A commit holds exactly what is on the staging area. The second change was never added.'],
        ['Nothing, because the file changed after git add', 'No. The staged version is committed; the later edit waits for the next git add.'],
        ['Git refuses to commit and asks you to add the file again', 'No. Git commits the staged version without asking.']
      ]
    },
    {
      q: 'Which of these belongs in the repository of a Flask app you will deploy?',
      answer: 3,
      options: [
        ['The .venv folder, so the server has the same packages', 'No. .venv is built for your computer and is huge. The server rebuilds it from requirements.txt.'],
        ['The .env file with the secret key, so the app can start on the server', 'No. Secrets never go into Git. The server gets them as environment variables (lessons 7.4 and 7.5).'],
        ['todo.db, so the server has your test data', 'No. A database is data, not code. It may contain private details, and it would overwrite real data on the server.'],
        ['requirements.txt', 'Yes. It is the short list of packages that lets any computer rebuild the virtual environment with pip install -r requirements.txt.']
      ]
    },
    {
      q: 'You committed `.env` with a real API key and pushed it to a public GitHub repository. What do you do first?',
      answer: 1,
      options: [
        ['Delete .env, commit, and push: then the key is gone', 'No. The key stays in the old commit, and anyone can still read it in the history.'],
        ['Make the old key useless: create a new key on the service, delete the old one, then stop tracking .env and add it to .gitignore', 'Yes. Once the old key no longer works, the copy in the history cannot hurt you.'],
        ['Make the repository private and keep the key', 'No. It was public; others may already have copied it. The key must be replaced.'],
        ['Run git revert on the commit', 'No. git revert adds a new commit; the old commit, with the key, is still in the history.']
      ]
    },
    {
      q: 'You want to undo a commit that you already pushed to GitHub. Which command is safe?',
      answer: 2,
      options: [
        ['git reset --hard, then git push --force', 'No. This rewrites history: it can destroy uncommitted work on your computer and other people\'s commits on GitHub.'],
        ['git restore app.py', 'No. git restore only throws away uncommitted changes in a file; it does not touch commits.'],
        ['git revert with the commit id', 'Yes. It adds a new commit that does the opposite, so nothing is deleted and you can push normally.'],
        ['Delete the .git folder and start again', 'No. That deletes the whole history on your computer.']
      ]
    }
  ],
  recap: [
    'Git keeps a history of snapshots (commits) of your project in a hidden `.git` folder. GitHub is a website that keeps a copy online. Two different things.',
    'Set it up once: `git config --global user.name`, `user.email` (use GitHub\'s private no-reply address, because the email is public), `init.defaultBranch main`.',
    'The everyday loop: change files, `git status`, `git diff`, `git add`, `git commit -m "Short command-style message"`, `git log --oneline`. `git status` is always safe and tells you where every change is.',
    'Write `.gitignore` first: `.venv/`, `__pycache__/`, `instance/`, `*.db`, `.env`. Share `requirements.txt` instead of `.venv`. A committed secret stays in the history: replace the secret first.',
    'Undo safely: `git restore <file>` (throws away uncommitted edits), `git restore --staged <file>` (unstages), `git revert` (a new commit that undoes an old one). `reset --hard`, `clean -f` and `push --force` can lose work.',
    'Branches: `git switch -c name`, commit, `git switch main`, `git merge name`.',
    'GitHub: create an empty repository, `git remote add origin <address>`, `git push -u origin main`, sign in through the browser (passwords are not accepted), then `git push` and `git pull`. `git clone` makes a full copy elsewhere.'
  ]
};
