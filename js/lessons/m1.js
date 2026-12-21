/* Module 1: Setup — lessons m1-1 through m1-7. */
window.LESSONS = window.LESSONS || {};

/* =========================================================================
   m1-1: Installing Python on Windows, macOS, and Linux
   ========================================================================= */
window.LESSONS['m1-1'] = {
  id: 'm1-1',
  minutes: 20,
  goal: [
    'download and install Python 3.12 or newer safely for your operating system',
    'tick the critical PATH option on Windows and avoid the Microsoft Store alias trap',
    'install Python along with its venv and pip tools on macOS or Linux'
  ],
  analogy: {
    icon: '🧰',
    md: `Think of setting up Python like stocking a new kitchen before you cook your first meal.

Before you can follow a recipe (write [[code]]), you need a stove installed and plugged in. On a computer, that stove is the Python [[interpreter]], the program that reads your instructions and carries them out.

An [[installer]] is like the delivery crew that unboxes the stove, bolts it into place, and hooks up the gas line. Once the crew finishes, you will also check which kitchen drawer holds the matches, a list of folders your computer checks called [[PATH|path variable]].`
  },
  explain: `Every [[operating system]] (Windows, macOS, and Linux) handles software installation a little differently, so it helps to follow the exact steps for the machine in front of you.

For this entire course, you want **Python 3.12 or newer**. A new version of Python comes out every October (3.13 in 2024, 3.14 in 2025, 3.15 in 2026), so the newest one may have a higher number than the examples on this page. That is fine: anything from 3.12 upward works with every lesson and web project you will build. The examples here show \`3.13.2\`; your numbers may differ.

### Why version 3.12+ and where to get it

Older guides on the internet sometimes mention Python 2.7 or Python 3.8. Python 2 reached the end of its life in 2020 and no longer receives updates. Modern web frameworks such as [[Flask|flask]] require Python 3, and Python 3.12 and newer include clearer error messages that are much friendlier for beginners.

On **Windows** and **macOS**, the safest place to download Python is always the official website: **[python.org/downloads](https://www.python.org/downloads/)**. That site automatically detects your operating system and offers a big download button for the latest stable release.

On **Linux**, you normally install Python through your system's built-in [[package manager]] (such as \`apt\` on Ubuntu and Debian, or \`dnf\` on Fedora). Because Linux uses Python for many of its own system menus and tools, installing from your Linux package manager keeps everything tidy and compatible.

### Understanding PATH before you click Install

When you later open a [[terminal]] (a text window where you type commands to your computer) and type \`python\`, your computer does not search your entire hard drive from top to bottom. That would take far too long.

Instead, it checks a short list of approved folders called the [[path variable]] (usually written in all caps as **PATH**). Think of PATH as a row of kitchen drawers the computer opens in order, looking for a program named \`python\`. If Python's folder is inside one of those drawers, Python launches. If Python's folder was never added to PATH, the computer looks in every drawer, comes up empty, and tells you it cannot find \`python\`.`,
  diagram: 'path-search',
  sections: [
    {
      h: 'Step-by-step installation for your computer',
      tabs: [
        {
          label: 'Windows',
          md: `1. Open your browser and go to **[python.org/downloads](https://www.python.org/downloads/)**. On Windows, the big yellow button says **Download Python install manager**. **Do not click that button for this course.** Right below it, find the line **"Or get the standalone installer for Python 3.x.y"** and click the version link in it. That downloads a \`.exe\` [[installer]] file, the classic installer these steps describe.
2. Open your **Downloads** folder and double-click the file you downloaded (its name looks like \`python-3.15.3-amd64.exe\`; your numbers may differ).

:::why Why the standalone installer and not the install manager?
The install manager is a newer tool for keeping several Python versions side by side. It works well, yet it sets things up through questions in a terminal window, and it does not show the **Add python.exe to PATH** checkbox. The standalone installer shows every choice on screen, which is easier to follow on your first day.
:::

3. **Stop and look closely at the very first installer screen.** At the bottom of the window, there are two checkboxes. Tick the second checkbox: **Add python.exe to PATH**.

:::warn Do not skip "Add python.exe to PATH"
If you leave **Add python.exe to PATH** unticked, Windows installs Python into a hidden folder without telling your terminal where it lives. When you later type \`python\`, Windows will say it cannot find it. Ticking that single box saves you from one of the most common beginner headaches.
:::

4. Click **Install Now** (near the top of the window) and approve the Windows permission prompt if asked.
5. Wait a minute while the progress bar finishes. On the final screen ("Setup was successful"), if you see a button labeled **Disable path length limit**, click it and approve it, then click **Close**.

:::note Watch out for the Microsoft Store alias trap
Windows 10 and Windows 11 ship with built-in "shortcut" placeholders named \`python.exe\` and \`python3.exe\` that actually do nothing except open the Microsoft Store app. If you forget to tick **Add python.exe to PATH** during installation, typing \`python\` in [[PowerShell|powershell]] may suddenly pop open the Microsoft Store instead of running Python. Installing from \`python.org\` with **Add python.exe to PATH** ticked puts the real Python ahead of that placeholder.
:::

6. Let's verify in [[PowerShell|powershell]]: press the **Windows key**, type \`PowerShell\`, and press **Enter**. Type \`python --version\` and press **Enter**. You should see something like \`Python 3.13.2\`.`
        },
        {
          label: 'macOS',
          md: `1. Open Safari or Chrome and go to **[python.org/downloads](https://www.python.org/downloads/)**. Click the large yellow **Download Python 3.x.y** button (the numbers change with each release) to download the \`.pkg\` [[installer]] file.
2. Open your **Downloads** folder and double-click the \`.pkg\` file.
3. Click **Continue** through the introduction, license agreement (**Agree**), and destination screens, then click **Install**. macOS will ask for your Mac login password or Touch ID to finish placing Python inside \`/Library/Frameworks/Python.framework\`.
4. When the installer finishes, Finder usually opens a folder named after your version, such as \`/Applications/Python 3.15\`. Double-click **\`Install Certificates.command\`** inside that folder. A small terminal window pops up, updates macOS security certificates so Python can safely talk to HTTPS websites later, and prints \`process completed\`. You can close that window.

:::tip Use python3 on macOS, not python
On macOS, the command to run Python is **\`python3\`** (with a \`3\` at the end), not \`python\`. Apple removed the old \`python\` command years ago, so typing \`python\` without the \`3\` usually gives \`command not found: python\`. That does not mean your install failed. It means macOS expects \`python3\`.
:::

5. Open the **Terminal** app to test it: press **Command + Space** to open Spotlight, type \`Terminal\`, and press **Enter**. Type \`python3 --version\` and press **Enter**. You should see something like \`Python 3.13.2\` (any 3.12 or newer is right).`
        },
        {
          label: 'Linux',
          md: `Most Linux systems already have Python 3 pre-installed because parts of the desktop rely on it. First check what you already have by opening your [[terminal]] (**Ctrl + Alt + T** on Ubuntu) and running \`python3 --version\`.

If you see **Python 3.12** or newer, you may still need two extra pieces that Debian and Ubuntu leave out by default: **\`python3-venv\`** (for [[virtual environments|virtual environment]]) and **\`python3-pip\`** (for installing [[packages|package]]).

### Ubuntu, Debian, Mint, or Pop!_OS (uses \`apt\`)

Run these two commands one after the other. When asked for your password, type it (on many systems nothing appears while you type, for privacy; newer Ubuntu versions show stars) and press **Enter**:

\`\`\`terminal
$ sudo apt update
$ sudo apt install -y python3 python3-venv python3-pip
\`\`\`

### Fedora or Red Hat-based Linux (uses \`dnf\`)

Run this command:

\`\`\`terminal
$ sudo dnf install -y python3 python3-pip
\`\`\`

(Fedora includes \`venv\` inside its main \`python3\` package.)

:::why Why do Linux commands start with sudo?
[[sudo]] stands for "super user do." Normal commands can edit files in your personal folder, whereas installing programs for the whole computer requires administrator permission. \`sudo\` asks for your password once and grants temporary permission for that single command.
:::

### Verify your Linux version

After installing, run \`python3 --version\`. Ubuntu 24.04 and newer, Debian 13, and current Fedora all give you 3.12 or newer.

If your distribution is an older release whose \`python3\` is older than 3.12 (for example, Ubuntu 22.04 ships with 3.10), you can add a newer Python next to it. On Ubuntu, a community-run software source called the **deadsnakes PPA** provides one:

\`\`\`terminal
$ sudo add-apt-repository ppa:deadsnakes/ppa
$ sudo apt update
$ sudo apt install -y python3.12 python3.12-venv
$ python3.12 --version
Python 3.12.12
\`\`\`

The first command adds the deadsnakes source to apt's list of places to download from (press **Enter** when it asks you to confirm). The second refreshes that list. The third installs Python 3.12 and its venv tool; \`-y\` answers "yes" to the confirmation question for you. On such a system, type \`python3.12\` wherever this course says \`python3\`, until you have created and activated a virtual environment (Lesson 5), where plain \`python\` works.`
        }
      ]
    },
    {
      h: 'What the installer puts on your machine',
      md: `When the installation finishes, you now have three important tools on your computer:

- **The Python [[interpreter]]**: the program (\`python.exe\` on Windows, \`python3\` on macOS and Linux) that reads \`.py\` files and runs them.
- **The [[standard library]]**: hundreds of built-in toolkits for math, dates, files, and the web that come bundled with Python, including \`venv\`.
- **[[pip]]**: Python's [[package manager]], which you will use later in Module 1 to install [[Flask|flask]].`
    }
  ],
  code: [
    {
      label: 'Windows PowerShell',
      lang: 'terminal',
      src: `$ python --version
Python 3.13.2
$ py --version
Python 3.13.2`,
      notes: {
        1: ['Asks Windows to run python and pass the --version flag.', 'Confirms Python is installed and listed on your PATH.'],
        2: ['The output printed by Python.', 'Shows major version 3, minor version 13, patch 2 (3.12 or newer is ready for this course).'],
        3: ['Runs Windows\'s py launcher with the --version flag.', 'The py launcher is installed by python.org and finds Python even if python is missing from PATH.'],
        4: ['The output printed by the py launcher.', 'Matches your installed Python version, confirming py works as a reliable backup command.']
      }
    },
    {
      label: 'macOS',
      lang: 'terminal',
      src: `$ python3 --version
Python 3.13.2`,
      notes: {
        1: ['Asks macOS to run python3 with the --version flag.', 'On macOS, the official installer registers python3 (with a 3) rather than python.'],
        2: ['The version string printed by Python.', 'Confirms that Python 3.12 or newer is installed and ready in Terminal.']
      }
    },
    {
      label: 'Linux (Ubuntu / Debian)',
      lang: 'terminal',
      src: `$ sudo apt update
$ sudo apt install -y python3 python3-venv python3-pip
$ python3 --version
Python 3.12.3`,
      notes: {
        1: ['Refreshes Ubuntu/Debian\'s list of available software packages using sudo for admin permission.', 'Ensures apt downloads the latest versions instead of outdated cached info.'],
        2: ['Installs Python 3, the venv module, and pip; the -y flag answers "yes" automatically to the confirmation prompt.', 'Ubuntu splits venv and pip into separate packages, so installing all three avoids missing-tool errors later.'],
        3: ['Checks the installed Python version with the --version flag.', 'Verifies the install worked and shows which Python 3.x release your system has.'],
        4: ['The version printed by Ubuntu\'s python3.', 'Confirms Python 3.12+ is installed and ready.']
      }
    }
  ],
  walkthrough: `Here is what happens behind the scenes when you install Python and run your first check:

1. **Running the installer (or package manager)** copies the Python [[interpreter]] and its built-in [[standard library]] into a permanent system folder on your drive.
2. **Updating [[PATH|path variable]]** adds Python's folder to the list of folders your [[terminal]] checks whenever you type a command. On Windows, ticking **Add python.exe to PATH** does this automatically; on macOS and Linux, the installer places \`python3\` inside a folder that is already on PATH (such as \`/usr/local/bin\` or \`/usr/bin\`).
3. **Opening a fresh terminal** reads that updated list of folders. (If a terminal was already open before you installed Python, it still holds the old list. Closing and reopening it loads the new one.)
4. **Typing \`python --version\` (Windows) or \`python3 --version\` (macOS/Linux)** tells the terminal to look through each PATH folder until it finds Python, launch it, print the version number, and exit right away.`,
  output: `Python 3.13.2`,
  mistakes: [
    {
      title: 'Forgetting to tick "Add python.exe to PATH" on Windows',
      md: 'You ran the Windows installer and clicked Install Now right away without ticking the bottom checkbox. Depending on your Windows settings, you see one of two messages. If the Microsoft Store placeholder is still switched on, PowerShell prints `Python was not found; run without arguments to install from the Microsoft Store...` instead of the message below. Both mean the same thing: the real Python is not on PATH.',
      code: { lang: 'terminal', src: `$ python --version` },
      error: `python : The term 'python' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`,
      fix: `Re-run the \`python.org\` installer file from your **Downloads** folder. Choose **Modify**, click **Next**, tick **Add Python to environment variables**, and click **Install**. Then close and reopen PowerShell.`
    },
    {
      title: 'Typing python instead of python3 on macOS or Linux',
      md: 'Python installed cleanly on your Mac or Linux laptop, yet typing `python` prints an error.',
      code: { lang: 'terminal', src: `$ python --version` },
      error: `zsh: command not found: python`,
      fix: `On macOS and most Linux distributions, the command includes the \`3\`. Type \`python3 --version\` instead of \`python --version\`.`
    },
    {
      title: 'Skipping python3-venv on Ubuntu or Debian',
      md: 'You installed `python3` on Ubuntu, or used the pre-installed `python3`, without installing the separate `python3-venv` package.',
      code: { lang: 'terminal', src: `$ python3 -m venv .venv` },
      error: `The virtual environment was not created successfully because ensurepip is not available. On Debian/Ubuntu systems, you need to install the python3-venv package using the following command.\n    apt install python3.12-venv`,
      fix: `Run \`sudo apt update\` followed by \`sudo apt install -y python3-venv python3-pip\` so Python has everything it needs to create virtual environments in Lesson 5.`
    }
  ],
  exercise: {
    md: `Install Python 3.12 or newer on your computer following the tab for your operating system above.

Once the installer finishes, open a **brand-new** terminal window and run the version check command for your OS. In the box below, write down the exact command you ran and the version number your computer printed back.`,
    starter: {
      lang: 'text',
      src: `Operating system: 
Command I typed: 
Version output I saw: `
    },
    hints: [
      'On Windows, open PowerShell and run python --version (or py --version if needed).',
      'On macOS and Linux, open Terminal and run python3 --version.',
      'Make sure the version is 3.12 or higher, such as 3.13, 3.14, or 3.15 (not 2.7 or 3.8).'
    ],
    solution: {
      lang: 'text',
      src: `Operating system: Windows / macOS / Linux
Command I typed: python --version  (or python3 --version on macOS/Linux)
Version output I saw: Python 3.13.2`
    },
    solutionMd: `Any version from **3.12** upward (3.13, 3.14, 3.15, and so on) means Python is installed, on your PATH, and ready for the rest of Module 1. If Windows opened the Microsoft Store instead, double-check that you ticked **Add python.exe to PATH** and restarted PowerShell.`
  },
  quiz: [
    {
      q: 'On the Windows installer from python.org, which checkbox is essential to tick before clicking Install Now?',
      answer: 1,
      options: [
        ['Install launcher for all users only', 'No. The launcher is helpful, yet the critical setting for terminal commands is adding python.exe to PATH.'],
        ['Add python.exe to PATH', 'Yes! Ticking this adds Python\'s folder to your system PATH so your terminal can find the python command.'],
        ['Download debugging symbols', 'No. Debugging symbols are only for C developers working on Python\'s internal engine.']
      ]
    },
    {
      q: 'What happens on many Windows PCs if you type python in PowerShell before installing real Python (or without PATH set)?',
      answer: 2,
      options: [
        ['Windows installs Python automatically', 'No. Windows does not install Python on its own when you type python.'],
        ['PowerShell shuts down', 'No. PowerShell stays open and either prints an error or launches a placeholder.'],
        ['The Microsoft Store opens', 'Yes. Windows includes built-in app execution aliases that redirect python to the Microsoft Store until real Python is on PATH.']
      ]
    },
    {
      q: 'After installing Python from python.org on a Mac, which command should you type in Terminal?',
      answer: 0,
      options: [
        ['python3 --version', 'Yes. macOS expects python3 (with the 3) outside of virtual environments.'],
        ['python.exe --version', 'No. Files ending in .exe are Windows executables and do not run on macOS.'],
        ['py --version', 'No. The py launcher is a Windows-specific helper installed by the Windows installer.']
      ]
    },
    {
      q: 'On Ubuntu or Debian Linux, why should you install python3-venv and python3-pip alongside python3?',
      answer: 1,
      options: [
        ['Because python3 cannot run print() without them', 'No. Core Python runs fine without them, though you will need them for project setup.'],
        ['Because Ubuntu splits virtual environments and pip into separate packages', 'Yes. Without python3-venv and python3-pip, creating virtual environments and installing Flask will fail later.'],
        ['Because they upgrade Python to version 4', 'No. There is no Python 4; they add the venv and pip tools to Python 3.']
      ]
    }
  ],
  recap: [
    'Install Python 3.12 or newer from python.org on Windows/macOS (on Windows, use the standalone installer link, not the install manager button) or via apt/dnf on Linux.',
    'On Windows, always tick "Add python.exe to PATH" on the first installer screen to avoid "not recognized" errors and the Microsoft Store alias.',
    'On macOS and Linux, the system command for Python 3 is python3, and Ubuntu/Debian users should also install python3-venv and python3-pip.',
    'Always open a fresh terminal after installing so it loads the updated PATH.'
  ]
};

