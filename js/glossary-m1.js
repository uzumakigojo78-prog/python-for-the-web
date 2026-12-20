/* Module 1 glossary additions: terms introduced in Setup lessons (m1-1 through m1-7). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'shell': {
    term: 'Shell',
    def: 'The text-based program running inside your terminal that reads each command you type and runs it (for example PowerShell on Windows, or zsh and bash on macOS and Linux).',
    where: 'm1-4'
  },
  'prompt': {
    term: 'Prompt',
    def: 'The text the terminal displays before your cursor to show it is ready for a command, such as PS C:\\Users\\sam> or (.venv) $. You do not type the prompt.',
    where: 'm1-2'
  },
  'powershell': {
    term: 'PowerShell',
    def: 'The modern built-in terminal shell on Windows. Its prompt usually starts with PS followed by your current folder.',
    where: 'm1-1'
  },
  'command prompt': {
    term: 'Command Prompt (cmd)',
    def: 'Windows\'s older terminal program, recognizable by a prompt like C:\\Users\\sam> with no PS at the start.',
    where: 'm1-5'
  },
  'package manager': {
    term: 'Package manager',
    def: 'A tool that downloads, installs, updates, and removes software for you, such as apt or dnf on Linux, Homebrew on macOS, or pip for Python packages.',
    where: 'm1-1'
  },
  'sudo': {
    term: 'sudo',
    def: 'A Linux and macOS command prefix ("super user do") that runs a single command with administrator permission so it can install system-wide software.',
    where: 'm1-1'
  },
  'executable': {
    term: 'Executable',
    def: 'A file the computer can run directly as a program, such as python.exe on Windows or python3 on macOS and Linux.',
    where: 'm1-2'
  },
  'py launcher': {
    term: 'py launcher',
    def: 'A helper command (py) installed on Windows by the official python.org installer. It locates your installed Python even if python is missing from PATH.',
    where: 'm1-2'
  },
  'script': {
    term: 'Script',
    def: 'A text file containing Python code meant to be run from top to bottom, such as hello.py.',
    where: 'm1-3'
  },
  'syntax highlighting': {
    term: 'Syntax highlighting',
    def: 'Coloring different parts of your code (strings, functions, typos) in a code editor so it is easier to read and spot mistakes.',
    where: 'm1-3'
  },
  'home directory': {
    term: 'Home directory',
    def: 'Your personal user folder on the computer (such as C:\\Users\\sam on Windows, /Users/sam on macOS, or /home/sam on Linux). In most terminals, ~ is shorthand for it.',
    where: 'm1-4'
  },
  'parent directory': {
    term: 'Parent directory',
    def: 'The folder one level above your current folder. In terminal commands, .. always refers to the parent directory.',
    where: 'm1-4'
  },
  'root directory': {
    term: 'Root directory',
    def: 'The very top folder of a drive or filesystem (such as C:\\ on Windows, or / on macOS and Linux).',
    where: 'm1-4'
  },
  'execution policy': {
    term: 'Execution policy',
    def: 'A PowerShell safety setting on Windows that controls whether script files like Activate.ps1 are allowed to run.',
    where: 'm1-5'
  },
  'deactivate': {
    term: 'Deactivate',
    def: 'To turn off an active virtual environment in your terminal so python and pip go back to using the main system Python.',
    where: 'm1-5'
  },
  'gitignore': {
    term: '.gitignore',
    def: 'A hidden text file in a project that tells Git which files and folders (such as .venv/) to leave out when saving or sharing code.',
    where: 'm1-5'
  },
  'pypi': {
    term: 'PyPI (Python Package Index)',
    def: 'The official online catalog of free, community-shared Python packages where pip downloads tools like Flask.',
    where: 'm1-6'
  },
  'redirection': {
    term: 'Redirection (>)',
    def: 'Sending a command\'s output into a file instead of displaying it on screen, as in pip freeze > requirements.txt.',
    where: 'm1-6'
  },
  'homebrew': {
    term: 'Homebrew',
    def: 'A popular free package manager for macOS (and Linux) used in the terminal with the brew command.',
    where: 'm1-6'
  },
  'externally managed environment': {
    term: 'Externally managed environment',
    def: 'A safety lock on newer Linux and Homebrew Python installs that prevents pip from altering system-wide packages outside a virtual environment.',
    where: 'm1-6'
  }
});
