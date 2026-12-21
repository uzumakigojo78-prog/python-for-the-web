/* Module 2, Lesson 9: Reading and writing files. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-9'] = {
  id: 'm2-9',
  minutes: 25,
  goal: [
    'open text files safely with open(), with, and encoding="utf-8"',
    'choose between file modes "w" (write), "a" (append), and "r" (read)',
    'read files using .read(), .readlines(), or a for loop with .strip()',
    'recognize FileNotFoundError and avoid leaving files open'
  ],
  analogy: {
    icon: '📓',
    md: `Variables in Python vanish the moment your program finishes. To save information so it is still there tomorrow, you write it to a **[[file]]** on your drive.

Think of **[[file modes|file mode]]** like working with a paper **notebook**:

- **\`"w"\` (write)** is tearing out every old page and starting with a **blank notebook**. Anything written before is erased, and you write fresh lines from page 1.
- **\`"a"\` (append)** is flipping to the **first blank line at the end** of your existing notebook and adding new entries below what is already there.
- **\`"r"\` (read)** is opening the notebook **without a pen in your hand**: you can read every line, yet you cannot change a word.

And the **\`with\`** keyword? Think of it as an automatic habit: whenever you finish reading or writing, or even if something interrupts you halfway, \`with\` **closes the notebook cover** behind you so nothing gets smudged or lost.`
  },
  explain: `Python reads and writes files using the built-in \`open()\` [[function]] paired with the \`with\` keyword. Here is the pattern you will use almost every time:

\`\`\`python
with open("notes.txt", "w", encoding="utf-8") as file:
    file.write("Hello from Python!\\n")
\`\`\`

Let's unpack each piece of that first line:

1. **\`"notes.txt"\`** is the file name (or [[path]]). If it lives in your [[working directory]], the filename alone is enough.
2. **\`"w"\`** is the **[[file mode]]**. It tells Python *how* you want to open the file.
3. **\`encoding="utf-8"\`** picks the **[[encoding]]** rulebook that turns letters, accents, and emoji into bytes on disk. Always include \`encoding="utf-8"\` so files behave identically on Windows, macOS, and Linux.
4. **\`with ... as file:\`** creates a **[[context manager]]**. Everything indented inside the block uses \`file\`, and the moment Python leaves that indented block, it closes the file automatically.

### Why \\n matters when writing lines

Unlike \`print()\`, \`file.write()\` does **not** add a line break at the end of your text. If you want each item on its own line, add \`\\n\` (the **[[newline]]** character) at the end of the string:

\`\`\`python
with open("notes.txt", "w", encoding="utf-8") as file:
    file.write("Line 1\\n")
    file.write("Line 2\\n")
\`\`\`

Without \`\\n\`, Python writes \`"Line 1Line 2"\` on a single line.`,
  sections: [
    {
      h: 'The three core file modes: "w", "a", and "r"',
      md: `Choosing the wrong mode is easy to avoid once you see all three side by side:

| Mode | Name | If the file already exists | If the file does not exist |
|---|---|---|---|
| \`"w"\` | Write | **Erases old contents** and starts fresh | Creates a brand-new empty file |
| \`"a"\` | Append | Keeps old contents and adds to the end | Creates a brand-new empty file |
| \`"r"\` | Read | Opens from the start for reading | Raises \`FileNotFoundError\` |

:::warn "w" erases without asking
Opening an existing file in \`"w"\` mode clears it to zero bytes immediately. If you want to add new notes onto the bottom of an existing file, reach for \`"a"\` instead.
:::`
    },
    {
      h: 'Three ways to read a file back',
      md: `Once a file exists, open it with \`"r"\` and pick whichever reading style fits the job:

1. **\`file.read()\`** reads the entire file into one big [[string]]. Handy for small files when you want all the text at once.
2. **\`file.readlines()\`** reads all lines into a [[list]] of strings, where each string still ends with \`"\\n"\`.
3. **Looping directly over \`file\`** with \`for line in file:\` reads one line at a time. This uses almost no memory, even if the file has a million lines.

### Cleaning up trailing newlines with .strip()

Because every line stored in a text file usually ends with \`"\\n"\`, printing \`line\` directly can leave extra blank lines in your output. Calling **\`.strip()\`** trims whitespace and \`"\\n"\` off both ends of a string:

\`\`\`python
with open("notes.txt", "r", encoding="utf-8") as file:
    for line in file:
        print(line.strip())
\`\`\`

:::why Why use with instead of calling file.close() yourself?
If you open a file without \`with\` and an [[error]] happens before \`file.close()\` runs, the file can stay locked or lose buffered text that has not finished saving yet. A \`with\` [[context manager]] guarantees Python closes the file cleanly even when an exception occurs inside the block.
:::`
    },
    {
      h: 'What causes FileNotFoundError?',
      md: `When you open a file in \`"r"\` mode and Python cannot find that filename in your [[working directory]], Python stops and raises **\`FileNotFoundError\`**.

Two common reasons this happens:

- You misspelled the filename (\`"note.txt"\` instead of \`"notes.txt"\`).
- You tried to read a file before any code had created it with \`"w"\` or \`"a"\`.

In Lesson 10 you will learn how to catch \`FileNotFoundError\` with \`try\` and \`except\`. For now, remember that opening a missing file in \`"a"\` mode creates an empty file safely without erasing anything if the file is already there.`
    }
  ],
  code: {
    lang: 'python',
    file: 'notes_demo.py',
    src: `with open("notes.txt", "w", encoding="utf-8") as file:
    file.write("Buy tea\\n")
    file.write("Call Sam\\n")

with open("notes.txt", "a", encoding="utf-8") as file:
    file.write("Read lesson 9\\n")

with open("notes.txt", "r", encoding="utf-8") as file:
    all_text = file.read()

print("--- Whole file ---")
print(all_text.strip())

print("--- Numbered lines ---")
with open("notes.txt", "r", encoding="utf-8") as file:
    for num, line in enumerate(file, start=1):
        print(f"{num}: {line.strip()}")`,
    notes: {
      1: ['Opens notes.txt in "w" (write) mode with UTF-8 encoding using a with block.', 'Creates a fresh notes.txt (or clears an older copy) and guarantees it closes afterwards.'],
      2: ['Writes "Buy tea" followed by a newline character (\\n) to the file.', 'file.write() does not add a line break automatically, so \\n puts the next write on line 2.'],
      3: ['Writes "Call Sam\\n" as the second line in notes.txt.', 'Adds a second line before leaving the with block, which closes the file.'],
      5: ['Reopens notes.txt in "a" (append) mode with UTF-8 encoding.', 'Appending keeps the first two lines intact and adds new text at the bottom.'],
      6: ['Appends "Read lesson 9\\n" after the existing lines.', 'Demonstrates how "a" adds to a file instead of overwriting it.'],
      8: ['Opens notes.txt in "r" (read) mode.', 'Allows us to read the contents we saved earlier.'],
      9: ['Calls file.read() to load the entire file into the string all_text.', 'Shows how .read() grabs every line at once as one string.'],
      11: ['Prints a heading before displaying all_text.', 'Makes the output clear to read.'],
      12: ['Prints all_text with trailing whitespace and newline trimmed by .strip().', 'Prevents an extra blank line after the last entry.'],
      14: ['Prints a heading for the line-by-line section.', 'Separates the two ways of reading the file.'],
      15: ['Opens notes.txt in "r" mode a second time.', 'Once a file reaches the end (or closes), reopening starts back at line 1.'],
      16: ['Loops over each line in file while enumerate(..., start=1) counts 1, 2, 3.', 'Reading line by line works cleanly even on huge files.'],
      17: ['Prints the line number and line.strip() without its trailing newline.', '.strip() removes the \\n at the end of each line so print() does not double-space lines.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to watch Python write two lines to \`notes.txt\`, append a third line, read the whole file with \`.read()\`, and then loop line by line with \`.strip()\`.`,
  output: `--- Whole file ---
Buy tea
Call Sam
Read lesson 9
--- Numbered lines ---
1: Buy tea
2: Call Sam
3: Read lesson 9`,
  mistakes: [
    {
      title: 'FileNotFoundError: reading a file that does not exist yet',
      md: 'Opening a nonexistent file in `"r"` mode fails immediately because Python cannot read something that is not on disk.',
      code: {
        lang: 'python',
        src: `with open("missing_notes.txt", "r", encoding="utf-8") as file:
    text = file.read()
print(text)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    with open("missing_notes.txt", "r", encoding="utf-8") as file:
         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
FileNotFoundError: [Errno 2] No such file or directory: 'missing_notes.txt'`,
      fix: `Double-check the spelling of the filename, or create the file with \`"w"\` or \`"a"\` before opening it in \`"r"\` mode.`,
      fixed: {
        lang: 'python',
        src: `with open("missing_notes.txt", "w", encoding="utf-8") as file:
    file.write("First note\\n")

with open("missing_notes.txt", "r", encoding="utf-8") as file:
    text = file.read()
print(text.strip())`
      }
    },
    {
      title: 'ValueError: writing "read" or "write" instead of "r" or "w"',
      md: 'Python expects short one-letter mode codes (`"r"`, `"w"`, `"a"`), not full English words like `"read"`.',
      code: {
        lang: 'python',
        src: `with open("demo.txt", "read", encoding="utf-8") as file:
    print(file.read())`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    with open("demo.txt", "read", encoding="utf-8") as file:
         ~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: invalid mode: 'read'`,
      fix: `Pass \`"r"\` to read, \`"w"\` to write (overwriting), or \`"a"\` to append, and make sure the file exists before reading.`,
      fixed: {
        lang: 'python',
        src: `with open("demo.txt", "w", encoding="utf-8") as file:
    file.write("Hello!\\n")

with open("demo.txt", "r", encoding="utf-8") as file:
    print(file.read().strip())`
      }
    },
    {
      title: 'ValueError: trying to use a file after the with block closes it',
      md: 'As soon as your code un-indents out of a `with` block, the file is closed. Any attempt to write or read outside the block raises an error.',
      code: {
        lang: 'python',
        src: `with open("log.txt", "w", encoding="utf-8") as file:
    file.write("Started\\n")

file.write("Finished\\n")`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    file.write("Finished\\n")
    ~~~~~~~~~~^^^^^^^^^^^^^^
ValueError: I/O operation on closed file.`,
      fix: `Keep every \`file.write()\` or \`file.read()\` call **indented inside** the \`with\` block, or open the file again in \`"a"\` mode later.`,
      fixed: {
        lang: 'python',
        src: `with open("log.txt", "w", encoding="utf-8") as file:
    file.write("Started\\n")
    file.write("Finished\\n")`
      }
    }
  ],
  project: {
    title: 'Personal terminal journal',
    md: `Let's build a small journal app that saves entries to \`journal.txt\` so they survive between actions, and reads them back cleanly.

### Plan: features first

1. Make sure \`journal.txt\` exists before the menu starts without erasing earlier entries.
2. Ask the user for a command: \`write\`, \`read\`, or \`quit\`.
3. **\`write\`**: ask for a journal line and append it to \`journal.txt\` using \`"a"\` mode.
4. **\`read\`**: open \`journal.txt\` in \`"r"\` mode, load lines with \`.readlines()\`, and print each entry numbered from \`1\` with \`.strip()\`.
5. **\`quit\`**: print a closing message and exit the loop cleanly.

### How it works

Opening \`journal.txt\` in \`"a"\` mode and writing \`""\` once at the start creates the file if it is missing while leaving any previous entries untouched. Inside the \`while True:\` loop, \`write\` opens the file in \`"a"\` mode inside a \`with\` block so every entry is saved right away, and \`read\` opens it in \`"r"\` mode and loops over \`.readlines()\`.`,
    code: {
      lang: 'python',
      file: 'journal.py',
      src: `FILENAME = "journal.txt"

with open(FILENAME, "a", encoding="utf-8") as file:
    file.write("")

while True:
    cmd = input("Journal (write/read/quit): ").strip().lower()
    if cmd == "write":
        entry = input("Write your entry: ").strip()
        if entry:
            with open(FILENAME, "a", encoding="utf-8") as file:
                file.write(entry + "\\n")
            print("Saved entry.")
    elif cmd == "read":
        with open(FILENAME, "r", encoding="utf-8") as file:
            lines = file.readlines()
        if not lines:
            print("Your journal has no entries yet.")
        else:
            for num, line in enumerate(lines, start=1):
                print(f"{num}. {line.strip()}")
    elif cmd == "quit":
        print("Journal closed. Goodbye!")
        break
    else:
        print("Unknown command. Type write, read, or quit.")`,
      notes: {
        1: ['Stores the filename "journal.txt" in one variable at the top.', 'Makes it easy to change the filename in one place instead of three.'],
        3: ['Opens journal.txt in "a" (append) mode inside a with block.', 'Creates journal.txt if it does not exist yet, without erasing anything if it does.'],
        4: ['Writes an empty string "" so the file exists safely before any read.', 'Guarantees that choosing "read" right away will never raise FileNotFoundError.'],
        6: ['Starts the menu loop until the user chooses quit.', 'Lets the user write multiple entries and read them back in one session.'],
        7: ['Asks for a command and trims spaces and capitalization.', 'Allows "WRITE", " write ", or "write" to work smoothly.'],
        8: ['Checks whether the user chose "write".', 'Branches into appending a new entry to the file.'],
        9: ['Prompts for the journal text and strips leading/trailing spaces.', 'Captures the user\'s entry cleanly.'],
        10: ['Checks that the entry is not empty.', 'Skips saving blank lines if the user pressed Enter by accident.'],
        11: ['Opens journal.txt in "a" mode with UTF-8 encoding.', 'Appends to the end instead of overwriting earlier journal entries.'],
        12: ['Writes the entry followed by "\\n" so the next entry starts on a new line.', 'Keeps each entry on its own line in the file.'],
        13: ['Prints confirmation that the entry was saved.', 'Lets the user know the write finished.'],
        14: ['Checks whether the user chose "read".', 'Branches into reading all saved entries from disk.'],
        15: ['Opens journal.txt in "r" mode with UTF-8 encoding.', 'Reads from the start of the file without modifying it.'],
        16: ['Calls .readlines() to load every line into a list called lines.', 'Lets us check if the list is empty and number each entry.'],
        17: ['Checks if lines is empty.', 'Handles an empty journal with a clear message.'],
        18: ['Prints a message telling the user nothing is saved yet.', 'Friendlier than printing nothing at all.'],
        19: ['Runs when there is at least one saved line.', 'Prepares to print each entry.'],
        20: ['Loops over lines with enumerate(..., start=1).', 'Numbers entries 1, 2, 3... as they are printed.'],
        21: ['Prints each entry number and line.strip().', 'Strips the stored "\\n" so output has no extra blank lines.'],
        22: ['Checks whether the user chose "quit".', 'Gives the user a clean exit command.'],
        23: ['Prints a closing message.', 'Confirms the program is shutting down cleanly.'],
        24: ['Exits the while True loop with break.', 'Stops the program cleanly.'],
        25: ['Handles any command other than write, read, or quit.', 'Prevents typos from failing silently.'],
        26: ['Reminds the user of the three valid commands.', 'Guides the user back to valid input.']
      },
      stdin: ['write', 'Started learning files in Python.', 'write', 'Used with open() to save notes.', 'read', 'quit'],
      run: true
    },
    output: `Journal (write/read/quit): write
Write your entry: Started learning files in Python.
Saved entry.
Journal (write/read/quit): write
Write your entry: Used with open() to save notes.
Saved entry.
Journal (write/read/quit): read
1. Started learning files in Python.
2. Used with open() to save notes.
Journal (write/read/quit): quit
Journal closed. Goodbye!`
  },
  exercise: {
    md: `Write a small script that saves a grocery list to a file and reads it back:

1. Start with \`items = ["apples", "rice", "coffee"]\`.
2. Open \`"groceries.txt"\` in \`"w"\` mode with \`encoding="utf-8"\` inside a \`with\` block, and write each item on its own line (remember \`"\\n"\`).
3. Open \`"groceries.txt"\` in \`"r"\` mode with \`encoding="utf-8"\`, read the lines using \`.readlines()\`, and print each one formatted as \`"Item: apples"\` (remember \`.strip()\`).`,
    starter: {
      lang: 'python',
      src: `items = ["apples", "rice", "coffee"]

# 1. Open "groceries.txt" in "w" mode and write each item with "\\n"

# 2. Open "groceries.txt" in "r" mode, read lines with .readlines(), and print "Item: ..."
`,
      stdin: []
    },
    hints: [
      'Inside the first with block, loop with for item in items: and call file.write(item + "\\n").',
      'Inside the second with block, call lines = file.readlines() and then loop over lines.',
      'Use line.strip() inside print(f"Item: {line.strip()}") so there are no blank lines between items.'
    ],
    solution: {
      lang: 'python',
      src: `items = ["apples", "rice", "coffee"]

with open("groceries.txt", "w", encoding="utf-8") as file:
    for item in items:
        file.write(item + "\\n")

with open("groceries.txt", "r", encoding="utf-8") as file:
    lines = file.readlines()

for line in lines:
    print(f"Item: {line.strip()}")`,
      stdin: []
    },
    solutionMd: `The first \`with\` block creates \`groceries.txt\` and writes each string followed by \`"\\n"\`. The second \`with\` block reads all lines into a list with \`.readlines()\`, and \`.strip()\` removes the trailing \`"\\n"\` before printing.`,
    output: `Item: apples
Item: rice
Item: coffee`
  },
  quiz: [
    {
      q: 'A file `scores.txt` already contains three lines, and you want to add a fourth line without erasing the first three. Which mode should you pass to `open()`?',
      answer: 1,
      options: [
        ['"w"', 'No. "w" (write) erases the existing contents of the file before writing.'],
        ['"a"', 'Yes! "a" (append) keeps all existing text and writes new data at the end.'],
        ['"r"', 'No. "r" (read) opens the file for reading only and does not allow writing.']
      ]
    },
    {
      q: 'Why is `with open("data.txt", "r", encoding="utf-8") as file:` preferred over calling `open()` without `with`?',
      answer: 2,
      options: [
        ['It automatically deletes empty lines', 'No. Removing empty lines or newlines is your code\'s job, such as with .strip().'],
        ['It stops FileNotFoundError from happening', 'No. Opening a missing file in "r" mode still raises FileNotFoundError inside with.'],
        ['It closes the file automatically when the block finishes, even if an error happens', 'Yes! A with context manager guarantees the file is closed cleanly as soon as Python leaves the indented block.']
      ]
    },
    {
      q: 'When looping over lines read from a text file, why do we commonly call `line.strip()`?',
      answer: 0,
      options: [
        ['To remove the trailing newline ("\\n") and outer whitespace from each line', 'Yes! Each line in a file usually ends with "\\n", and .strip() removes it so print() does not add extra blank lines.'],
        ['To delete the line from the file on disk', 'No. .strip() returns a cleaned string in memory and never modifies the file on disk.'],
        ['To convert the string into a list', 'No. Converting a string into a list of pieces uses .split(), not .strip().']
      ]
    },
    {
      q: 'Which mistake causes Python to raise `FileNotFoundError`?',
      answer: 1,
      options: [
        ['Opening a brand-new filename in "w" mode', 'No. "w" mode creates a new file automatically if one does not exist.'],
        ['Opening a filename that does not exist in "r" mode', 'Yes! "r" mode requires the file to exist already; otherwise Python raises FileNotFoundError.'],
        ['Forgetting to call .strip() after .readlines()', 'No. Forgetting .strip() leaves "\\n" on the strings, without raising FileNotFoundError.']
      ]
    }
  ],
  recap: [
    'Always open files with a with block and encoding="utf-8" so Python closes the file automatically and handles text reliably across operating systems.',
    'Use "w" to write a fresh file (erasing old content), "a" to append to the end, and "r" to read.',
    'Read text with .read() (whole string), .readlines() (list of lines), or for line in file: (one line at a time), and use .strip() to trim trailing "\\n" characters.',
    'Opening a missing file in "r" mode raises FileNotFoundError; opening in "a" or "w" creates the file if it is missing.'
  ]
};