/* =========================================================================
   m1-2: Checking that the install worked
   ========================================================================= */
window.LESSONS['m1-2'] = {
  id: 'm1-2',
  minutes: 15,
  goal: [
    'open a terminal on Windows, macOS, or Linux',
    'check your Python version with python --version, py --version, or python3 --version',
    'read a version number like 3.13.2 and recognize what "not recognized" or "command not found" means'
  ],
  analogy: {
    icon: '📱',
    md: `Using a [[terminal]] is like texting your computer instead of tapping icons in a menu.

You type a short message, a [[command]], and press **Enter**. Your computer reads the message, does the job, and texts an answer back on the next line.

Checking your Python version is like sending a quick "Hey, are you awake, and which model are you?" text before you ask Python to do real work.`
  },
  explain: `Before you install a [[code editor]] or write a web app, it pays to double-check that your computer can actually find and start Python from the [[terminal]].

### How to open a terminal quickly

- **Windows**: Press the **Windows key**, type \`PowerShell\`, and press **Enter**. (You can also open **Windows Terminal** if installed.) You will see a [[prompt]] ending in \`>\`, such as \`PS C:\\Users\\sam>\`.
- **macOS**: Press **Command + Space**, type \`Terminal\`, and press **Enter**. You will see a prompt ending in \`%\` or \`$\`.
- **Linux**: Press **Ctrl + Alt + T**, or open **Terminal** from your app launcher. You will see a prompt ending in \`$\`.

The [[prompt]] is your computer saying "I am listening. Type your [[command]] here." You never type the \`$\` or \`PS C:\\Users\\sam>\` part yourself.

### Three commands that check Python

Depending on your [[operating system]], you will use one of these commands:

- **\`python --version\`**: the standard check on **Windows** (when PATH is set up).
- **\`py --version\`**: uses Windows's **[[py launcher]]**, a small helper installed by \`python.org\` that knows where Python lives even if \`python\` is missing from [[PATH|path variable]].
- **\`python3 --version\`**: the standard check on **macOS** and **Linux**.

Notice the **two hyphens** before \`version\` (\`--version\`). In terminal commands, options starting with \`-\` or \`--\` are called [[flags|flag]]. The \`--version\` flag tells Python: "Print your version number and exit right away instead of waiting for code."

### What the version numbers mean

Suppose Python prints:

\`\`\`text
Python 3.13.2
\`\`\`

Those three numbers separated by dots follow a pattern called **major.minor.patch**:

| Part | Example | What it means |
|---|---|---|
| **Major** | \`3\` | The generation of Python. All modern Python is version 3. |
| **Minor** | \`13\` | A yearly feature release (3.12, 3.13, 3.14, 3.15...). This course needs **3.12 or higher**. |
| **Patch** | \`2\` | Small bug fixes and security updates within 3.13. Any patch number works. |

### What "not recognized" or "command not found" means

If your terminal answers with \`'python' is not recognized...\` (Windows) or \`command not found: python\` (macOS/Linux), do not panic! **Errors are clues, not failures.**

That message does **not** always mean Python is broken or missing from your hard drive. It means: when your terminal looked through every folder in its [[path variable]], none of those folders contained an [[executable]] matching the exact command name you typed. Maybe you typed \`python\` on a Mac (where the name is \`python3\`), or maybe Python's folder was not added to PATH on Windows. You can also ask the terminal *where* it found Python using \`where.exe python\` (Windows) or \`which python3\` (macOS/Linux).

:::tip Accidentally typed python without --version?
If you type \`python\` (or \`python3\`) by itself and press **Enter**, Python opens its interactive mode and shows \`>>>\`. That \`>>>\` prompt means Python is waiting for single lines of Python code. To leave it and get back to your normal terminal prompt, type \`exit()\` and press **Enter**.
:::`,
  code: [
    {
      label: 'Windows PowerShell',
      lang: 'terminal',
      src: `$ python --version
Python 3.13.2
$ py --version
Python 3.13.2
$ where.exe python
C:\\Users\\sam\\AppData\\Local\\Programs\\Python\\Python313\\python.exe`,
      notes: {
        1: ['Runs the python executable with the --version flag.', 'Tests whether the plain python command works via PATH.'],
        2: ['Python prints its major.minor.patch version and exits.', 'Shows 3.13.2 (any 3.12+ release is ready).'],
        3: ['Runs the Windows py launcher with the --version flag.', 'Useful backup check because py finds Python even when python is not on PATH.'],
        4: ['Prints the version found by the py launcher.', 'Confirms both python and py point to the same Python 3.13 install.'],
        5: ['Asks PowerShell to run where.exe to list every folder on PATH that holds python.', 'Note: in PowerShell, type where.exe (with .exe) because plain "where" means something else in PowerShell.'],
        6: ['Shows the exact file path to the python.exe executable.', 'Confirms your terminal is using the real python.org install inside AppData rather than a broken shortcut.']
      }
    },
    {
      label: 'macOS & Linux',
      lang: 'terminal',
      src: `$ python3 --version
Python 3.13.2
$ which python3
/usr/local/bin/python3`,
      notes: {
        1: ['Runs the python3 executable with the --version flag.', 'On macOS and Linux, Python 3 uses the command name python3.'],
        2: ['Python prints its major.minor.patch version and exits.', 'Confirms Python 3.12 or newer is installed.'],
        3: ['Runs the which command with python3 as its argument.', 'Asks the terminal to print the exact folder where it found python3 on PATH.'],
        4: ['The full path to the python3 program.', 'On macOS from python.org this is typically /usr/local/bin/python3 or /Library/Frameworks/Python.framework/...; on Linux it is usually /usr/bin/python3.']
      }
    }
  ],
  walkthrough: `When you type these checks in your terminal, here is the exact sequence the computer follows:

1. **You type \`python --version\` (Windows) or \`python3 --version\` (macOS/Linux)** and press **Enter**.
2. **The [[shell]] splits your command at spaces**: the program name comes first (\`python\` or \`python3\`), and \`--version\` is passed to it as a [[flag]].
3. **The shell searches [[PATH|path variable]]** folder by folder from top to bottom looking for a matching [[executable]] file.
4. **Once found, Python starts up**, notices the \`--version\` flag, prints \`Python 3.13.2\` (your exact numbers may differ slightly, such as \`3.12.8\` or \`3.14.0\`), and closes immediately, returning your [[prompt]].
5. **When you run \`where.exe python\` (Windows) or \`which python3\` (macOS/Linux)**, the computer performs that same PATH search and prints the full [[path]] of the winner instead of running Python. (On Windows, if you see \`...\\WindowsApps\\python.exe\` at the top, that is the Microsoft Store placeholder; if you see \`...\\Python313\\python.exe\` first, you are all set.)`,
  output: `Python 3.13.2`,
  mistakes: [
    {
      title: 'Using one dash (-version) instead of two dashes (--version)',
      md: 'Many flags have a single-letter short form (like `-V`) and a full-word form with two dashes (`--version`). Typing `--version` with only one dash confuses Python.',
      code: { lang: 'terminal', src: `$ python -version` },
      error: `Unknown option: -e\nusage: python [option] ... [-c cmd | -m mod | file | -] [arg] ...\nTry \`python -h' for more information.`,
      fix: `Use **two hyphens** for full-word flags: \`python --version\` (or \`python3 --version\`). Alternatively, a single uppercase \`-V\` also works: \`python -V\`.`
    },
    {
      title: 'Typing python without --version and landing at >>>',
      md: 'If you forget `--version`, Python opens its interactive shell (`>>>`), where normal terminal commands like `ls` or `cd` do not work.',
      code: { lang: 'terminal', src: `$ python\n>>> cd Desktop` },
      error: `  File "<stdin>", line 1\n    cd Desktop\n       ^^^^^^^\nSyntaxError: invalid syntax`,
      fix: `You are inside Python's interactive prompt (\`>>>\`), not your regular terminal! Type \`exit()\` and press **Enter** (or press **Ctrl+Z** then **Enter** on Windows, **Ctrl+D** on macOS/Linux) to return to your normal terminal prompt.`
    },
    {
      title: 'Seeing "not recognized" when Python actually is installed',
      md: 'You ran the installer while PowerShell was already open, or forgot to tick PATH.',
      code: { lang: 'terminal', src: `$ python --version` },
      error: `python : The term 'python' is not recognized as the name of a cmdlet, function, script file, or operable program.`,
      fix: `First close PowerShell completely and open a fresh PowerShell window. If \`python --version\` still fails, try \`py --version\`. If \`py\` works, re-run the Python installer, click **Modify**, and tick **Add Python to environment variables**.`
    }
  ],
  exercise: {
    md: `Open your terminal and run **two** checks:

1. Check your Python version using the right command for your OS.
2. Ask your terminal *where* that Python executable lives (\`where.exe python\` on Windows PowerShell, or \`which python3\` on macOS/Linux).

Write both commands you would run on your machine below.`,
    starter: {
      lang: 'terminal',
      src: `$ # 1. Check version here
$ # 2. Check executable location here`
    },
    hints: [
      'On Windows PowerShell, use python --version and where.exe python (with .exe at the end).',
      'On macOS and Linux, use python3 --version and which python3.',
      'Remember to use two dashes (--) in front of version.'
    ],
    solution: {
      lang: 'terminal',
      src: `$ python --version
$ where.exe python`
    },
    solutionMd: `On **Windows PowerShell**: \`python --version\` (or \`py --version\`) and \`where.exe python\`.

On **macOS & Linux**: \`python3 --version\` and \`which python3\`. Knowing both commands lets you confirm not only *that* Python is installed, but *which copy* of Python your terminal is running.`
  },
  quiz: [
    {
      q: 'In Python 3.13.2, what do the three numbers stand for?',
      answer: 1,
      options: [
        ['Year, month, and day of release', 'No. Version numbers are not calendar dates.'],
        ['Major, minor, and patch version', 'Yes! 3 is the major version, 13 is the minor feature release, and 2 is the patch (bug-fix) number.'],
        ['Minimum RAM, disk space, and CPU cores', 'No. They describe the software release, not hardware specs.']
      ]
    },
    {
      q: 'On Windows, what does the py command do?',
      answer: 2,
      options: [
        ['It deletes old Python files', 'No. It never deletes files.'],
        ['It opens the Microsoft Store', 'No. py is installed by python.org and avoids the Microsoft Store placeholder.'],
        ['It launches Python even if python is missing from PATH', 'Yes! The py launcher locates your installed Python automatically.']
      ]
    },
    {
      q: 'You accidentally typed python without --version and now your terminal shows >>>. How do you return to your normal terminal?',
      answer: 0,
      options: [
        ['Type exit() and press Enter', 'Yes! exit() closes Python\'s interactive prompt and brings back your terminal prompt.'],
        ['Type python --version at >>>', 'No. >>> expects Python code, so typing a terminal command there causes an error (here a NameError).'],
        ['Uninstall and reinstall Python', 'No need! Your install is working. You are inside interactive Python.']
      ]
    },
    {
      q: 'Why does typing python --version with a single dash (python -version) fail?',
      answer: 1,
      options: [
        ['Python ignores the word version', 'No. Python treats a single dash as short single-letter flags.'],
        ['Full-word flags like --version require two hyphens', 'Yes! With one hyphen, Python reads -v -e -r... and stops on unknown option -e.'],
        ['The terminal strips hyphens automatically', 'No. The terminal passes -version directly to Python.']
      ]
    }
  ],
  recap: [
    'Use python --version or py --version on Windows, and python3 --version on macOS and Linux.',
    'Version numbers follow major.minor.patch (for example 3.13.2); any 3.12 or newer release works for this course.',
    '"Not recognized" or "command not found" means the terminal could not find that command name in its PATH list: check with where.exe python (Windows) or which python3 (macOS/Linux).',
    'If you see >>> after typing python, type exit() and press Enter to leave interactive mode.'
  ]
};

