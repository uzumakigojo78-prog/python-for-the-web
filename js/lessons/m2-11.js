/* Module 2, lesson 11: Modules and imports. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-11'] = {
  id: 'm2-11',
  minutes: 35,
  goal: [
    'bring a module into your program with import and from ... import',
    'use tools from the standard library modules math, random, datetime, and string',
    'give a module a nickname with as, and explain why random.seed() makes results repeatable',
    'write your own module file and guard it with if __name__ == "__main__":'
  ],
  analogy: {
    icon: '🧰',
    md: `Imagine building a birdhouse in your garage. You do not forge your own hammer or grow your own wood. You walk to the shelf and carry the toolbox you need to the workbench. Each drawer in the toolbox holds one kind of tool, and the label on the drawer tells you what is inside.

A [[module]] is like that toolbox: a Python file full of ready-made tools, such as [[functions|function]] you can call and [[values|value]] you can use. Python comes with a whole wall of toolboxes already built in, called the [[standard library|standard library]].

When you write \`import math\`, you are carrying the math toolbox to your workbench. Later in this lesson you will pack your own toolbox file and bring it into another program.`
  },
  explain: `So far every program you wrote lived in one file and used Python's built-in functions such as \`print()\`, \`input()\`, and \`len()\`. Those are like the pencil and ruler in your pocket: always there.

But Python also keeps a large collection of extra toolboxes on your computer. One calculates square roots, one picks random numbers, one works with dates, and one helps with text. Today you learn to open those toolboxes, take out the tools, and pack a toolbox of your own.

### import: bringing a whole toolbox to your desk

The keyword \`import\` tells Python to load a [[module]] and make it available to your program:

\`\`\`python
import math

print(math.sqrt(81))
\`\`\`

The first line loads the \`math\` module. The dot in \`math.sqrt(81)\` means "look inside \`math\` and use the tool named \`sqrt\`"; the line prints \`9.0\`.

A module can hold [[functions|function]] such as \`math.sqrt()\`, and [[values|value]] such as \`math.pi\`, which is the number 3.14159... The dot is your way of saying which toolbox a tool belongs to.

### from ... import ...: taking out one tool

Sometimes you only need a single tool. The \`from\` form pulls one name out of the module and places it directly on your workbench:

\`\`\`python
from math import sqrt

print(sqrt(81))
\`\`\`

Now \`sqrt(81)\` works without the \`math.\` prefix. The trade-off is that the reader cannot see where \`sqrt\` came from. Both styles are fine; choose the one that makes your code clearest.

:::warn Avoid from module import *
Writing \`from math import *\` dumps every name from the module into your program. Names can clash with your own [[variables|variable]], and the reader cannot tell what came from where. Import the module, or list the few names you actually need.
:::

### as: giving a toolbox a nickname

The keyword \`as\` gives an imported module or tool a different name, called an [[alias|alias]]:

\`\`\`python
import random as rnd

print(rnd.randint(1, 6))
\`\`\`

Now \`rnd\` is another name for the \`random\` module. Programmers use aliases for long module names or to avoid name clashes; you will often see \`import datetime as dt\`. Choose nicknames that still make sense to a reader: \`rnd\` is clearer than \`r\`.

### The random module: surprises on demand

The \`random\` module makes choices for you. \`random.randint(1, 6)\` returns a whole number from 1 to 6, like rolling a die. \`random.choice(colors)\` returns one item picked from a [[list]].

If you run such a program twice, you usually get different results, because Python starts the random generator from an unpredictable seed supplied by your operating system. The [[seed|seed]] is the starting point of the sequence. If you set it yourself with \`random.seed(7)\`, the generator produces the **same** sequence every time the program runs.

The numbers still look random, but they are repeatable. That is exactly what you want when testing a program: everyone who runs the code with \`random.seed(7)\` sees the same "random" result.

:::tip Seeding is for repeatability, not for security
The \`random\` module is designed to be predictable and fast. Real apps create passwords and security codes with the \`secrets\` module in the standard library, which is designed to be unpredictable.
:::

### datetime: working with dates

The \`datetime\` module knows about years, months, weekdays, and leap years. You will use it most often like this:

\`\`\`python
from datetime import date

meeting = date(2026, 12, 20)
print(meeting.year)
print(meeting.strftime("%A"))
\`\`\`

\`date(2026, 12, 20)\` builds a date value for December 20, 2026. The [[attributes|attribute]] \`meeting.year\`, \`meeting.month\`, and \`meeting.day\` hold its pieces, and \`strftime("%A")\` turns the date into the full weekday name, \`Sunday\`. (There is also \`date.today()\` for the real current date, though lessons use a fixed date so the [[output]] stays the same every day.)

### Writing your own module

Any Python file can be a module. Save two functions in a file named \`helpers.py\` in the same folder as your program, and another file can write \`import helpers\` and call \`helpers.shout("hello")\`. The module name is the file name without \`.py\`.

Keep a module focused on tools: functions that do one job and return a result. Leave the "main program" work, such as printing titles and asking for [[input]], in the file that runs everything.

### if __name__ == "__main__": the main guard

When Python starts a file directly, it sets a special built-in variable called \`__name__\` to the text \`"__main__"\`. When another file imports that same file as a module, Python sets \`__name__\` to the module's name instead.

That difference is what the [[main guard|main guard]] checks:

\`\`\`python
def main():
    print("Running the program")

if __name__ == "__main__":
    main()
\`\`\`

Read it as: "If I am the file that was started directly, run \`main()\`. If someone imported me as a toolbox, stay quiet and only hand out my tools." The double underscores are Python's way of marking special built-in names.`,
  sections: [
    {
      h: 'The standard library: Python\'s built-in toolbox',
      md: `The [[standard library|standard library]] is the collection of modules that come with Python. You do not install them, and you do not need the internet: they are ready to \`import\`. Here are a few you will meet soon.

| Module | What it helps with | Example |
|---|---|---|
| \`math\` | Square roots, pi, rounding up and down | \`math.sqrt(81)\` gives \`9.0\` |
| \`random\` | Random numbers, random choices, shuffling | \`random.randint(1, 6)\` |
| \`datetime\` | Dates, times, weekdays, time differences | \`date(2026, 12, 20)\` |
| \`string\` | Ready-made text such as letters, digits, and punctuation | \`string.digits\` is \`"0123456789"\` |
| \`json\` | Reading and writing [[JSON|json]] data | \`json.dumps({"ok": True})\` |
| \`pathlib\` | Working with folders and [[paths|path]] | \`Path("notes.txt").read_text()\` |

Modules from outside the standard library, such as [[Flask|flask]], are [[packages|package]] you install with [[pip]]. Everything in the table above is already included.`
    },
    {
      h: 'Import styles at a glance',
      md: `All four lines below are valid ways to bring module tools into a file. Read each one aloud to hear what it does:

\`\`\`python
import math
import random as rnd
from datetime import date
from math import sqrt, pi
\`\`\`

- \`import math\` loads the whole module. You reach tools with a dot: \`math.sqrt(25)\`.
- \`import random as rnd\` loads the whole module and gives it the nickname \`rnd\`. You write \`rnd.randint(1, 6)\`.
- \`from datetime import date\` gives you only the name \`date\` from \`datetime\`. You write \`date(2026, 12, 20)\`.
- \`from math import sqrt, pi\` puts two names on your workbench: \`sqrt(25)\` and \`pi\`.`
    },
    {
      h: 'The main guard, step by step',
      md: `Suppose a file named \`helpers.py\` ends with this code:

\`\`\`python
def greet(name):
    return "Hello, " + name

if __name__ == "__main__":
    print(greet("teacher"))
\`\`\`

1. **Run \`helpers.py\` directly** with \`python helpers.py\`. Python sets \`__name__\` to \`"__main__"\`, so the comparison is True and \`Hello, teacher\` is printed.
2. **Import \`helpers\` from another file** with \`import helpers\`. Python sets \`__name__\` to \`"helpers"\`, so the comparison is False and the print line is skipped. Your other file can still call \`helpers.greet("Ana")\`.
3. **That is the whole trick.** One file can be both a runnable program and an importable toolbox without printing surprises when it is imported.

The two files must sit in the same folder, or Python will not find your module.`
    }
  ],
  code: {
    lang: 'python',
    file: 'main.py',
    src: `import math
import random
from datetime import date
import helpers

def main():
    random.seed(7)
    number = 10
    print(f"The square root of {number} is {math.sqrt(number):.2f}")
    roll = random.randint(1, 6)
    print(f"You rolled a {roll}")
    today = date(2026, 12, 20)
    print(f"That day is a {today.strftime('%A')}")
    print(helpers.shout("modules are like toolboxes"))
    if helpers.is_even(roll):
        print("Even roll!")
    else:
        print("Odd roll!")

if __name__ == "__main__":
    main()`,
    files: {
      'helpers.py': `def shout(text):
    return text.upper() + "!"

def is_even(number):
    return number % 2 == 0`
    },
    notes: {
      1: ['Imports Python\'s built-in math module.', 'Gives the program access to math.sqrt() for the square root.'],
      2: ['Imports Python\'s built-in random module.', 'Lets the program roll a pretend die with random.randint().'],
      3: ['Imports only the date tool from the datetime module.', 'We need to build a specific calendar date and ask for its weekday name.'],
      4: ['Imports our own helpers.py file as a module.', 'Brings our custom shout() and is_even() tools into this program.'],
      6: ['Defines the main() function that holds the program\'s steps.', 'Putting the steps in a function lets the main guard at the bottom call them.'],
      7: ['Sets the random seed to 7.', 'Fixes the starting point so random.randint() gives the same number on every run.'],
      8: ['Stores the number 10 in a variable named number.', 'Gives us a value to take the square root of.'],
      9: ['Prints math.sqrt(10) formatted to two decimal places.', 'Shows how to call a function inside an imported module with a dot.'],
      10: ['Calls random.randint(1, 6) and stores the result in roll.', 'Simulates rolling one six-sided die; the seed makes the result repeatable.'],
      11: ['Prints the value that was rolled.', 'Shows the result of the random roll on screen.'],
      12: ['Builds a date for December 20, 2026 with the date tool.', 'A fixed date keeps the output predictable on any day the program runs.'],
      13: ['Calls today.strftime("%A") to get the weekday name and prints it.', 'The method reads the date and turns it into readable text like Sunday.'],
      14: ['Calls helpers.shout() with a message and prints the returned text.', 'Demonstrates using a function from our own module with the helpers. prefix.'],
      15: ['Checks whether the roll is even using helpers.is_even().', 'Branches the program based on a value returned by our own module.'],
      16: ['Prints a celebration line when the roll is even.', 'Gives the True branch a visible result in the output.'],
      17: ['Starts the else branch that runs when the roll is odd.', 'Every roll is either even or odd, so this branch covers the other case.'],
      18: ['Prints a message when the roll is odd.', 'With seed 7 the roll is 3, so this is the branch that actually runs.'],
      20: ['Checks whether this file is being run directly as the main program.', 'The code under this line runs only when main.py is started, not when imported.'],
      21: ['Calls main() to run the program.', 'Starts the steps defined above when the guard is true.']
    },
    stdin: [],
    run: true,
    trace: true
  },
  walkthrough: `When you run \`main.py\`, Python first loads the four modules at the top and finds \`helpers.py\` beside it. Then the main guard is true, so \`main()\` runs: the square root is printed, the seeded die gives the same roll every time, the fixed date becomes a weekday name, and our own \`helpers\` tools add an exclamation mark and test whether the roll is even.`,
  output: `The square root of 10 is 3.16
You rolled a 3
That day is a Sunday
MODULES ARE LIKE TOOLBOXES!
Odd roll!`,
  mistakes: [
    {
      title: 'Misspelling a module name',
      md: 'You write `import mat` instead of `import math`. Python looks for a module named `mat` and cannot find one.',
      code: { lang: 'python', src: `import mat` },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    import mat
ModuleNotFoundError: No module named 'mat'`,
      fix: `Spell the module name exactly as it appears in the Python documentation: \`import math\`. Module names are case-sensitive too, so \`import Math\` would fail in the same way.`,
      fixed: { lang: 'python', src: `import math
print(math.sqrt(16))` }
    },
    {
      title: 'Calling a tool without the module name',
      md: 'After `import math`, the square-root function lives inside the `math` module. Writing `sqrt(16)` by itself asks Python for a variable named `sqrt` in your own file, and there is none.',
      code: { lang: 'python', src: `import math
print(sqrt(16))` },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(sqrt(16))
          ^^^^
NameError: name 'sqrt' is not defined`,
      fix: `Reach inside the module with a dot: \`print(math.sqrt(16))\`. Another option is to pull the function out with \`from math import sqrt\` and then call \`sqrt(16)\` on its own.`,
      fixed: { lang: 'python', src: `import math
print(math.sqrt(16))` }
    },
    {
      title: 'Importing a name the module does not have',
      md: '`from math import sqr` tries to pull a tool named `sqr` out of the `math` toolbox, but the square-root function is spelled `sqrt`.',
      code: { lang: 'python', src: `from math import sqr` },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    from math import sqr
ImportError: cannot import name 'sqr' from 'math' (unknown location). Did you mean: 'sqrt'?`,
      fix: `Check the spelling of the name after \`import\`. The function is \`sqrt\`, so write \`from math import sqrt\` or import the whole module and use \`math.sqrt\`.`,
      fixed: { lang: 'python', src: `from math import sqrt
print(sqrt(16))` }
    },
    {
      title: 'A variable with the same name as a module',
      md: 'You imported `random`, then created a variable that is also named `random`. That name now points to the number `5`, so the module can no longer be reached through it.',
      code: { lang: 'python', src: `import random
random = 5
print(random.randint(1, 6))` },
      error: `Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(random.randint(1, 6))
          ^^^^^^^^^^^^^^
AttributeError: 'int' object has no attribute 'randint'`,
      fix: `Choose a different name for the variable, such as \`chosen = 5\`. Save module names like \`random\`, \`math\`, and \`datetime\` for the modules themselves.`,
      fixed: { lang: 'python', src: `import random
chosen = 5
print(random.randint(1, 6))` }
    }
  ],
  project: {
    title: 'Lucky password generator',
    md: `### What it will do

- Build a random password of a requested length using letters and digits.
- Print three passwords with lengths 8, 10, and 12.
- Use \`random.seed(7)\` so the same three passwords appear every time the program runs.
- Take the characters from the standard library's \`string\` module instead of typing the alphabet by hand.

### How it works

1. \`make_password(length)\` builds the pool of allowed characters: \`string.ascii_letters\` (uppercase and lowercase letters) plus \`string.digits\` (the digits 0 to 9).
2. It creates an empty password, then loops \`length\` times. Each trip, \`random.choice(characters)\` picks one character and \`+\` glues it onto the end.
3. After the loop, the function returns the finished password.
4. \`random.seed(7)\` fixes the starting point of the random generator, so every run draws the same characters in the same order.
5. The final loop calls \`make_password()\` for each length in \`[8, 10, 12]\` and prints the result.

:::tip Why seed the generator?
A password generator normally gives a different result on every run. Calling \`random.seed(7)\` turns it into a repeatable experiment, so you can check that your loop builds the right lengths and anyone running your code sees the same output.
:::

:::warn Practice only, not real security
The \`random\` module is predictable on purpose. For real passwords or security codes, programmers use the standard library's \`secrets\` module instead.
:::
`,
    code: {
      lang: 'python',
      file: 'password_generator.py',
      src: `import random
import string

def make_password(length):
    characters = string.ascii_letters + string.digits
    password = ""
    for position in range(length):
        password = password + random.choice(characters)
    return password

random.seed(7)
print("Your lucky passwords")
sizes = [8, 10, 12]
for size in sizes:
    print(f"{size} characters: {make_password(size)}")`,
      notes: {
        1: ['Imports the random module.', 'Gives us random.choice() to pick one character at a time.'],
        2: ['Imports the string module from the standard library.', 'Provides ready-made strings of letters and digits so we do not type them out.'],
        4: ['Defines make_password(), which takes the desired length as a parameter.', 'Wrapping the work in a function lets us build three passwords with one tool.'],
        5: ['Joins all letters and digits into one pool of allowed characters.', 'A single string is easy to pass to random.choice().'],
        6: ['Starts with an empty password.', 'Each chosen character will be added to this growing string.'],
        7: ['Loops once for each position in the password.', 'A password of length 12 needs 12 random picks.'],
        8: ['Picks a random character from the pool and adds it to the end of password.', 'Builds the password one character at a time.'],
        9: ['Returns the finished password to the code that called the function.', 'The caller needs the result so it can print it.'],
        11: ['Sets the random seed to 7 before any random picks happen.', 'Seeding first makes the whole sequence repeatable on every run.'],
        12: ['Prints a friendly heading.', 'Tells the user what the three lines below are.'],
        13: ['Creates a list of the three lengths we want.', 'A list lets one loop handle 8, 10, and 12 in turn.'],
        14: ['Loops over each length in the list.', 'Avoids writing the same print line three times.'],
        15: ['Builds a password of that length and prints it with a label.', 'Shows each size next to its generated password.']
      },
      stdin: [],
      run: true
    },
    output: `Your lucky passwords
8 characters: u8jzPde0
10 characters: IgxLd6Gncf
12 characters: BAepfJBd0Kh8`
  },
  exercise: {
    md: `Write a short program that uses imports in three different styles.

1. Import the \`math\` module under the alias \`m\` with \`import math as m\`.
2. Import only \`choice\` and \`seed\` from \`random\` with \`from random import choice, seed\`.
3. Call \`seed(42)\`.
4. Make a list named \`directions\` with \`"north"\`, \`"east"\`, \`"south"\`, and \`"west"\`. Pick one with \`choice(directions)\` and print \`Today we walk ...\` with a period.
5. Print \`Diagonal factor: \` followed by \`m.sqrt(2)\` rounded to three decimals.

Run it twice: the direction is the same both times because of the seed.`,
    starter: {
      lang: 'python',
      src: `# 1. Import math under the alias m.
# 2. Import choice and seed from random.
# 3. Seed with 42, pick a direction, and print both lines.
`,
      stdin: []
    },
    hints: [
      'The alias goes after `as`: `import math as m` means you call `m.sqrt(2)`.',
      'With `from random import choice, seed`, you write `choice(directions)` and `seed(42)` without any `random.` prefix.',
      'Format a number to three decimal places inside an f-string with `{m.sqrt(2):.3f}`.'
    ],
    solution: {
      lang: 'python',
      src: `import math as m
from random import choice, seed

seed(42)
directions = ["north", "east", "south", "west"]
chosen = choice(directions)
print(f"Today we walk {chosen}.")
print(f"Diagonal factor: {m.sqrt(2):.3f}")`,
      stdin: []
    },
    solutionMd: `The seed line must come **before** \`choice()\`. Seeding sets the starting point of the sequence, so seeding after a pick would not make that first pick repeatable. With \`seed(42)\`, the direction is always \`north\` and \`m.sqrt(2)\` rounds to \`1.414\`.

Notice the three styles in action: \`m.sqrt(2)\` uses an alias, and \`choice(directions)\` and \`seed(42)\` are names pulled out by \`from ... import\`.` ,
    output: `Today we walk north.
Diagonal factor: 1.414`
  },
  quiz: [
    {
      q: 'Which line brings the whole `math` module into your program?',
      answer: 1,
      options: [
        ['`include math`', 'No. Python has no include keyword.'],
        ['`import math`', 'Yes! import loads the module, and a dot reaches its tools: math.sqrt(81).'],
        ['`from math import`', 'No. It needs at least one name after import, such as from math import sqrt.']
      ]
    },
    {
      q: 'After `from random import choice`, how do you pick one item from a list named `colors`?',
      answer: 0,
      options: [
        ['`choice(colors)`', 'Yes! The from ... import line put choice directly on your workbench, so no prefix is needed.'],
        ['`random.choice(colors)`', 'No. The name random was never created, so this raises a NameError.'],
        ['`colors.choice()`', 'No. Lists have no choice() method; choice() is a function in the random module.']
      ]
    },
    {
      q: 'Why does the lesson call `random.seed(7)` before picking random values?',
      answer: 2,
      options: [
        ['To make the numbers truly random', 'No. random is already pseudo-random; seeding makes it repeatable, not more random.'],
        ['To make random choices run faster', 'No. Seeding does not speed anything up; it sets the starting point.'],
        ['To fix the starting point so the same sequence appears every run', 'Yes! Repeatable results make output testable and let everyone see the same thing.']
      ]
    },
    {
      q: 'What does `if __name__ == "__main__":` check?',
      answer: 1,
      options: [
        ['That a function named main exists', 'No. The guard works even if the function has another name; it is about how the file was started.'],
        ['That this file is being run directly, not imported by another file', 'Yes! When started directly, __name__ is "__main__"; when imported, it is the module\'s name.'],
        ['That the code inside has no syntax errors', 'No. Python checks syntax for the whole file before running any line.']
      ]
    },
    {
      q: 'Which of these can you import without installing anything, because it is part of the standard library?',
      answer: 2,
      options: [
        ['Flask', 'No. Flask is a web framework package you install with pip.'],
        ['numpy', 'No. numpy is a popular package for number crunching, but it does not come with Python.'],
        ['datetime', 'Yes! datetime is built into Python\'s standard library.']
      ]
    }
  ],
  recap: [
    'A module is a Python file full of reusable tools; import brings it into your program, and the dot reaches inside it.',
    'from module import name pulls out only the tools you list, and as gives a module or tool a nickname.',
    'The standard library already includes math, random, datetime, string, json, and many more modules that need no installation.',
    'Calling random.seed(7) before using random makes the "random" sequence repeatable every run, which keeps output testable.',
    'Your own .py files are modules too; guard the runnable part with if __name__ == "__main__": so importing the file does not run the whole program.'
  ]
};