/* =========================================================================
   m1-3: Installing VS Code and the Python extension
   ========================================================================= */
window.LESSONS['m1-3'] = {
  id: 'm1-3',
  minutes: 20,
  goal: [
    'install Visual Studio Code (VS Code) and Microsoft\'s official Python extension',
    'open a project folder in VS Code and create your first Python file (hello.py)',
    'select the right Python interpreter and run your file with both the Run button and the integrated terminal'
  ],
  analogy: {
    icon: '📝',
    md: `You could write Python in Notepad or TextEdit, the same way you could write a novel on sticky notes. It works, yet it fights you the whole way.

A [[code editor]] like **VS Code** is more like a dedicated carpenter's workbench. Every tool has a hook within reach: your files sit in a sidebar on the left, your code gets helpful colors ([[syntax highlighting]]) so typos jump out, and a built-in [[terminal]] sits right at the bottom of the window.

Installing Microsoft's Python [[extension]] is like adding Python-specific jigs to that workbench so it knows how to check your Python grammar and run your files with one click.`
  },
  explain: `Now that Python is installed, you need a comfortable place to write and save Python files (also called [[scripts|script]]). In this course we use **Visual Studio Code** (VS Code), a free, beginner-friendly [[code editor]] made by Microsoft that runs identically on Windows, macOS, and Linux.

:::note VS Code vs. Visual Studio
On the download page, make sure you download **Visual Studio Code** (blue ribbon icon), **not** "Visual Studio" (purple icon). They are completely different programs; Visual Studio Code is lightweight, free, and works on every OS.
:::

### Step 1: Install VS Code and Microsoft's Python extension

1. Download VS Code from **[code.visualstudio.com](https://code.visualstudio.com/)** and run the installer for your OS. (On Windows, ticking "Add 'Open with Code' action" is handy if you want it, and leave "Add to PATH" ticked.)
2. Open VS Code.
3. Click the **Extensions** icon on the far-left sidebar (four little squares, or press **Ctrl+Shift+X** on Windows/Linux, **Cmd+Shift+X** on macOS).
4. Type \`Python\` in the search box.
5. Click the very first result named **Python**, published by **Microsoft** (check that the publisher line says \`Microsoft\`; there are many community add-ons with similar names). Click **Install**.

### Step 2: Open a folder (not only a single file)

A very common beginner trap is choosing *File -> New File* right away without opening a folder first. In VS Code, **projects live in folders**. When you open a folder:

- The Explorer sidebar shows all your project files neatly together.
- VS Code's built-in terminal starts right inside that folder.
- VS Code remembers which Python [[interpreter]] and [[virtual environment]] belong to that project.

Try this now:
1. Create an empty folder on your computer, for example \`pyweb-intro\` inside your Documents or Desktop.
2. In VS Code, choose **File -> Open Folder...** (on macOS: **File -> Open...**) and select \`pyweb-intro\`. If VS Code asks *"Do you trust the authors of the files in this folder?"*, click **Yes, I trust the authors**.

### Step 3: Create \`hello.py\` and select your interpreter

1. In the left Explorer sidebar, hover over \`PYWEB-INTRO\` and click the **New File** icon (a page with a \`+\`).
2. Name the file \`hello.py\` and press **Enter**. Make sure it ends in **\`.py\`**. That tells both VS Code and Python that this file holds Python code.
3. Type the two lines shown in the code example below, then save the file with **Ctrl+S** (Windows/Linux) or **Cmd+S** (macOS). Notice that while a file has unsaved changes, VS Code shows a **solid dot** next to its name on the tab; once saved, the dot turns back into an \`X\`.
4. Look at the **bottom-right corner** of the blue/dark status bar in VS Code. You should see something like \`3.13.2\` (your Python version). If it says **Select Interpreter**, click it, or open the Command Palette (**Ctrl+Shift+P** / **Cmd+Shift+P**), type \`Python: Select Interpreter\`, and pick your Python interpreter (any version 3.12 or higher).

### Step 4: Run \`hello.py\` two ways

1. **With the Run button**: Look at the top-right corner of the editor tab for the **triangle Play icon** (Run Python File). Click it. VS Code opens a terminal panel at the bottom and runs your file!
2. **With the integrated terminal**: Click **Terminal -> New Terminal** in the top menu (or press **Ctrl** together with the **backtick key**, the key above **Tab**). In the terminal panel that appears at the bottom, type \`python hello.py\` (Windows) or \`python3 hello.py\` (macOS/Linux) and press **Enter**.`,
  diagram: 'program-flow',
  code: {
    lang: 'python',
    file: 'hello.py',
    src: `print("Hello from VS Code!")
print("Python is ready.")`,
    notes: {
      1: ['Calls Python\'s built-in print() function to display the text "Hello from VS Code!".', 'Gives you instant proof that VS Code can save and run a Python script.'],
      2: ['Prints a second line of text below the first.', 'Shows that Python reads your file from top to bottom, one line after another.']
    }
  },
  walkthrough: `When you click the **Run** button (or run \`python hello.py\` in VS Code's terminal), here is what happens step by step:

1. **VS Code checks that \`hello.py\` is saved** on disk inside your \`pyweb-intro\` folder.
2. **VS Code looks up the selected Python [[interpreter]]** (for example \`Python 3.13.2\`) and sends a command to its integrated [[terminal]] telling Python to run \`hello.py\`.
3. **The Python interpreter opens \`hello.py\`** and reads line 1: \`print("Hello from VS Code!")\`. It displays \`Hello from VS Code!\` in the terminal panel.
4. **Python moves to line 2**: \`print("Python is ready.")\`. It displays \`Python is ready.\` on the next line.
5. **Python reaches the end of the file** and stops cleanly, handing control back to your terminal [[prompt]].`,
  output: `Hello from VS Code!
Python is ready.`,
  mistakes: [
    {
      title: 'Naming the file hello instead of hello.py',
      md: 'If you leave off `.py`, Windows or VS Code treats the file as plain text (`hello` or `hello.txt`). You get no colors, no autocomplete, and no Run button.',
      code: { lang: 'terminal', src: `$ python hello.py` },
      error: `C:\\Users\\sam\\AppData\\Local\\Programs\\Python\\Python313\\python.exe: can't open file 'C:\\\\Users\\\\sam\\\\pyweb-intro\\\\hello.py': [Errno 2] No such file or directory`,
      fix: `Right-click the file in VS Code's Explorer sidebar, choose **Rename**, and make sure the name ends in \`.py\` (\`hello.py\`).`
    },
    {
      title: 'Forgetting to save before running',
      md: 'You edited `hello.py`, saw a dot on the editor tab, and immediately ran `python hello.py` in the terminal. Python reads the file from your disk, not unsaved text in memory, so it runs the last saved version. If you never saved the file, that version is empty and nothing is printed; if you saved earlier, you see the old output.',
      code: { lang: 'text', src: `Tab shows:  hello.py ●   (unsaved dot!)` },
      error: `(no error message: terminal prints nothing at all)`,
      fix: `Always press **Ctrl+S** (Windows/Linux) or **Cmd+S** (macOS) before running, until the dot on the tab disappears. (You can also turn on **File -> Auto Save** in VS Code.)`
    },
    {
      title: 'Selecting no interpreter or the wrong Python version',
      md: 'You have not installed Microsoft\'s Python extension yet, or VS Code has not been told which Python on your machine to use.',
      code: { lang: 'text', src: `Bottom-right status bar shows:  Select Interpreter` },
      error: `Python was not found; run without arguments to install from the Microsoft Store, or disable this shortcut from Settings.`,
      fix: `Confirm Microsoft's **Python** extension is installed, then press **Ctrl+Shift+P** (or **Cmd+Shift+P**), run **Python: Select Interpreter**, and choose your Python 3.12+ installation.`
    }
  ],
  exercise: {
    md: `Open VS Code on your computer and complete this checklist:

1. Install the official **Python** extension by **Microsoft**.
2. Create and open a folder named \`pyweb-intro\`.
3. Inside that folder, create \`hello.py\` with two \`print(...)\` lines of your choice, save it, select your Python 3.12+ interpreter, and run it **both** with the top-right Run button and from VS Code's integrated terminal.

In the box below, record the exact interpreter path or version shown in VS Code's bottom-right status bar and the terminal command you used.`,
    starter: {
      lang: 'text',
      src: `Interpreter shown in VS Code: 
Command I ran in VS Code terminal: `
    },
    hints: [
      'Click the version number in the bottom-right corner of VS Code to see which Python interpreter is active.',
      'Open the integrated terminal in VS Code via Terminal -> New Terminal.',
      'Type python hello.py (Windows) or python3 hello.py (macOS/Linux) inside that terminal.'
    ],
    solution: {
      lang: 'text',
      src: `Interpreter shown in VS Code: 3.13.2
Command I ran in VS Code terminal: python hello.py`
    },
    solutionMd: `Once VS Code shows your Python 3.12+ version in the bottom-right status bar and running \`hello.py\` prints your message in the bottom terminal panel, your editor is completely configured for the course.`
  },
  quiz: [
    {
      q: 'Why should you use File -> Open Folder in VS Code instead of creating a loose file with no folder open?',
      answer: 1,
      options: [
        ['VS Code refuses to highlight syntax unless a folder is open', 'No. Syntax highlighting works on single files too, though project features work best with a folder.'],
        ['Opening a folder anchors your Explorer sidebar, integrated terminal, and Python interpreter settings in one workspace', 'Yes! Every web project you build has multiple files and a virtual environment inside one folder.'],
        ['Python cannot print text unless the file is inside a folder named pyweb', 'No. Any folder name works; opening the folder in VS Code is what keeps things organized.']
      ]
    },
    {
      q: 'What does a solid dot next to hello.py on a VS Code editor tab mean?',
      answer: 0,
      options: [
        ['You have unsaved edits that have not been written to disk yet', 'Yes! Press Ctrl+S (or Cmd+S) to save before running your script.'],
        ['Your code has a syntax error', 'No. Errors show as red squiggles or numbers, whereas a dot means unsaved changes.'],
        ['Python is currently running that file', 'No. Running files happens in the terminal panel below.']
      ]
    },
    {
      q: 'Which extension should you install in VS Code for Python support?',
      answer: 2,
      options: [
        ['Any extension with a snake icon', 'No. Several third-party extensions exist; stick to the official one.'],
        ['Microsoft Word Formatter', 'No. Code editors should never format code like a word processor.'],
        ['The "Python" extension published by Microsoft', 'Yes! It adds syntax support, interpreter selection, and the Run button.']
      ]
    },
    {
      q: 'How can you change which Python interpreter VS Code uses for your current folder?',
      answer: 1,
      options: [
        ['Reinstall VS Code from scratch', 'No need! Switching interpreters takes two clicks inside VS Code.'],
        ['Click the Python version in the bottom-right status bar (or run Python: Select Interpreter)', 'Yes! That opens a list of every Python and virtual environment VS Code found on your computer.'],
        ['Rename your .py file to .python', 'No. Python files always use the .py extension.']
      ]
    }
  ],
  recap: [
    'Install Visual Studio Code (not Visual Studio) and add the official "Python" extension by Microsoft.',
    'Always open your project folder in VS Code via File -> Open Folder before creating files.',
    'Save Python files with a .py extension and press Ctrl+S / Cmd+S whenever you see the unsaved dot on the tab.',
    'Check the bottom-right status bar to confirm your Python 3.12+ interpreter is selected, then run your script with the Play button or Terminal -> New Terminal.'
  ]
};

/* =========================================================================
   m1-4: Terminal basics: moving around and running files
   ========================================================================= */
window.LESSONS['m1-4'] = {
  id: 'm1-4',
  minutes: 25,
  goal: [
    'open a terminal on Windows, macOS, Linux, or inside VS Code',
    'check where you are with pwd and inspect folder contents with ls (and flags like -la or -Force)',
    'create folders with mkdir and move between folders with cd and cd .. to run a Python file'
  ],
  analogy: {
    icon: '🧭',
    md: `Imagine your computer's folders as rooms inside a big house.

When you use Finder or File Explorer, you double-click doors to walk from room to room and look around with your eyes. When you use the [[terminal]], you are still walking from room to room, except you send text commands instead of clicking.

The room you are standing in right now is called your [[working directory]]. Every command you type acts inside that room unless you tell it otherwise.`
  },
  explain: `Every Python web developer uses the [[terminal]] every single day. It may not look fancy, but once you know five short commands, it is faster and clearer than hunting through nested menus.

### Opening a terminal

- **Inside VS Code (easiest while coding)**: Click **Terminal -> New Terminal** (or press **Ctrl** together with the **backtick key**, the key above **Tab**). It opens directly inside your currently open project folder!
- **Windows standalone**: Press the **Windows key**, type \`PowerShell\`, and press **Enter**.
- **macOS standalone**: Press **Command + Space**, type \`Terminal\`, and press **Enter**.
- **Linux standalone**: Press **Ctrl + Alt + T**.

### The five essential commands

Every terminal command has up to three parts separated by spaces: **\`command\`**, optional **[[flags|flag]]** (starting with \`-\` or \`--\`), and optional **[[arguments|argument (command)]]** (such as a folder or file name).

1. **\`pwd\`: Print Working Directory ("Where am I standing?")**
   Works on Windows PowerShell, macOS, and Linux. It prints the full [[path]] of your current folder, for example \`C:\\Users\\sam\` or \`/Users/sam\`.

2. **\`ls\` (and \`dir\`): List ("What is in this room?")**
   Shows the files and subfolders inside your current folder. Both \`ls\` and \`dir\` work in Windows PowerShell, while macOS and Linux use \`ls\`.
   - On **macOS & Linux**, adding flags changes what \`ls\` shows: **\`ls -la\`** combines two single-letter flags: **\`-l\`** (long format: shows file sizes, dates, and permissions) and **\`-a\`** (all files: includes hidden files starting with a dot, like \`.venv\`).
   - On **Windows PowerShell**, hidden files are shown with the **\`-Force\`** flag: **\`ls -Force\`** (or \`dir -Force\`).

3. **\`mkdir\`: Make Directory ("Build a new room")**
   Creates a new folder inside your current folder, as in \`mkdir projects\`.
   - On **macOS & Linux**, adding the **\`-p\`** flag (**\`mkdir -p projects/hello-app\`**) creates parent folders automatically if \`projects\` does not exist yet (and does not complain if it already exists).
   - On **Windows PowerShell**, \`mkdir projects\\hello-app\` creates intermediate folders automatically without needing a flag.

4. **\`cd\`: Change Directory ("Walk into a room")**
   Moves you into another folder:
   - \`cd hello-app\` walks into the \`hello-app\` subfolder.
   - **\`cd ..\`** walks **up one level** to the [[parent directory]] (note the space between \`cd\` and \`..\`!).
   - **\`cd ~\`** jumps straight back to your [[home directory]] from anywhere.
   - If a folder name contains a space, wrap it in quotes: \`cd "My Projects"\`.

5. **Running a Python file: \`python hello.py\` / \`python3 hello.py\`**
   Runs the file \`hello.py\` inside your current [[working directory]]. If you are standing in the wrong folder, Python cannot see \`hello.py\` and will report \`No such file or directory\`.

:::tip Press Tab to autocomplete names
You never have to type long folder or file names letter by letter! Type the first two or three letters, such as \`cd proj\`, and press the **Tab** key. The [[shell]] fills in the rest of the name for you, and adds quotes automatically if the name has spaces.
:::`,
  code: [
    {
      label: 'Windows PowerShell',
      lang: 'terminal',
      src: `$ pwd

Path
----
C:\\Users\\sam

$ mkdir projects\\hello-app

    Directory: C:\\Users\\sam\\projects

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d-----        12/20/2026   2:08 PM                hello-app

$ cd projects\\hello-app
$ ls -Force

    Directory: C:\\Users\\sam\\projects\\hello-app

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
-a----        12/20/2026   2:10 PM             33 hello.py

$ python hello.py
Hello from the terminal!
$ cd ..
$ pwd

Path
----
C:\\Users\\sam\\projects`,
      notes: {
        1: ['Runs pwd (Print Working Directory) with no arguments.', 'Shows which folder PowerShell is currently standing in before you move or create anything.'],
        3: ['PowerShell prints its answers as small tables. "Path" is the column heading.', 'The heading and the dashes under it are part of the output, not something you type.'],
        5: ['Output of pwd: your home directory on Windows.', 'Confirms you are starting in C:\\Users\\sam.'],
        7: ['Runs mkdir (Make Directory) to create a projects folder and a hello-app folder inside it.', 'PowerShell\'s mkdir automatically creates any missing parent folders along the path.'],
        9: ['PowerShell reports which folder it created the new folder in.', 'Unlike macOS and Linux, PowerShell\'s mkdir prints a short report of what it made.'],
        13: ['The new hello-app folder. The d in the Mode column means "directory" (folder).', 'Confirms the folder now exists. mkdir did not move you into it.'],
        15: ['Runs cd (Change Directory) with the relative path projects\\hello-app.', 'Moves your working directory inside the new hello-app folder.'],
        16: ['Runs ls (list files) with the -Force flag.', 'In PowerShell, ls lists folder contents and -Force also shows hidden files and folders. (On Windows, a name starting with a dot, like .venv, is not hidden, so plain ls shows it too.)'],
        18: ['The heading tells you which folder is being listed.', 'Here it confirms you are now inside hello-app.'],
        22: ['hello.py, a new file saved into hello-app from VS Code after the mkdir step. It holds one line: print("Hello from the terminal!"). 33 is its size in bytes.', 'Confirms hello.py is in your current working directory, so Python will find it.'],
        24: ['Runs the python interpreter with hello.py as its argument.', 'Executes the Python script inside the current folder.'],
        25: ['Output printed by hello.py.', 'Proves Python found hello.py and ran it cleanly.'],
        26: ['Runs cd with the .. argument (parent directory).', 'Walks one folder back up from hello-app to projects.'],
        27: ['Runs pwd once more after moving up.', 'Verifies that cd .. moved you up one level.'],
        31: ['Output of pwd: C:\\Users\\sam\\projects.', 'Confirms you left hello-app and are standing in projects.']
      }
    },
    {
      label: 'macOS & Linux',
      lang: 'terminal',
      src: `$ pwd
/Users/sam
$ mkdir -p projects/hello-app
$ cd projects/hello-app
$ pwd
/Users/sam/projects/hello-app
$ ls -la
total 8
drwxr-xr-x  3 sam  staff   96 Dec 20 14:10 .
drwxr-xr-x  3 sam  staff   96 Dec 20 14:10 ..
-rw-r--r--  1 sam  staff   33 Dec 20 14:10 hello.py
$ python3 hello.py
Hello from the terminal!
$ cd ..
$ pwd
/Users/sam/projects`,
      notes: {
        1: ['Runs pwd (Print Working Directory).', 'Shows the exact path of the folder your terminal is currently standing in.'],
        2: ['Output of pwd: your home directory (/Users/sam on macOS, or /home/sam on Linux).', 'Confirms your starting point before creating folders.'],
        3: ['Runs mkdir with the -p flag and path projects/hello-app.', 'The -p ("parents") flag creates projects first if missing, then hello-app inside it, without error if either already exists.'],
        4: ['Runs cd (Change Directory) into projects/hello-app.', 'Moves your terminal inside the hello-app folder.'],
        5: ['Runs pwd to check your new location.', 'Verifies the cd command worked.'],
        6: ['Output of pwd: /Users/sam/projects/hello-app.', 'Shows you are now standing inside hello-app.'],
        7: ['Runs ls with two combined flags: -l (long detail view) and -a (all files, including hidden ones starting with a dot).', 'Lets you see file sizes as well as hidden items like .venv or .gitignore.'],
        8: ['Summary block count printed by ls -l.', 'Part of the standard Unix long-listing header.'],
        9: ['The "." entry represents the current folder itself.', 'Always shown by ls -a.'],
        10: ['The ".." entry represents the parent folder one level up.', 'Also always shown by ls -a; matches what cd .. uses.'],
        11: ['Shows hello.py (a new one-line file saved into hello-app from VS Code after the mkdir step) with its permissions, owner, size in bytes, date, and filename.', 'Confirms hello.py is in your working directory.'],
        12: ['Runs python3 with hello.py as its argument.', 'Executes the script from top to bottom.'],
        13: ['Output printed by hello.py.', 'Confirms Python found and ran your script.'],
        14: ['Runs cd with .. (the parent directory shortcut).', 'Moves your working directory up one level out of hello-app.'],
        15: ['Runs pwd to confirm where cd .. took you.', 'Checks your updated location.'],
        16: ['Output of pwd: /Users/sam/projects.', 'Confirms you are now standing in the parent projects folder.']
      }
    }
  ],
  walkthrough: `Let's trace which folder your terminal is standing in after every single command (using \`sam\` as an example username):

1. **Before any command**: You open a fresh terminal. You start in your [[home directory]]:
   - Windows PowerShell: \`C:\\Users\\sam\`
   - macOS: \`/Users/sam\`
   - Linux: \`/home/sam\`
2. **\`pwd\`** prints that exact starting path. (PowerShell puts a small \`Path\` heading above it.) Nothing changes; you are still in your home directory.
3. **\`mkdir projects\\hello-app\`** (Windows) or **\`mkdir -p projects/hello-app\`** (macOS/Linux) creates two nested folders inside your home directory. Note that **\`mkdir\` does NOT move you into the new folder**. You are still standing in your home directory!
4. **\`cd projects\\hello-app\`** (or \`cd projects/hello-app\`) walks down two levels. Your working directory is now \`C:\\Users\\sam\\projects\\hello-app\` (Windows) or \`/Users/sam/projects/hello-app\` (macOS).
5. **\`pwd\`** (macOS/Linux) confirms you arrived inside \`hello-app\`. On Windows, the \`Directory:\` heading printed by the next command tells you the same thing.
6. **\`ls -Force\`** (Windows) or **\`ls -la\`** (macOS/Linux) peeks inside \`hello-app\` and lists \`hello.py\` (along with hidden dot-entries on macOS/Linux). To follow along, first open the new \`hello-app\` folder in VS Code and save a file named \`hello.py\` there containing \`print("Hello from the terminal!")\`. Without it, the folder is empty and the next command fails. Your working directory is still \`hello-app\`.
7. **\`python hello.py\`** (or \`python3 hello.py\`) looks inside your current folder (\`hello-app\`), finds \`hello.py\`, runs it, and prints \`Hello from the terminal!\`.
8. **\`cd ..\`** steps up one level to the [[parent directory]]. Your working directory is now \`C:\\Users\\sam\\projects\` (Windows) or \`/Users/sam/projects\` (macOS).
9. **\`pwd\`** confirms you are now standing in \`projects\`. Notice that if you tried \`python hello.py\` here, it would fail because \`hello.py\` lives inside \`hello-app\`, one room down!`,
  output: `C:\\Users\\sam\\projects\\hello-app
Hello from the terminal!
C:\\Users\\sam\\projects`,
  mistakes: [
    {
      title: 'Running python hello.py while standing in the wrong folder',
      md: 'You created `hello.py` inside `projects/hello-app`, yet your terminal is still standing in your home directory.',
      code: { lang: 'terminal', src: `$ pwd\n/Users/sam\n$ python3 hello.py` },
      error: `python3: can't open file '/Users/sam/hello.py': [Errno 2] No such file or directory`,
      fix: `Look at the path in the error (\`/Users/sam/hello.py\`)! Run \`ls\` to check what is in your current folder, then \`cd projects/hello-app\` to walk into the folder that actually holds \`hello.py\`.`
    },
    {
      title: 'Forgetting quotes around a folder name with spaces',
      md: 'Without quotes, the terminal treats spaces as separators between multiple arguments.',
      code: { lang: 'terminal', src: `$ cd My Projects` },
      error: `bash: cd: too many arguments`,
      fix: `(On macOS, zsh words the same problem differently: \`cd: string not in pwd: My\`.) Put double quotes around any path containing spaces: \`cd "My Projects"\` (and in PowerShell, \`cd "My Projects"\` avoids \`A positional parameter cannot be found that accepts argument 'Projects'\`). Even better, name coding folders with hyphens like \`my-projects\` so you never need quotes!`
    },
    {
      title: 'Forgetting the space in cd ..',
      md: 'Typing `cd..` glued together without a space makes the shell on macOS and Linux search for a program named `cd..`. (Windows PowerShell happens to accept `cd..` as a built-in shortcut, so it works there, but the habit fails as soon as you use another computer.)',
      code: { lang: 'terminal', src: `$ cd..` },
      error: `zsh: command not found: cd..`,
      fix: `Always put a space between the command (\`cd\`) and its argument (\`..\`): \`cd ..\`.`
    }
  ],
  exercise: {
    md: `Write a sequence of terminal commands (for your OS) that does all four steps in order:

1. Check your current working directory.
2. Create a folder named \`pyweb-practice\` inside your current folder.
3. Move into \`pyweb-practice\`, and print your new working directory to confirm.
4. Move back up one level to the parent folder.`,
    starter: {
      lang: 'terminal',
      src: `$ # Step 1: check where you are
$ # Step 2: create pyweb-practice
$ # Step 3: move into it and confirm
$ # Step 4: move back up one level`
    },
    hints: [
      'Use pwd to print your current working directory.',
      'Use mkdir pyweb-practice to create the folder, then cd pyweb-practice to step inside it.',
      'Remember the space in cd .. to walk back up one level.'
    ],
    solution: {
      lang: 'terminal',
      src: `$ pwd
$ mkdir pyweb-practice
$ cd pyweb-practice
$ pwd
$ cd ..`
    },
    solutionMd: `These five commands work identically in **Windows PowerShell**, **macOS Terminal**, and **Linux Terminal**! Notice that \`mkdir\` creates the folder without moving you, so you always follow it with \`cd\` when you want to step inside.`
  },
  quiz: [
    {
      q: 'After you run mkdir my-app, which folder is your terminal standing in?',
      answer: 0,
      options: [
        ['The same folder you were already in: mkdir creates the folder without moving you', 'Yes! You still need cd my-app to step inside the new folder.'],
        ['Inside my-app automatically', 'No. mkdir only creates the folder; cd changes your working directory.'],
        ['Your computer\'s root directory', 'No. You stay right where you were.']
      ]
    },
    {
      q: 'In the command ls -la on macOS or Linux, what do the -l and -a flags mean?',
      answer: 2,
      options: [
        ['-l means "locate" and -a means "alphabetical"', 'No. Both flags control how ls displays items in your current folder.'],
        ['-l means "large" and -a means "ascending"', 'No. Check the notes on ls -la above.'],
        ['-l shows long details (size, date) and -a shows all files including hidden dot-files', 'Yes! Together they reveal hidden files like .venv and .gitignore along with their details.']
      ]
    },
    {
      q: 'What does cd .. do?',
      answer: 1,
      options: [
        ['Deletes the current folder', 'No! cd only moves you; it never deletes anything.'],
        ['Moves your working directory up one level to the parent directory', 'Yes! In every OS terminal, .. stands for the parent folder.'],
        ['Jumps to the top of your hard drive', 'No. .. moves one step up; ~ jumps to your home directory.']
      ]
    },
    {
      q: 'You see the error: python: can\'t open file \'hello.py\': [Errno 2] No such file or directory. What is the most common reason?',
      answer: 0,
      options: [
        ['Your terminal\'s working directory is a different folder from where hello.py is saved', 'Yes! Run pwd and ls to check where you are standing, then cd into the folder that holds hello.py.'],
        ['Python is not installed', 'No. Python itself started and printed that error. The only problem is that it could not find hello.py in the current folder.'],
        ['Your file needs a capital H', 'On Windows filenames ignore case, though matching exact spelling is always best; the main cause is standing in the wrong folder.']
      ]
    }
  ],
  recap: [
    'pwd tells you which folder (working directory) you are currently standing in.',
    'ls (or ls -la on macOS/Linux, ls -Force on PowerShell) lists files and hidden folders in your current directory.',
    'mkdir creates a folder (use mkdir -p on macOS/Linux for nested folders); cd moves into a folder; cd .. moves up one level.',
    'Running python hello.py (or python3 hello.py) looks for hello.py inside your current working directory.'
  ]
};

/* =========================================================================
   m1-5: Virtual environments: a clean box for each project
   ========================================================================= */
window.LESSONS['m1-5'] = {
  id: 'm1-5',
  minutes: 25,
  goal: [
    'explain why every Python project gets its own virtual environment',
    'create a .venv folder with python -m venv .venv and understand the -m flag',
    'activate and deactivate a virtual environment on PowerShell, Command Prompt, macOS, and Linux, including fixing PowerShell\'s execution-policy error'
  ],
  analogy: {
    icon: '🍱',
    md: `Imagine packing lunch for two different people: one loves spicy peanut sauce, and the other has a peanut allergy. You would never toss both lunches loose into the same shared backpack. You pack **separate lunchboxes**.

A [[virtual environment]] is a separate lunchbox for each Python project.

Suppose Project A is an older blog built with Flask 2.3, and Project B is a new to-do app built with Flask 3.1. If you installed packages into one global Python folder, upgrading to Flask 3.1 for Project B would overwrite Flask 2.3 and break Project A. Giving each project its own private box keeps them safely isolated forever.`
  },
  explain: `Once you start building real web apps, you will install third-party [[packages|package]] such as [[Flask|flask]]. Instead of dumping all of those packages into your computer's main Python folder, Python developers create a [[virtual environment]] inside each project folder.

### What \`python -m venv .venv\` actually does

To create a virtual environment inside your current project folder, you run:

- **Windows**: \`python -m venv .venv\`
- **macOS & Linux**: \`python3 -m venv .venv\`

Let's read every piece of that command:
- **\`python\`** (or \`python3\`): runs your installed Python interpreter.
- **\`-m\`**: a [[flag]] meaning **"run a module (a ready-made Python tool) as a command."** Python finds the tool by its name, so you do not need to know where its file is. (Never name your own file \`venv.py\` or \`pip.py\`: Python looks in your current folder first and would run your file instead.)
- **\`venv\`**: Python's built-in tool for making virtual environments.
- **\`.venv\`**: the name of the new folder it creates right inside your project. Starting the name with a dot (\`.\`) is a widely followed convention: it marks the folder as project support machinery rather than code you wrote, and VS Code automatically detects a folder named \`.venv\`.

### Activating the box (and the PowerShell rule)

Creating \`.venv\` only builds the box. To step *inside* it so that \`python\` and \`pip\` use that project's private copies, you **[[activate]]** it. Each terminal uses a slightly different activation command:

- **Windows PowerShell**: \`.venv\\Scripts\\Activate.ps1\`
- **Windows [[Command Prompt|command prompt]] (cmd)**: \`.venv\\Scripts\\activate.bat\`
- **macOS & Linux**: \`source .venv/bin/activate\`

Notice the \`source\` keyword on macOS and Linux! Normally when you run a script, it starts in a tiny temporary sub-shell and disappears when finished. \`source\` tells your current shell: "Apply these settings directly to *this* terminal window."

:::warn Fixing PowerShell's "running scripts is disabled" error
The very first time you run \`.venv\\Scripts\\Activate.ps1\` in Windows PowerShell, Windows often blocks it for safety and prints:
*\`Activate.ps1 cannot be loaded because running scripts is disabled on this system.\`*

That is PowerShell's [[execution policy]] protecting you from random downloaded scripts. To allow scripts you created on your own machine (for your user account only), run this command **once**. If PowerShell asks *"Do you want to change the execution policy?"*, type \`Y\` and press **Enter**:

\`\`\`powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
\`\`\`

Here, \`-Scope CurrentUser\` changes the rule only for your Windows login (no admin rights needed), and \`RemoteSigned\` allows local scripts on your PC while still requiring a digital signature for scripts downloaded from the internet. After running that once, run \`.venv\\Scripts\\Activate.ps1\` again and it works!
:::

### How you know it is active (and how to leave)

When activation succeeds, your terminal [[prompt]] changes to show **\`(.venv)\`** at the front:

\`\`\`text
(.venv) PS C:\\Users\\sam\\projects\\todo-app>
\`\`\`

While \`(.venv)\` is visible, even on macOS and Linux you can type plain \`python\` (without the \`3\`) and it uses the Python inside \`.venv\`.

When you finish working on that project and want to step back out, type **\`deactivate\`** and press **Enter**. The \`(.venv)\` prefix disappears.

:::tip Never commit .venv to Git or GitHub
Inside \`.venv\` live thousands of copied files built specifically for your computer's OS. If you share your code later using [[Git|git]], **never include the \`.venv\` folder**. Instead, add \`.venv/\` to a [[.gitignore|gitignore]] file and share a tiny \`requirements.txt\` list (taught in the next lesson) so anyone can recreate the exact same box in seconds.
:::`,
  diagram: 'venv',
  code: [
    {
      label: 'Windows PowerShell',
      lang: 'terminal',
      src: `$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
(.venv) $ python --version
Python 3.13.2
(.venv) $ deactivate
$`,
      notes: {
        1: ['Runs Python\'s built-in venv module (-m venv) to create a virtual environment folder named .venv.', 'Creates an isolated copy of Python and pip inside your current project folder.'],
        2: ['Runs PowerShell\'s activation script inside .venv\\Scripts.', 'Updates your current PowerShell session\'s PATH so python and pip point inside .venv.'],
        3: ['Notice (.venv) at the start of the prompt; runs python --version inside the box.', 'Confirms the virtual environment\'s Python responds.'],
        4: ['Output printed by the virtual environment\'s Python.', 'Matches the Python version used to create .venv.'],
        5: ['Runs the deactivate command provided by the virtual environment.', 'Restores your terminal\'s PATH back to your normal system Python.'],
        6: ['The prompt returns without (.venv) in front.', 'Confirms you have exited the virtual environment.']
      }
    },
    {
      label: 'Windows Command Prompt (cmd)',
      lang: 'terminal',
      src: `$ python -m venv .venv
$ .venv\\Scripts\\activate.bat
(.venv) $ python --version
Python 3.13.2
(.venv) $ deactivate
$`,
      notes: {
        1: ['Uses -m venv to create a .venv folder in the current project.', 'Gives this project its own isolated package directory.'],
        2: ['Runs the Windows batch script activate.bat inside .venv\\Scripts.', 'Command Prompt uses .bat scripts instead of PowerShell\'s .ps1 scripts and is not blocked by execution policy.'],
        3: ['Notice (.venv) before the prompt; checks Python inside the environment.', 'Verifies activation worked.'],
        4: ['Prints the Python version inside .venv.', 'Confirms everything works inside the environment.'],
        5: ['Runs deactivate to exit the virtual environment.', 'Returns Command Prompt to normal system settings.'],
        6: ['The (.venv) prefix disappears from the prompt.', 'Confirms deactivation succeeded.']
      }
    },
    {
      label: 'macOS & Linux',
      lang: 'terminal',
      src: `$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python --version
Python 3.13.2
(.venv) $ deactivate
$`,
      notes: {
        1: ['Runs python3 with the -m flag to launch the built-in venv module and create .venv.', 'Builds an isolated environment inside the current folder.'],
        2: ['Uses source to run .venv/bin/activate inside your current terminal session.', 'Without source, the changes would vanish as soon as the script ended; source keeps them active in your window.'],
        3: ['With (.venv) active, plain python (even without 3) works and points to .venv.', 'Confirms the virtual environment is active and controlling python.'],
        4: ['Prints the Python version inside .venv.', 'Confirms the environment is ready for packages.'],
        5: ['Runs deactivate to leave the virtual environment.', 'Unsets the temporary PATH changes for this terminal window.'],
        6: ['The (.venv) prefix is gone.', 'You are back at your normal shell prompt.']
      }
    }
  ],
  walkthrough: `Let's trace what happens step by step from creating \`.venv\` to leaving it:

1. **You stand inside your project folder** (for example \`todo-app\`) and run \`python -m venv .venv\` (or \`python3 -m venv .venv\`).
2. **Python creates a new \`.venv\` folder** containing a link to Python, a fresh copy of \`pip\`, and an empty \`site-packages\` folder where this project's packages will live. On Windows, activation scripts go into \`.venv\\Scripts\\\`; on macOS and Linux, they go into \`.venv/bin/\`.
3. **You run the activation command** for your terminal (\`.venv\\Scripts\\Activate.ps1\`, \`.venv\\Scripts\\activate.bat\`, or \`source .venv/bin/activate\`). Activation does **not** move your [[working directory]]: you are still standing in \`todo-app\`. Instead, it temporarily places \`.venv\\Scripts\` (or \`.venv/bin\`) at the **very front** of this terminal window's [[PATH|path variable]].
4. **Your prompt adds \`(.venv)\`** to remind you which box is open. Whenever you type \`python\` or \`pip\` now, the terminal checks the front of PATH first and picks the copies inside \`.venv\`.
5. **When you type \`deactivate\`**, the script removes \`.venv\` from the front of PATH and removes \`(.venv)\` from your prompt. Your \`.venv\` folder and everything installed inside it stay safely on disk, waiting for next time you activate it!`,
  output: `Python 3.13.2`,
  mistakes: [
    {
      title: 'PowerShell blocks Activate.ps1 with an execution-policy error',
      md: 'On a fresh Windows computer, PowerShell blocks `.ps1` scripts by default.',
      code: { lang: 'terminal', src: `$ .venv\\Scripts\\Activate.ps1` },
      error: `.venv\\Scripts\\Activate.ps1 : File C:\\Users\\sam\\todo-app\\.venv\\Scripts\\Activate.ps1 cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies.`,
      fix: `Run \`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\` once in PowerShell and press **Enter**. If it asks *"Do you want to change the execution policy?"*, type \`Y\` and press **Enter**. Then run \`.venv\\Scripts\\Activate.ps1\` again. (\`-Scope CurrentUser\` limits the change to your own Windows account; \`RemoteSigned\` allows scripts made on your computer but still blocks unsigned scripts downloaded from the internet.)`
    },
    {
      title: 'Forgetting "source" on macOS or Linux',
      md: 'Running `.venv/bin/activate` directly without `source` in front fails because the file is meant to be sourced by your shell, not executed as a standalone program.',
      code: { lang: 'terminal', src: `$ .venv/bin/activate` },
      error: `zsh: permission denied: .venv/bin/activate`,
      fix: `Put \`source \` in front of the path: \`source .venv/bin/activate\`.`
    },
    {
      title: 'Creating .venv inside your home folder instead of a project folder',
      md: 'If you run `python -m venv .venv` right after opening a terminal without `cd`ing into your project folder first, you accidentally create a single `.venv` in `C:\\Users\\sam` or `/Users/sam` for everything.',
      code: { lang: 'terminal', src: `$ pwd\n/Users/sam\n$ python3 -m venv .venv` },
      error: `(no error: yet every project ends up sharing the same home-folder .venv)`,
      fix: `Always \`cd\` into your specific project folder (like \`cd projects/todo-app\`) *before* running \`python -m venv .venv\`. If you made one in your home folder by accident, run \`deactivate\` and delete that stray \`.venv\` folder.`
    },
    {
      title: 'Missing python3-venv on Ubuntu or Debian Linux',
      md: 'Ubuntu and Debian leave the `venv` support module in a separate OS package.',
      code: { lang: 'terminal', src: `$ python3 -m venv .venv` },
      error: `The virtual environment was not created successfully because ensurepip is not available. On Debian/Ubuntu systems, you need to install the python3-venv package.`,
      fix: `Run \`sudo apt update\` and \`sudo apt install -y python3-venv\`, delete the incomplete \`.venv\` folder with \`rm -rf .venv\` (\`-r\` deletes the folder and everything in it, \`-f\` skips the confirmation questions. **There is no undo and no trash can, so check that you typed exactly \`.venv\`**), and run \`python3 -m venv .venv\` again.`
    }
  ],
  exercise: {
    md: `Write the four terminal commands (for **your** operating system) to:

1. Move into a folder named \`my-site\` (assuming it exists inside your current folder).
2. Create a virtual environment named \`.venv\` inside \`my-site\`.
3. Activate that virtual environment.
4. Deactivate it when finished.`,
    starter: {
      lang: 'terminal',
      src: `$ # 1. Move into my-site
$ # 2. Create .venv
$ # 3. Activate .venv
$ # 4. Deactivate`
    },
    hints: [
      'Step 1 uses cd my-site.',
      'Step 2 uses python -m venv .venv (Windows) or python3 -m venv .venv (macOS/Linux).',
      'Step 3 uses .venv\\Scripts\\Activate.ps1 (PowerShell), .venv\\Scripts\\activate.bat (cmd), or source .venv/bin/activate (macOS/Linux).'
    ],
    solution: {
      lang: 'terminal',
      src: `$ cd my-site
$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
$ deactivate`
    },
    solutionMd: `On **Windows PowerShell**, you use \`.venv\\Scripts\\Activate.ps1\` (after running \`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\` once if blocked). On **macOS & Linux**, replace line 2 with \`python3 -m venv .venv\` and line 3 with \`source .venv/bin/activate\`. On **Windows cmd**, line 3 is \`.venv\\Scripts\\activate.bat\`.`
  },
  quiz: [
    {
      q: 'What does the -m flag do in python -m venv .venv?',
      answer: 1,
      options: [
        ['Creates a file named m.py', 'No. -m never creates a file named m.py.'],
        ['Tells Python to run its built-in venv module as a command', 'Yes! -m stands for "module": it runs venv from Python\'s standard library.'],
        ['Installs packages from the internet automatically', 'No. venv only creates an empty local environment; pip handles downloads.']
      ]
    },
    {
      q: 'In Windows PowerShell, you try to activate .venv and see "running scripts is disabled on this system." Which command fixes this safely for your user account?',
      answer: 0,
      options: [
        ['Set-ExecutionPolicy -Scope CurrentUser RemoteSigned', 'Yes! This allows local scripts you run for your own Windows user while keeping downloaded scripts restricted.'],
        ['python -m venv --force .venv', 'No. --force is not a fix for PowerShell\'s execution policy.'],
        ['source .venv/bin/activate', 'No. That is the macOS and Linux command.']
      ]
    },
    {
      q: 'How can you tell at a glance that a virtual environment is currently active in your terminal?',
      answer: 2,
      options: [
        ['Your terminal changes color to bright green', 'No. Terminal colors do not change automatically.'],
        ['You are moved inside the .venv folder', 'No. Your working directory stays in your project folder.'],
        ['Your prompt begins with (.venv)', 'Yes! The (.venv) prefix shows which virtual environment is currently active.']
      ]
    },
    {
      q: 'Why should you NEVER commit the .venv folder to Git or upload it to GitHub?',
      answer: 1,
      options: [
        ['Because Python deletes .venv if you upload it', 'No. Git would happily upload thousands of unnecessary files unless you tell it not to.'],
        ['Because .venv contains thousands of machine-specific files that anyone can rebuild cleanly from requirements.txt', 'Yes! Put .venv/ in .gitignore and share requirements.txt instead.'],
        ['Because virtual environments expire after 24 hours', 'No. A local .venv stays on your disk as long as you keep it.']
      ]
    }
  ],
  recap: [
    'Give every project its own virtual environment so packages never clash between projects.',
    'Create it inside your project folder with python -m venv .venv (Windows) or python3 -m venv .venv (macOS/Linux).',
    'Activate it with .venv\\Scripts\\Activate.ps1 (PowerShell), .venv\\Scripts\\activate.bat (cmd), or source .venv/bin/activate (macOS/Linux); look for (.venv) in your prompt.',
    'If PowerShell blocks Activate.ps1, run Set-ExecutionPolicy -Scope CurrentUser RemoteSigned once.',
    'Type deactivate to exit, and never commit the .venv folder to Git.'
  ]
};

/* =========================================================================
   m1-6: pip: installing packages
   ========================================================================= */
window.LESSONS['m1-6'] = {
  id: 'm1-6',
  minutes: 25,
  goal: [
    'install, inspect, and uninstall Python packages using python -m pip inside an activated virtual environment',
    'save and reinstall a project\'s dependencies using pip freeze > requirements.txt and pip install -r requirements.txt',
    'understand why "externally-managed-environment" happens on Linux/macOS and how a venv avoids it'
  ],
  analogy: {
    icon: '📦',
    md: `Python comes with a generous built-in toolbox (the [[standard library]]), yet it cannot include every web framework, image tool, or database connector on Earth.

Think of **[[PyPI|pypi]]** (the Python Package Index) as a huge free hardware warehouse of community-built [[packages|package]]. **[[pip]]** is your delivery courier: you tell pip *"Go fetch Flask"*, and it downloads [[Flask|flask]], plus any smaller helper parts Flask needs (called [[dependencies|dependency]]), and unpacks them neatly into your project's [[virtual environment]] lunchbox.

And \`requirements.txt\` is the **packing list** for that lunchbox, so you can hand the list to a teammate (or a web server) and have them pack the exact same ingredients with one command.`
  },
  explain: `Once your virtual environment is [[activated|activate]] (you see \`(.venv)\` at the start of your [[prompt]]), you are ready to install third-party [[packages|package]] with **[[pip]]**, Python's package installer.

### Always check for \`(.venv)\` first, and prefer \`python -m pip\`

Before installing any package, look at your terminal prompt and confirm \`(.venv)\` is there. Why? Because if \`.venv\` is *not* active, \`pip\` tries to install into your system-wide Python instead of your project's private box.

Even inside an active \`.venv\`, writing **\`python -m pip install flask\`** is slightly safer than bare \`pip install flask\`. Using \`-m pip\` guarantees that \`pip\` installs into the **exact same Python** that runs when you type \`python\`.

### The six \`pip\` commands you will use constantly

1. **\`python -m pip install flask\`**
   Downloads [[Flask|flask]] from [[PyPI|pypi]] and installs it into \`.venv\`. Flask depends on several smaller helper packages (such as \`Werkzeug\`, \`Jinja2\`, and \`click\`), so pip automatically installs those [[dependencies|dependency]] too.
2. **\`pip list\`**
   Shows every package currently installed inside your active virtual environment, along with its exact version number.
3. **\`pip show flask\`**
   Prints detailed information about one package: its version, short description, website, **Location** (confirming it lives inside \`.venv\`!), and **Requires** (which other packages it depends on).
4. **\`pip uninstall flask\`**
   Removes a package from \`.venv\`. pip prints which files will be removed and asks \`Proceed (Y/n)?\`. Type \`y\` and press **Enter** (or pass the \`-y\` flag to confirm right away).
5. **\`pip freeze > requirements.txt\`**
   \`pip freeze\` prints every installed package in \`name==version\` format (for example \`Flask==3.1.0\`). The **\`>\`** symbol is [[redirection]]: instead of printing that list on your screen, the terminal writes it into a file named [[requirements.txt]].
   (In the PowerShell that comes with Windows, \`>\` saves the file in a format that \`pip\` can read but Git cannot show well. That is no problem now. Lesson [7.3](#/lesson/m7-3) shows a better command for sharing the file.)
6. **\`pip install -r requirements.txt\`**
   When someone downloads your project from GitHub (or you deploy your app to a server), they create a fresh \`.venv\`, activate it, and run this command. The **\`-r\`** flag means **"read package names from this requirements file"** and installs every listed package at those exact versions.

:::warn The "externally-managed-environment" error on Linux & Homebrew
On modern Linux distributions (such as Ubuntu 24.04 or Debian 12+) and macOS Python installed via [[Homebrew|homebrew]], if you try to run \`pip install flask\` **without** activating a virtual environment first, Python stops you with:

\`error: externally-managed-environment\`

That is a safety guard! Your operating system uses Python internally for system menus and package tools, so it refuses to let \`pip\` alter global system packages. **Do not** bypass it with \`--break-system-packages\`. The intended solution is activating your \`.venv\` first: inside \`.venv\`, \`python -m pip install flask\` works without error every time.
:::`,
  code: {
    lang: 'terminal',
    src: `(.venv) $ python -m pip install flask
(.venv) $ pip list
Package      Version
------------ -------
blinker      1.9.0
click        8.1.8
Flask        3.1.0
itsdangerous 2.2.0
Jinja2       3.1.5
MarkupSafe   3.0.2
pip          25.0
Werkzeug     3.1.3
(.venv) $ pip show flask
Name: Flask
Version: 3.1.0
Summary: A simple framework for building complex web applications.
Location: /Users/sam/projects/todo-app/.venv/lib/python3.13/site-packages
Requires: blinker, click, itsdangerous, Jinja2, Werkzeug
(.venv) $ pip freeze > requirements.txt
(.venv) $ pip uninstall -y flask
Found existing installation: Flask 3.1.0
Uninstalling Flask-3.1.0:
  Successfully uninstalled Flask-3.1.0
(.venv) $ pip install -r requirements.txt`,
    notes: {
      1: ['With (.venv) active, runs pip via python -m to download and install Flask and its dependencies.', 'Using python -m pip guarantees Flask installs into the active virtual environment\'s Python.'],
      2: ['Lists every package currently installed inside .venv.', 'Lets you see Flask plus all the helper packages it pulled in automatically.'],
      3: ['Column header printed by pip list.', 'Shows package name and version columns.'],
      4: ['Divider line printed by pip list.', 'Separates headers from package rows.'],
      5: ['blinker: a dependency Flask uses for internal signals.', 'Installed automatically by pip when you requested Flask.'],
      6: ['click: the command-line helper library Flask uses.', 'Installed automatically as a Flask dependency.'],
      7: ['Flask itself at version 3.1.0.', 'Confirms the package you asked for is installed inside .venv.'],
      8: ['itsdangerous: helps Flask sign session cookies safely.', 'Installed automatically as a Flask dependency.'],
      9: ['Jinja2: the template engine Flask uses to render HTML pages.', 'Installed automatically as a Flask dependency.'],
      10: ['MarkupSafe: prevents HTML injection inside Jinja2 templates.', 'Installed automatically as a dependency of Jinja2 and Flask.'],
      11: ['pip itself. It was already inside .venv before you installed anything.', 'Every new virtual environment comes with its own copy of pip, so pip list shows it too. (pip freeze leaves it out, because it is a tool, not part of your app.)'],
      12: ['Werkzeug: the core HTTP toolkit underneath Flask.', 'Installed automatically as a Flask dependency.'],
      13: ['Inspects metadata for the flask package.', 'Useful for checking a package\'s version, dependencies, and install location. (pip show prints a few more lines, such as Home-page and License; they are trimmed here to keep the example short.)'],
      14: ['Prints the official package name.', 'Part of pip show output.'],
      15: ['Prints the installed version number.', 'Confirms which release of Flask is active.'],
      16: ['Prints a one-line summary of the package.', 'Helps verify you installed the package you meant to install.'],
      17: ['Shows the folder on disk where Flask was placed.', 'Seeing .venv inside this path proves Flask did not leak into system Python!'],
      18: ['Lists the packages Flask depends on.', 'Explains why pip list showed Flask plus six helper packages (and pip itself) instead of only Flask.'],
      19: ['Runs pip freeze and uses > redirection to save the output into requirements.txt.', 'Creates a reproducible snapshot of exact package versions for teammates or servers.'],
      20: ['Uninstalls Flask; the -y flag answers "yes" automatically instead of pausing at Proceed (Y/n)?.', 'Shows how cleanly packages can be removed from a virtual environment.'],
      21: ['pip confirms it found Flask 3.1.0.', 'Feedback before removal.'],
      22: ['pip prints what it is removing.', 'Status line from pip uninstall.'],
      23: ['Confirms Flask was uninstalled cleanly.', 'Note: dependencies installed with Flask stay until removed or rebuilt.'],
      24: ['Reads requirements.txt via the -r flag and installs every listed package at its pinned version.', 'Rebuilds your exact environment, including reinstalling Flask 3.1.0, in one step.']
    }
  },
  walkthrough: `Notice how every command above runs while \`(.venv)\` is shown in the [[prompt]]:

1. **\`python -m pip install flask\`** connects to [[PyPI|pypi]], looks up \`Flask\`, downloads Flask and its six helper [[dependencies|dependency]], and saves all seven inside \`.venv\`'s \`site-packages\` folder.
2. **\`pip list\`** reads that \`site-packages\` folder and prints a neat table of the installed packages and their versions: Flask, its six helpers, and pip itself (which every virtual environment starts with).
3. **\`pip show flask\`** inspects Flask's metadata. Look at the **Location** line: it contains \`.venv\`, proving your global Python was untouched.
4. **\`pip freeze > requirements.txt\`** outputs the exact pinned list (such as \`Flask==3.1.0\`) and writes it into a new file named \`requirements.txt\` in your project folder, leaving your screen clean.
5. **\`pip uninstall -y flask\`** deletes Flask from \`.venv\`. Without \`-y\`, pip pauses and asks \`Proceed (Y/n)?\`.
6. **\`pip install -r requirements.txt\`** reads \`requirements.txt\` line by line and restores \`Flask==3.1.0\` right back into \`.venv\`.`,
  output: `Successfully uninstalled Flask-3.1.0`,
  mistakes: [
    {
      title: 'Running pip install outside an activated venv on Linux or macOS Homebrew',
      md: 'Your prompt does NOT start with `(.venv)`, so `pip` tries to modify your computer\'s protected system Python.',
      code: { lang: 'terminal', src: `$ pip3 install flask` },
      error: `error: externally-managed-environment\n\n× This environment is externally managed\n╰─> To install Python packages system-wide, try apt install\n    python3-xyz, where xyz is the package you are trying to\n    install.\n\n    If you wish to install a non-Debian-packaged Python package,\n    create a virtual environment using python3 -m venv path/to/venv.`,
      fix: `Read the clue in the last sentence of the error! Create and activate your virtual environment (\`python3 -m venv .venv\` then \`source .venv/bin/activate\`), confirm \`(.venv)\` appears in your prompt, and then run \`python -m pip install flask\`.`
    },
    {
      title: 'Misspelling a package name when installing',
      md: 'Typing `flsk` instead of `flask` makes pip search PyPI for a package that does not exist (or worse, could install a look-alike package).',
      code: { lang: 'terminal', src: `(.venv) $ python -m pip install flsk` },
      error: `ERROR: Could not find a version that satisfies the requirement flsk (from versions: none)\nERROR: No matching distribution found for flsk`,
      fix: `Check the spelling carefully before pressing Enter! Re-run with the right name: \`python -m pip install flask\`.`
    },
    {
      title: 'Running pip install -r requirements.txt in the wrong folder',
      md: 'You stood in your home directory instead of your project folder where `requirements.txt` lives.',
      code: { lang: 'terminal', src: `(.venv) $ pip install -r requirements.txt` },
      error: `ERROR: Could not open requirements file: [Errno 2] No such file or directory: 'requirements.txt'`,
      fix: `Run \`ls\` to check if \`requirements.txt\` is in your current working directory. If not, \`cd\` into your project folder first.`
    }
  ],
  exercise: {
    md: `Inside an activated \`(.venv)\` in a practice folder, write the exact commands to:

1. Install the \`flask\` package safely using \`python -m pip\`.
2. Inspect Flask's install location and dependencies.
3. Save your installed package list into \`requirements.txt\`.
4. Reinstall from \`requirements.txt\`.`,
    starter: {
      lang: 'terminal',
      src: `(.venv) $ # 1. Install flask
(.venv) $ # 2. Inspect flask
(.venv) $ # 3. Save requirements.txt
(.venv) $ # 4. Install from requirements.txt`
    },
    hints: [
      'Use python -m pip install flask for step 1.',
      'Use pip show flask for step 2.',
      'Use pip freeze > requirements.txt for step 3, and pip install -r requirements.txt for step 4.'
    ],
    solution: {
      lang: 'terminal',
      src: `(.venv) $ python -m pip install flask
(.venv) $ pip show flask
(.venv) $ pip freeze > requirements.txt
(.venv) $ pip install -r requirements.txt`
    },
    solutionMd: `Notice how clean that workflow is: install inside \`(.venv)\`, verify with \`pip show\` (or \`pip list\`), and record the exact versions in \`requirements.txt\` with \`>\` redirection.`
  },
  quiz: [
    {
      q: 'Why is python -m pip install flask preferred over running bare pip install flask?',
      answer: 2,
      options: [
        ['Because bare pip cannot download from PyPI', 'No. Bare pip downloads from PyPI too, though it can accidentally point to a different Python install.'],
        ['Because -m makes downloads twice as fast', 'No. Download speed is the same.'],
        ['Because it guarantees pip installs into the exact Python interpreter that runs when you type python', 'Yes! If you have more than one Python on your machine, python -m pip prevents installing into the wrong one.']
      ]
    },
    {
      q: 'You run pip install flask and see "error: externally-managed-environment". What should you do?',
      answer: 1,
      options: [
        ['Pass --break-system-packages to force it anyway', 'No! That flag exists only for rare system scripts and can damage your OS tools.'],
        ['Create and activate a virtual environment (.venv), then run python -m pip install flask inside it', 'Yes! Inside an activated .venv, pip safely installs packages without touching system Python.'],
        ['Switch to a different code editor', 'No. The error comes from your OS protecting system Python, not from your editor.']
      ]
    },
    {
      q: 'What does the > symbol do in pip freeze > requirements.txt?',
      answer: 0,
      options: [
        ['Redirects the command\'s output into the file requirements.txt instead of printing it on screen', 'Yes! That creates or overwrites requirements.txt with your exact package list.'],
        ['Compares two package versions to see which is greater', 'No. In a terminal command, > writes output to a file.'],
        ['Uploads requirements.txt to PyPI', 'No. It only saves a local text file in your current working directory.']
      ]
    },
    {
      q: 'What does the -r flag do in pip install -r requirements.txt?',
      answer: 1,
      options: [
        ['Removes every package listed in the file', 'No. pip uninstall removes packages; -r tells pip install to read from a file.'],
        ['Tells pip to read the list of packages to install from the given file', 'Yes! -r stands for "requirement file."'],
        ['Reboots your computer after installing', 'No. pip never reboots your computer.']
      ]
    }
  ],
  recap: [
    'Always confirm (.venv) is in your prompt before running pip, and use python -m pip install <package>.',
    'Use pip list to see all installed packages, pip show <package> to check its details and location, and pip uninstall <package> to remove one.',
    'Save your environment with pip freeze > requirements.txt and rebuild it anywhere with pip install -r requirements.txt.',
    'If you see "externally-managed-environment", activate a virtual environment instead of forcing a global install.'
  ]
};

/* =========================================================================
   m1-7: Troubleshooting common setup errors
   ========================================================================= */
window.LESSONS['m1-7'] = {
  id: 'm1-7',
  minutes: 25,
  goal: [
    'read setup error messages calmly as clues rather than failures',
    'diagnose and fix PATH issues, Microsoft Store aliases, and missing python vs python3 commands',
    'resolve wrong VS Code interpreters, pip installing to the wrong Python, forgotten venv activation, and PowerShell execution-policy errors'
  ],
  analogy: {
    icon: '🩺',
    md: `When a car will not start, a mechanic does not buy a new car. They follow a short checklist: Is there fuel? Is the battery connected? Is the key turned?

Setup errors work the exact same way. Every strange message your terminal or VS Code prints is a **clue, not a failure**. Learning to read the clue, and knowing three quick diagnostic commands, turns a frustrating roadblock into a 30-second fix.`
  },
  explain: `Even experienced developers run into setup hiccups when switching computers or starting a new project. Below is your complete field guide to the eight most common setup problems in Python web development, why each one happens, and the exact steps to fix it.

### Your diagnostic toolkit

Whenever Python or \`pip\` behaves unexpectedly, run these checks in your terminal to see the truth:

- **Where is Python?** \`where.exe python\` (Windows PowerShell) or \`which python3\` (macOS/Linux).
- **Which Python is actually running right now?** \`python -c "import sys; print(sys.executable)"\` (or \`python3 -c ...\` on macOS/Linux). The **\`-c\`** flag lets you run a one-line Python command straight from the terminal without creating a file. Seeing \`.venv\` in that printed path proves your virtual environment is active!
- **Which Python does \`pip\` belong to?** \`python -m pip --version\` prints both pip's version and the exact folder it installs packages into.

### The 8 common setup problems and how to fix each one

| Symptom / Error Clue | What It Means | Exact Fix |
|---|---|---|
| \`The term 'python' is not recognized as the name of a cmdlet...\` (Windows PowerShell) | Windows checked every folder in [[PATH|path variable]] and did not find \`python.exe\`. | Re-run the \`python.org\` installer -> click **Modify** -> **Next** -> tick **Add Python to environment variables** -> **Install**. Then **restart your terminal**. |
| \`command not found: python\` (macOS / Linux) | macOS and most Linux distros use the command name \`python3\` outside a virtual environment. | Type \`python3\` instead of \`python\` (or activate \`.venv\`, where \`python\` works!). If \`python3\` is also missing, install Python per Lesson 1. |
| Typing \`python\` opens the **Microsoft Store** (Windows) | Windows's built-in "App Execution Alias" shortcuts intercepted \`python\` before real Python was found. | Install from \`python.org\` with **Add python.exe to PATH** ticked. You can also turn off the fake aliases in **Windows Settings -> Apps -> Advanced app settings -> App execution aliases** (toggle off the two \`App Installer\` entries for \`python.exe\` and \`python3.exe\`). |
| PATH fixed, yet the **open terminal** still fails | A terminal reads [[PATH|path variable]] only at the moment it opens. | Close every open terminal window (and VS Code) completely, then open a fresh one. |
| **Wrong interpreter in VS Code** (\`ModuleNotFoundError\` inside VS Code even though Flask is installed) | VS Code is running your code with global Python instead of your project's \`.venv\`. | Press **Ctrl+Shift+P** (or **Cmd+Shift+P**), choose **Python: Select Interpreter**, and pick the option showing **\`.venv\`**. |
| **\`pip\` installs to the wrong Python** (\`ModuleNotFoundError\` right after \`pip install\`) | Plain \`pip\` points to a different Python version (say 3.12) than \`python\` (say 3.13). | Activate \`.venv\` first, then always install with **\`python -m pip install ...\`** instead of bare \`pip\`. Check with \`python -m pip --version\`. |
| **venv not activated** (\`ModuleNotFoundError: No module named 'flask'\` when running \`app.py\`) | Your terminal prompt does not start with \`(.venv)\`, so \`python\` is using the empty global Python. | Activate it: \`.venv\\Scripts\\Activate.ps1\` (PowerShell), \`.venv\\Scripts\\activate.bat\` (cmd), or \`source .venv/bin/activate\` (macOS/Linux). |
| PowerShell says **"running scripts is disabled on this system"** | Windows's [[execution policy]] is blocking \`Activate.ps1\`. | Run \`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\` once in PowerShell, then try activating again. |`,
  diagram: 'path-search',
  sections: [
    {
      h: 'How to fix PATH on Windows without uninstalling',
      md: `If you already installed Python on Windows and forgot the PATH checkbox, you do **not** need to uninstall and start over:

1. Double-click the same \`python-3.x.y-amd64.exe\` installer file in your **Downloads** folder (or find **Python** in Windows *Installed apps* -> **Modify**).
2. Click **Modify** (keep all default checkboxes checked) and click **Next**.
3. On the **Advanced Options** screen, tick **Add Python to environment variables**.
4. Click **Install**, let it finish, and **close and reopen** PowerShell (and VS Code) so they load the updated PATH.`
    },
    {
      h: 'Checking whether VS Code and your terminal agree',
      md: `Look at two places whenever Flask or another package claims to be missing:

1. **Bottom-right corner of VS Code** (with a \`.py\` file open): does the Python version shown there mention \`.venv\`, as in \`3.13.2 ('.venv': venv)\`? The exact wording depends on your version of the Python extension. If \`.venv\` is not mentioned, run **Python: Select Interpreter** and choose the \`.venv\` entry inside your project folder.
2. **Your terminal prompt**: does it start with \`(.venv)\`? If you opened a terminal *before* selecting \`.venv\`, either run the activation command manually or trash the terminal tab (trash-can icon) and open a fresh **Terminal -> New Terminal**. VS Code activates \`.venv\` automatically in new terminals once selected!`
    }
  ],
  code: [
    {
      label: 'Windows PowerShell',
      lang: 'terminal',
      src: `$ where.exe python
C:\\Users\\sam\\projects\\todo-app\\.venv\\Scripts\\python.exe
C:\\Users\\sam\\AppData\\Local\\Programs\\Python\\Python313\\python.exe
$ python -c "import sys; print(sys.executable)"
C:\\Users\\sam\\projects\\todo-app\\.venv\\Scripts\\python.exe
$ python -m pip --version
pip 25.0 from C:\\Users\\sam\\projects\\todo-app\\.venv\\Lib\\site-packages\\pip (python 3.13)`,
      notes: {
        1: ['Asks PowerShell to list every python executable on PATH in search order.', 'The very first line printed is the winner, the one Windows runs when you type python.'],
        2: ['The active .venv python.exe appears first when (.venv) is activated.', 'Confirms your terminal is using the project\'s virtual environment instead of global Python.'],
        3: ['Your system-wide Python 3.13 sits second in line.', 'Shown for reference; PowerShell stops at the first match unless .venv is deactivated.'],
        4: ['Runs Python with the -c flag ("command") to execute a one-line snippet without making a file.', 'sys.executable prints the exact Python file currently running.'],
        5: ['Prints the path to .venv\'s python.exe.', '100% proof of which Python is answering when you type python.'],
        6: ['Runs pip via python -m with the --version flag.', 'Shows both the pip version and the exact Python folder where pip installs packages.'],
        7: ['Shows pip living inside .venv\\Lib\\site-packages and tied to Python 3.13.', 'Confirms pip and python agree on the exact same environment.']
      }
    },
    {
      label: 'macOS & Linux',
      lang: 'terminal',
      src: `$ which python3
/Users/sam/projects/todo-app/.venv/bin/python3
$ python3 -c "import sys; print(sys.executable)"
/Users/sam/projects/todo-app/.venv/bin/python3
$ python3 -m pip --version
pip 25.0 from /Users/sam/projects/todo-app/.venv/lib/python3.13/site-packages/pip (python 3.13)`,
      notes: {
        1: ['Runs which to show which python3 executable your shell finds first on PATH.', 'Reveals immediately whether .venv or system Python is currently active.'],
        2: ['Shows python3 inside your project\'s .venv/bin folder.', 'Confirms the virtual environment is active and taking priority.'],
        3: ['Runs python3 with the -c flag to run a one-line Python check directly.', 'Prints sys.executable, the exact interpreter binary being executed.'],
        4: ['Prints the full path inside .venv/bin/python3.', 'Verifies the exact Python interpreter answering your commands.'],
        5: ['Checks pip using python3 -m pip --version.', 'Verifies which site-packages folder pip installs into.'],
        6: ['Shows pip inside .venv/lib/python3.13/site-packages.', 'Confirms pip installs into the exact same .venv that python3 runs.']
      }
    }
  ],
  walkthrough: `When something breaks, walk through this four-step troubleshooting trace instead of guessing:

1. **Read the last line of the error first.** Is it a shell error (\`not recognized\`, \`command not found\`, \`cannot be loaded\`) or a Python error (\`ModuleNotFoundError: No module named 'flask'\`)?
2. **If it is a shell error finding \`python\`**: check \`where.exe python\` (Windows) or \`which python3\` (macOS/Linux). If nothing appears, or only \`WindowsApps\\python.exe\` appears, fix your [[PATH|path variable]] or use \`python3\` (macOS/Linux), then **open a brand-new terminal**.
3. **If it is a PowerShell script error**: run \`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\` once and re-run \`.venv\\Scripts\\Activate.ps1\`.
4. **If Python runs yet says \`ModuleNotFoundError: No module named 'flask'\`**: check your prompt for \`(.venv)\` and run \`python -c "import sys; print(sys.executable)"\` alongside \`python -m pip --version\`. If they do not both show \`.venv\`, activate \`.venv\` (or select \`.venv\` in VS Code's interpreter picker) and install with \`python -m pip install flask\`.`,
  output: `C:\\Users\\sam\\projects\\todo-app\\.venv\\Scripts\\python.exe
pip 25.0 from C:\\Users\\sam\\projects\\todo-app\\.venv\\Lib\\site-packages\\pip (python 3.13)`,
  mistakes: [
    {
      title: 'ModuleNotFoundError because venv is not activated',
      md: 'You installed Flask yesterday inside `.venv`. Today you opened a fresh terminal, forgot to activate `.venv`, and ran your app.',
      code: { lang: 'terminal', src: `$ python app.py` },
      error: `Traceback (most recent call last):\n  File "C:\\Users\\sam\\projects\\todo-app\\app.py", line 1, in <module>\n    from flask import Flask\nModuleNotFoundError: No module named 'flask'`,
      fix: `Look at your terminal prompt: \`(.venv)\` is missing! Activate your virtual environment (\`.venv\\Scripts\\Activate.ps1\` on PowerShell, \`source .venv/bin/activate\` on macOS/Linux) so \`(.venv)\` returns, then run \`python app.py\` again.`
    },
    {
      title: 'Windows opens the Microsoft Store instead of running Python',
      md: 'Typing `python` on its own in PowerShell makes the Microsoft Store app pop up. Typing `python --version` prints the message below instead. Both come from the same Windows placeholder, which stands in for Python until the real one is on PATH.',
      code: { lang: 'terminal', src: `$ python --version` },
      error: `Python was not found; run without arguments to install from the Microsoft Store, or disable this shortcut from Settings > Manage App Execution Aliases.`,
      fix: `1) Re-run the \`python.org\` installer -> **Modify** -> tick **Add Python to environment variables**, and restart PowerShell. 2) Also open **Windows Settings -> Apps -> Advanced app settings -> App execution aliases** and turn **Off** the \`python.exe\` and \`python3.exe\` App Installer aliases.`
    },
    {
      title: 'pip installed Flask into a different Python than the one you run',
      md: 'You have two Python versions installed (or used bare `pip` outside `.venv`), so `pip` put Flask in Python 3.12 while `python` runs Python 3.13.',
      code: { lang: 'terminal', src: `$ pip install flask\n$ python -c "import flask"` },
      error: `Traceback (most recent call last):\n  File "<string>", line 1, in <module>\nModuleNotFoundError: No module named 'flask'`,
      fix: `Run \`python -m pip --version\` and \`python -c "import sys; print(sys.executable)"\` inside an activated \`.venv\`. Always run \`python -m pip install flask\` so \`pip\` and \`python\` can never disagree.`
    },
    {
      title: 'Testing PATH in an already-open terminal after modifying Python',
      md: 'You ticked "Add Python to environment variables" in the installer, switched straight back to the PowerShell window you opened earlier, and ran `python --version`.',
      code: { lang: 'terminal', src: `$ python --version` },
      error: `python : The term 'python' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`,
      fix: `A terminal captures PATH when it starts. Close that terminal window (and restart VS Code if needed), open a **new** terminal, and run \`python --version\` again.`
    }
  ],
  exercise: {
    md: `Imagine a friend messages you with this problem:

*"I activated \`.venv\`, ran \`pip install flask\`, and saw it install. Then I clicked the Run button in VS Code on \`app.py\` and got \`ModuleNotFoundError: No module named 'flask'\`! Why?!"*

In the box below, list the **two checks** your friend should perform (one in VS Code, one in the terminal) to find and fix the mismatch.`,
    starter: {
      lang: 'text',
      src: `Check 1 (in VS Code): 
Check 2 (in the terminal): `
    },
    hints: [
      'In VS Code, which interpreter is selected in the bottom-right status bar?',
      'In the terminal, what happens if they run python -c "import sys; print(sys.executable)" and python -m pip --version?',
      'Remind them about using python -m pip install flask while (.venv) is active.'
    ],
    solution: {
      lang: 'text',
      src: `Check 1 (in VS Code): Look at the bottom-right status bar (or run Ctrl+Shift+P -> Python: Select Interpreter) and make sure VS Code is set to the project's .venv interpreter, not global Python.
Check 2 (in the terminal): Confirm (.venv) is in the prompt, run python -c "import sys; print(sys.executable)" and python -m pip --version to verify both point into .venv, and reinstall with python -m pip install flask if needed.`
    },
    solutionMd: `Nine times out of ten, \`ModuleNotFoundError\` right after installing a package means **two different Pythons** are in play: \`pip\` installed into one environment while VS Code (or \`python\`) ran a different one. Checking VS Code's selected interpreter and running \`python -m pip\` fixes it permanently.`
  },
  quiz: [
    {
      q: 'You checked "Add Python to environment variables" in the Windows installer a moment ago, yet your already-open PowerShell still says python is not recognized. Why?',
      answer: 1,
      options: [
        ['Windows requires a paid license to use PATH', 'No. PATH is a built-in feature of every operating system.'],
        ['An already-open terminal keeps the old PATH until you close it and open a fresh one', 'Yes! Always close and reopen your terminal (and VS Code) after changing PATH.'],
        ['You must rename python.exe to py.exe', 'No. Never rename Python\'s executable files.']
      ]
    },
    {
      q: 'What does python -c "import sys; print(sys.executable)" tell you?',
      answer: 0,
      options: [
        ['The exact file path of the Python interpreter currently answering your python command', 'Yes! Checking whether .venv appears in that path instantly proves whether your virtual environment is active.'],
        ['Every package installed on your computer', 'No. pip list shows installed packages; sys.executable shows the Python program path.'],
        ['Whether your code has any typos', 'No. It checks which interpreter is running.']
      ]
    },
    {
      q: 'Flask is installed in .venv, yet clicking Run in VS Code gives ModuleNotFoundError: No module named \'flask\'. What is the fastest fix?',
      answer: 2,
      options: [
        ['Delete your .venv folder and install Flask globally', 'No. Keep your project isolated in .venv!'],
        ['Restart your Wi-Fi router', 'No. This is a local interpreter mismatch, not a network issue.'],
        ['Run Python: Select Interpreter in VS Code and pick the .venv interpreter inside your project folder', 'Yes! VS Code was pointing at global Python instead of your project\'s .venv.']
      ]
    },
    {
      q: 'Why does running Set-ExecutionPolicy -Scope CurrentUser RemoteSigned fix PowerShell\'s Activate.ps1 error?',
      answer: 1,
      options: [
        ['It turns off your firewall', 'No. Execution policy has nothing to do with your network firewall.'],
        ['It tells PowerShell to allow local scripts (like Activate.ps1) for your user account', 'Yes! PowerShell blocks all .ps1 scripts by default until you allow local ones with RemoteSigned.'],
        ['It converts PowerShell into Linux bash', 'No. It only updates PowerShell\'s script-running rule.']
      ]
    },
    {
      q: 'When typing python on Windows opens the Microsoft Store, which two steps fix it cleanly?',
      answer: 0,
      options: [
        ['Install from python.org with PATH ticked, and turn off the python/python3 App Execution Aliases in Windows Settings', 'Yes! That removes the store placeholders and puts real Python on PATH.'],
        ['Type python.com instead of python', 'No. Windows executables end in .exe, and typing python.com does nothing.'],
        ['Buy Python from the Microsoft Store', 'No! Python is 100% free and open source from python.org.']
      ]
    }
  ],
  recap: [
    'Errors are clues, not failures: read the error text carefully to see whether the terminal cannot find Python, PowerShell blocked a script, or Python cannot find a package.',
    'If PATH changed, close and reopen your terminal (and VS Code) so it loads the new list of folders.',
    'Verify which Python and pip are active with where.exe python / which python3, python -c "import sys; print(sys.executable)", and python -m pip --version.',
    'When a package says "No module named ...", confirm (.venv) is activated in your terminal, select .venv in VS Code\'s interpreter picker, and install with python -m pip install.'
  ]
};
