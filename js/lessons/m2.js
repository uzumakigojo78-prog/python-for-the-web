/* Module 2 – Python Fundamentals, lessons 2.1 to 2.6 */

window.LESSONS['m2-1'] = {
  id: 'm2-1',
  minutes: 25,
  goal: [
    'use `print()` to show text and numbers',
    'print several values on one line, and control what goes between and after them',
    'write [[comments|comment]] that explain your code',
    'read the error Python gives for the most common first-day mistakes'
  ],
  analogy: {
    icon: '📢',
    md: `Imagine a shop with a loudspeaker. Whatever the shopkeeper says into the microphone is announced to the whole store, exactly as spoken.

\`print()\` is your program's loudspeaker. Whatever you hand to it gets announced on the screen. And the sticky notes the shopkeeper writes for themselves ("remember to restock eggs") are never announced: those are **comments**.`
  },
  explain: `In Module 1 you ran a file with \`python hello.py\`. Now it is time to understand every piece of a program.

### print() shows things

\`print\` is a **[[function]]**: a named, ready-made tool that does one job. To use (or **[[call]]**) a function, you write its name followed by parentheses. Whatever you put inside the parentheses is an **[[argument]]**: the information the function needs.

\`\`\`python
print("Hello")
\`\`\`

Here the function is \`print\` and the argument is \`"Hello"\`. Text inside quotes is called a **[[string]]**. Quotes tell Python "this is text, take it literally". You can use double quotes \`"like this"\` or single quotes \`'like this'\`, as long as both ends match.

### Several arguments

Give \`print()\` several arguments, separated by commas, and it shows them in order with **one space between each**:

\`\`\`python
print("Price:", 4.5, "dollars")
\`\`\`

This shows \`Price: 4.5 dollars\`. Notice that \`4.5\` has no quotes: it is a number, and \`print()\` can show numbers too.

### Changing the ending

After printing, \`print()\` normally moves to a new line. You can change that with \`end=\`. Writing \`end=" "\` means "finish with a space instead of a new line", so the next \`print()\` continues on the same line. A bare \`print()\` with nothing inside prints an empty line.

### Comments

A line (or the end of a line) that starts with \`#\` is a **[[comment]]**. Python ignores it completely. Comments are for humans: to explain *why* the code does something, or to leave notes.

:::tip Good comments explain why, not what
\`# print the price\` above \`print(price)\` adds nothing. \`# prices are in dollars because the shop is in Canada\` tells the reader something the code cannot.
:::

### One instruction per line

Each line here is a **[[statement]]**: one complete instruction. Python runs statements from top to bottom. Every statement must start at the very left edge of the file (no spaces in front), until Module 2.5 teaches you when indentation is needed.

:::why Why do I need parentheses?
The parentheses are what tell Python "run this function now". \`print\` on its own is only the *name* of the tool. \`print(...)\` means "use the tool, with these arguments". You will see this pattern constantly: \`input()\`, \`len()\`, \`int()\` all work the same way.
:::`,
  code: {
    lang: 'python',
    file: 'cafe.py',
    src: `# cafe.py: a welcome sign for a café
# Lines that start with # are comments. Python skips them.

print("Welcome to the Python café!")
print("Today's special:", "tomato soup")
print("Price:", 4.5, "dollars")
print()  # an empty line
print("Thank you for visiting.", end=" ")
print("Come again!")`,
    notes: {
      1: ['A comment naming the file and what it does.', 'A short description at the top helps anyone (including future you) understand the file at a glance.'],
      2: ['Another comment, explaining what comments are.', 'Python ignores this line entirely. It exists only for human readers.'],
      4: ['Prints one string: the welcome message.', 'The quotes mark the start and end of the text. They are not printed themselves.'],
      5: ['Prints two strings, separated by a space.', 'Commas separate arguments. `print()` puts one space between them automatically, so you do not need a space inside the quotes. The apostrophe in "Today\'s" is fine because the string uses double quotes.'],
      6: ['Prints a string, a number, and another string.', '`4.5` is a number (no quotes). `print()` happily mixes text and numbers when they are separate arguments.'],
      7: ['Prints an empty line. The comment after `#` explains why.', 'A blank line makes the output easier to read. Comments can sit at the end of a line, too.'],
      8: ['Prints the thank-you message, but ends with a space instead of a new line.', '`end=" "` changes what `print()` adds at the end. Normally it is a new line, so the next print would start below.'],
      9: ['Prints "Come again!" on the same line as the previous message.', 'Because line 8 did not end with a new line, this text continues right after it.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** and watch the **Output so far** box. Notice that Python never stops on lines 1 and 2 (comments are skipped), and that after line 8 the output does not move to a new line.`,
  output: `Welcome to the Python café!
Today's special: tomato soup
Price: 4.5 dollars

Thank you for visiting. Come again!`,
  mistakes: [
    {
      title: 'Mismatched quotes',
      md: 'A string must start and end with the same kind of quote. Here it starts with `"` and ends with `\'`, so Python keeps looking for the closing `"` and reaches the end of the line.',
      code: { lang: 'python', src: `print("Hello')` },
      error: `  File "main.py", line 1
    print("Hello')
          ^
SyntaxError: unterminated string literal (detected at line 1)`,
      fix: '"Unterminated string literal" means "a string that never ends". Make both quotes the same.',
      fixed: { lang: 'python', src: `print("Hello")` }
    },
    {
      title: 'An apostrophe inside single quotes',
      md: 'The apostrophe in `It\'s` looks like the closing quote to Python, so the string ends early after `It`, and the rest is nonsense to Python.',
      code: { lang: 'python', src: `print('It's sunny')` },
      error: `  File "main.py", line 1
    print('It's sunny')
                     ^
SyntaxError: unterminated string literal (detected at line 1)`,
      fix: 'Use double quotes around text that contains an apostrophe.',
      fixed: { lang: 'python', src: `print("It's sunny")` }
    },
    {
      title: 'A space at the start of a line',
      md: 'Spaces at the start of a line (indentation) mean something in Python: "this line belongs inside the line above". A random space confuses it.',
      code: { lang: 'python', src: `print("one")
 print("two")` },
      error: `  File "main.py", line 2
    print("two")
IndentationError: unexpected indent`,
      fix: 'Delete the space so the line starts at the left edge. You will learn where indentation **is** needed in lesson 2.5.',
      fixed: { lang: 'python', src: `print("one")
print("two")` }
    }
  ],
  project: {
    title: 'A business card in the terminal',
    md: `Build a small business card out of text.

**Plan.** The card should show: a top border, your name, your job (or dream job), a contact line, and a bottom border. Each piece is one \`print()\`.

**How it works.** Borders are strings of \`=\` signs. A comment at the top explains the file. The contact line uses two arguments so \`print()\` adds the space for you.`,
    code: {
      lang: 'python',
      file: 'card.py',
      src: `# card.py: prints a business card
print("==============================")
print("  Grace Hopper")
print("  Computer scientist")
print()
print("  Email:", "grace@example.com")
print("==============================")`,
      notes: {
        1: ['Comment describing the program.', 'Tells readers what the file is for.'],
        2: ['Top border.', 'A string of `=` characters draws a line.'],
        3: ['The name, indented with two spaces inside the quotes.', 'Spaces *inside* a string are printed, so they move the text right. Spaces *before* `print` would be an error.'],
        4: ['The job title.', 'Same layout as the name, so the card lines up.'],
        5: ['An empty line.', 'Breathing room makes the card easier to read.'],
        6: ['Two arguments: a label and an address.', '`print()` inserts the space between them.'],
        7: ['Bottom border.', 'Matches the top so the card looks finished.']
      },
      run: true
    },
    output: `==============================
  Grace Hopper
  Computer scientist

  Email: grace@example.com
==============================`
  },
  exercise: {
    md: `Write a program that prints this short poem, and add a comment at the top with your name.

\`\`\`text
Roses are red, violets are blue,
Python is friendly,
and now you are too!
\`\`\`

One rule: the first line of the poem must be printed by **two** separate \`print()\` calls, one for each half. So you will use four \`print()\` calls in total, and you will need \`end=\`.`,
    starter: { lang: 'python', src: `# Poem by: (your name)
` },
    hints: [
      'Print the first half, `"Roses are red,"`, with `end=" "` so the second half continues on the same line after a space.',
      'The second half, `"violets are blue,"`, uses a normal `print()`, which moves to a new line afterwards. The last two lines of the poem are one ordinary `print()` each.'
    ],
    solution: { lang: 'python', src: `# Poem by: Sam
print("Roses are red,", end=" ")
print("violets are blue,")
print("Python is friendly,")
print("and now you are too!")` },
    solutionMd: '`end=" "` replaces the usual new line with a space, so the second `print()` continues on the same line. Every other call ends with the normal new line, so each starts a fresh line. The comment on line 1 is ignored by Python but tells readers who wrote the poem.',
    output: `Roses are red, violets are blue,
Python is friendly,
and now you are too!`
  },
  quiz: [
    {
      q: 'What does `print("A", "B", "C")` show?',
      answer: 1,
      options: [
        ['`ABC`', 'There are spaces: `print()` puts one space between arguments.'],
        ['`A B C`', 'Correct. Separate arguments are printed with one space between each.'],
        ['`"A", "B", "C"`', 'The quotes and commas are part of the code, not the output.'],
        ['Three separate lines', 'One `print()` call prints one line (unless you add new lines yourself).']
      ]
    },
    {
      q: 'What is the effect of `end=" "` in `print("Hi", end=" ")`?',
      answer: 3,
      options: [
        ['It prints the word "end"', 'No. `end=` is a setting, not text to print.'],
        ['It stops the program', 'No. It only changes what is printed after "Hi".'],
        ['It adds a blank line', 'The opposite: it removes the usual new line.'],
        ['The next print continues on the same line, after a space', 'Yes. The usual ending (a new line) is replaced with a space.']
      ]
    },
    {
      q: 'Which line causes an error?',
      answer: 2,
      options: [
        [`print("It's fine")`, 'Double quotes around a string containing an apostrophe works perfectly.'],
        [`print('Say "hi"')`, 'Single quotes around a string containing double quotes also works.'],
        [`print('Don't')`, 'Correct. The apostrophe closes the string early, causing a SyntaxError.'],
        ['`print()`', 'This is valid: it prints an empty line.']
      ]
    },
    {
      q: 'Why write comments?',
      answer: 0,
      options: [
        ['To explain the code to humans, including your future self', 'Yes. Python ignores comments; they exist for readers.'],
        ['To make the program run faster', 'Comments have no effect on speed. Python skips them.'],
        ['Because Python requires one on every line', 'Comments are optional.'],
        ['To print extra messages', 'Comments are never printed.']
      ]
    }
  ],
  recap: [
    '`print()` is a function; you **call** it with parentheses, and the values inside are **arguments**.',
    'Text goes inside matching quotes and is called a **string**. Numbers need no quotes.',
    'Several arguments are printed with spaces between them; `end=` changes what comes after.',
    '`#` starts a comment, which Python ignores.',
    'Unexpected spaces at the start of a line cause `IndentationError`; mismatched quotes cause `SyntaxError`.'
  ]
};

window.LESSONS['m2-2'] = {
  id: 'm2-2',
  minutes: 30,
  goal: [
    'create [[variables|variable]] and change their values',
    'name the four basic [[data types|data type]]: `str`, `int`, `float`, and `bool`',
    'check a value\'s type with `type()`',
    'build text from variables using an [[f-string]]'
  ],
  analogy: {
    icon: '📦',
    md: `Picture a row of cardboard boxes, each with a label written on the front in marker: **name**, **age**, **height**.

Inside each box is one thing: the text "Ada", the number 36, the number 1.65. When you need Ada's age, you do not remember the number; you go to the box labeled **age** and look inside.

A **[[variable]] is a labeled box that stores a value.** You can look inside it whenever you like, and you can replace what is inside with something new.`
  },
  explain: `### Making a variable

You create a variable with a name, an equals sign, and a value:

\`\`\`python
age = 36
\`\`\`

This is called **[[assignment]]**. Read it as **"age now holds 36"**, not "age equals 36". The \`=\` sign in Python means "put the value on the right into the box on the left". Python always works out the right side first.

That is why this line makes sense in Python (even though it would be false in math):

\`\`\`python
age = age + 1
\`\`\`

Python reads the right side first: "look in the age box (36), add 1, giving 37". Then it puts 37 back into the \`age\` box. The old value is gone.

### Rules for names

- Use letters, digits, and underscores: \`first_name\`, \`score2\`.
- A name cannot start with a digit (\`2nd_place\` is not allowed) and cannot contain spaces.
- Names are case-sensitive: \`Age\` and \`age\` are different boxes.
- By convention, Python programmers write names in lowercase with underscores: \`total_price\`. This style is called *snake_case*.
- Choose names that say what is inside. \`height\` beats \`h\`, and \`h\` beats \`x\`.

### Data types

Every value has a **[[data type]]**: the kind of value it is. The type decides what you can do with it. You can multiply numbers, but you cannot multiply your name by your height.

| Type | Name in Python | Examples | Used for |
|---|---|---|---|
| [[String|string]] | \`str\` | \`"Ada"\`, \`'hello'\`, \`"42"\` | text of any kind |
| [[Integer|integer]] | \`int\` | \`36\`, \`0\`, \`-7\` | whole numbers, counting |
| [[Float|float]] | \`float\` | \`1.65\`, \`3.0\`, \`-0.5\` | numbers with a decimal point |
| [[Boolean|boolean]] | \`bool\` | \`True\`, \`False\` | yes/no facts |

:::warn "42" is not 42
\`"42"\` (in quotes) is a string: the characters 4 and 2, like a word. \`42\` (no quotes) is an integer you can do math with. This difference causes many beginner bugs, especially in the next lesson.
:::

You can ask Python for any value's type with the \`type()\` function. \`type(36)\` gives \`<class 'int'>\`. ("Class" is Python's word for "type"; you will learn why in lesson 2.12.)

\`True\` and \`False\` must be written with a capital first letter, and without quotes.

### f-strings: putting variables into text

An **[[f-string]]** is a string with the letter \`f\` right before the opening quote. Inside it, anything in \`{curly braces}\` is replaced with its value:

\`\`\`python
name = "Ada"
print(f"Hello, {name}!")
\`\`\`

This prints \`Hello, Ada!\`. F-strings are the clearest way to mix text and variables, and you will use them constantly in web apps.

:::why Why use variables at all?
Three reasons. **Reuse:** write a value once, use it many times. **Change:** update it in one place and every use sees the new value. **Meaning:** \`price * quantity\` explains itself; \`4.5 * 3\` does not.
:::`,
  diagram: 'variables',
  code: {
    lang: 'python',
    file: 'profile.py',
    src: `name = "Ada"
age = 36
height = 1.65
is_student = False

print(name, "is", age, "years old.")
print(type(name), type(age), type(height), type(is_student))

age = age + 1
print("Next year,", name, "will be", age)
print(f"{name} is {height} metres tall.")`,
    notes: {
      1: ['Creates a variable `name` holding the string `"Ada"`.', 'Storing the name once means every later line can use it. Change it here and the whole program updates.'],
      2: ['Creates `age`, holding the integer `36`.', 'No quotes, so this is a number you can do math with.'],
      3: ['Creates `height`, holding the float `1.65`.', 'The decimal point makes it a float rather than an int.'],
      4: ['Creates `is_student`, holding the boolean `False`.', 'Booleans store yes/no facts. Names starting with `is_` read nicely: "is student? False".'],
      6: ['Prints the values inside `name` and `age`, mixed with text.', 'Python looks inside each box and prints what it finds, with spaces between arguments.'],
      7: ['Prints the type of each of the four values.', '`type()` reveals what kind of value is stored. Here you see one of each basic type.'],
      9: ['Adds 1 to `age` and stores the result back in `age`.', 'The right side is worked out first (36 + 1 = 37), then 37 replaces the old value.'],
      10: ['Prints a sentence using the **new** value of `age`.', 'This proves the box now holds 37. The old 36 is gone.'],
      11: ['Prints an f-string: the `{name}` and `{height}` parts are replaced with their values.', 'f-strings are the neatest way to build sentences from variables, with full control over spaces.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** and watch the **Variables** table on the right. Each assignment adds a new box. When line 9 runs, watch \`age\` change from 36 to 37: the changed row is highlighted.`,
  output: `Ada is 36 years old.
<class 'str'> <class 'int'> <class 'float'> <class 'bool'>
Next year, Ada will be 37
Ada is 1.65 metres tall.`,
  mistakes: [
    {
      title: 'Using a variable before creating it',
      md: 'Python runs top to bottom. On line 1, the box `score` does not exist yet, so Python cannot look inside it.',
      code: { lang: 'python', src: `print(score)
score = 10` },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(score)
          ^^^^^
NameError: name 'score' is not defined`,
      fix: 'Create (assign) the variable before you use it. Also check spelling: `Score` and `score` are different names, and a typo gives the same error.',
      fixed: { lang: 'python', src: `score = 10
print(score)` }
    },
    {
      title: 'Adding text and a number with +',
      md: '`+` joins two strings, or adds two numbers. It cannot mix them, because Python refuses to guess whether you want math or joined text.',
      code: { lang: 'python', src: `age = 36
print("Age: " + age)` },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print("Age: " + age)
          ~~~~~~~~^~~~~
TypeError: can only concatenate str (not "int") to str`,
      fix: '"Concatenate" means "join together". Use an f-string (the clearest option), or pass separate arguments to `print()`.',
      fixed: { lang: 'python', src: `age = 36
print(f"Age: {age}")` }
    },
    {
      title: 'A space in a variable name',
      md: 'Variable names cannot contain spaces. Python sees two separate words and does not understand the line.',
      code: { lang: 'python', src: `first name = "Ada"` },
      error: `  File "main.py", line 1
    first name = "Ada"
          ^^^^
SyntaxError: invalid syntax`,
      fix: 'Use an underscore instead of the space.',
      fixed: { lang: 'python', src: `first_name = "Ada"` }
    },
    {
      title: 'Forgetting the f in an f-string',
      md: 'Without the `f`, the braces are ordinary characters, so Python prints them literally. There is no error, which makes this one sneaky.',
      code: { lang: 'python', src: `name = "Ada"
print("Hello, {name}!")` },
      error: `(no error message: the program prints the braces)
Hello, {name}!`,
      fix: 'Add `f` right before the opening quote.',
      fixed: { lang: 'python', src: `name = "Ada"
print(f"Hello, {name}!")` }
    }
  ],
  project: {
    title: 'A pet profile card',
    md: `Store facts about a pet in variables, then print a neat profile with f-strings.

**Plan.** Variables: the pet's name (str), species (str), age in years (int), weight in kg (float), and whether it is vaccinated (bool). Then print a title line and one line per fact. Finally, calculate the age in "human years" with a simple rule of thumb: multiply by 7.

**How it works.** Each fact lives in one variable. The human-years number is calculated from \`age\`, stored in its own variable, and printed. If the pet has a birthday, you change only line 3.`,
    code: {
      lang: 'python',
      file: 'pet.py',
      src: `pet_name = "Biscuit"
species = "dog"
age = 4
weight_kg = 12.5
vaccinated = True

human_years = age * 7

print(f"=== {pet_name} the {species} ===")
print(f"Age: {age} years ({human_years} in human years)")
print(f"Weight: {weight_kg} kg")
print(f"Vaccinated: {vaccinated}")`,
      notes: {
        1: ['The pet\'s name, a string.', 'Used in the title.'],
        2: ['The species, a string.', 'Also used in the title.'],
        3: ['Age as an integer.', 'Whole years, and we need it for math.'],
        4: ['Weight as a float.', 'Weights often have decimals.'],
        5: ['A boolean fact.', 'Yes/no information is a perfect fit for `True` / `False`.'],
        7: ['Calculates human years and stores the result.', '`*` multiplies. Storing the result gives it a meaningful name.'],
        9: ['Title line built from two variables.', 'f-strings let you place variables exactly where you want them.'],
        10: ['Age line, using both `age` and `human_years`.', 'One f-string can contain several `{...}` slots.'],
        11: ['Weight line.', 'Floats print with their decimal point.'],
        12: ['Vaccinated line.', 'Booleans print as `True` or `False`.']
      },
      run: true
    },
    output: `=== Biscuit the dog ===
Age: 4 years (28 in human years)
Weight: 12.5 kg
Vaccinated: True`
  },
  exercise: {
    md: `Write a program about a book. Create variables for the **title** (str), **author** (str), **pages** (int), and **price** (float). Then:

1. Print \`"<title>" by <author>\` using an f-string.
2. Print the number of pages.
3. Create a variable \`price_with_tax\` equal to the price times \`1.1\`, and print it.
4. Print the type of \`pages\` and the type of \`price\`.`,
    starter: { lang: 'python', src: `# Book facts
title = "The Hobbit"
` },
    hints: [
      'To print double quotes inside an f-string, wrap the f-string in single quotes: `print(f\'"{title}" by {author}\')`.',
      '`price_with_tax = price * 1.1` creates the new variable. Then `print(type(pages), type(price))` shows both types.'
    ],
    solution: { lang: 'python', src: `# Book facts
title = "The Hobbit"
author = "J.R.R. Tolkien"
pages = 310
price = 10.0

print(f'"{title}" by {author}')
print(f"Pages: {pages}")
price_with_tax = price * 1.1
print(f"Price with tax: {price_with_tax}")
print(type(pages), type(price))` },
    solutionMd: 'Each fact is a variable with a clear name and the right type. The f-string on line 7 uses single quotes on the outside so the double quotes inside are printed. Multiplying a float by `1.1` gives a float. (You might see a long decimal like `11.000000000000002`; lesson 2.4 explains why and how to round it.)',
    output: `"The Hobbit" by J.R.R. Tolkien
Pages: 310
Price with tax: 11.0
<class 'int'> <class 'float'>`
  },
  quiz: [
    {
      q: 'After these lines run, what is in `x`?\n\n`x = 5`  then  `x = x * 2`',
      answer: 2,
      options: [
        ['`5`', 'The second line replaces the value. 5 was the old value.'],
        ['`x * 2`', 'Python calculates the right side; it does not store the formula.'],
        ['`10`', 'Correct. Python works out `x * 2` using the current value (5), gets 10, and stores it back in `x`.'],
        ['An error, because x cannot equal x * 2', 'In Python `=` means "store", not "is equal to". This is valid.']
      ]
    },
    {
      q: 'What is the type of `"3.14"`?',
      answer: 0,
      options: [
        ['`str`', 'Yes. It is in quotes, so it is text, even though it looks like a number.'],
        ['`float`', 'It would be a float without the quotes: `3.14`.'],
        ['`int`', 'Integers have no decimal point and no quotes.'],
        ['`bool`', 'Booleans are only `True` and `False`.']
      ]
    },
    {
      q: 'Which is a valid variable name?',
      answer: 3,
      options: [
        ['`2nd_place`', 'Names cannot start with a digit.'],
        ['`my score`', 'Names cannot contain spaces.'],
        ['`total-price`', 'A hyphen is read as a minus sign, so this means "total minus price".'],
        ['`total_price`', 'Correct: letters and an underscore, starting with a letter.']
      ]
    },
    {
      q: 'What does `print(f"I am {age} years old")` print if `age` holds 9?',
      answer: 1,
      options: [
        ['`I am {age} years old`', 'That would happen without the `f` before the quote.'],
        ['`I am 9 years old`', 'Right. The `{age}` slot is replaced with the value in `age`.'],
        ['`I am age years old`', 'The braces mean "put the value here", not the name.'],
        ['An error', 'This is a valid f-string.']
      ]
    }
  ],
  recap: [
    'A **variable** is a labeled box holding a value; `=` puts a value into the box.',
    'Python works out the right side of `=` first, so `age = age + 1` is fine.',
    'Four basic types: `str` (text), `int` (whole numbers), `float` (decimals), `bool` (`True`/`False`).',
    '`"42"` is text and `42` is a number; `type()` tells you which.',
    'f-strings (`f"Hi {name}"`) are the clearest way to put values into text.'
  ]
};

window.LESSONS['m2-3'] = {
  id: 'm2-3',
  minutes: 30,
  goal: [
    'ask the user for information with `input()`',
    'explain why `input()` always gives you a string',
    'convert values between types with `int()`, `float()`, and `str()`',
    'recognize and fix the `ValueError` and `TypeError` that input causes'
  ],
  analogy: {
    icon: '📝',
    md: `Think of a paper form at the doctor's office. The form asks a question ("Age: ____"), you write an answer, and the receptionist reads it.

Here is the catch: everything written on paper is **writing**, even numbers. If the receptionist wants to do math with your age ("how many years until you are 65?"), they first have to read your handwriting and turn it into a number in their head.

\`input()\` is the form, and its answer is always writing (a string). Turning that writing into a number you can calculate with is called **[[type conversion]]**.`
  },
  explain: `### input() asks a question

\`input()\` shows a message (called a *prompt*), waits for the user to type something and press Enter, and then gives back what they typed. You usually store the answer in a variable:

\`\`\`python
name = input("What is your name? ")
\`\`\`

The program **pauses** on this line until the user presses Enter. Whatever they typed becomes the value of \`name\`.

:::tip End your prompt with a space
\`input("Name? ")\` with a space after the question mark means the user's typing does not touch the question. Without it, you get \`Name?Ada\`.
:::

### The answer is always a string

Even if the user types \`36\`, \`input()\` gives you the string \`"36"\`: the characters 3 and 6. Python does not guess. That matters because strings and numbers behave differently:

| Expression | Result | Why |
|---|---|---|
| \`"36" + "1"\` | \`"361"\` | \`+\` joins strings |
| \`36 + 1\` | \`37\` | \`+\` adds numbers |
| \`"36" * 2\` | \`"3636"\` | \`*\` repeats a string |
| \`"36" + 1\` | TypeError | Python will not mix text and numbers |

### Converting types

Use the type's name as a function to convert a value:

- \`int("36")\` gives the integer \`36\`.
- \`float("1.75")\` gives the float \`1.75\`.
- \`str(36)\` gives the string \`"36"\`.

So the usual pattern for a number from the user is:

\`\`\`python
age_text = input("How old are you? ")
age = int(age_text)
\`\`\`

or, in one line, by putting one function call inside another:

\`\`\`python
age = int(input("How old are you? "))
\`\`\`

Python works from the inside out: first \`input()\` runs and returns a string, then \`int()\` converts it.

:::why Why doesn't Python convert automatically?
Because it would have to guess, and guesses cause silent bugs. Is \`"007"\` a number (7) or a code (like a spy name) that must keep its zeros? Is \`"3.0"\` an int or a float? Python makes you say what you mean, which keeps your program predictable.
:::

:::warn int() is picky
\`int("36")\` works, but \`int("thirty")\`, \`int("3.5")\`, and \`int("")\` all fail with a \`ValueError\`, because those strings do not look like whole numbers. Lesson 2.10 shows how to handle bad input without crashing.
:::`,
  code: {
    lang: 'python',
    file: 'about_you.py',
    src: `name = input("What is your name? ")
age_text = input("How old are you? ")
age = int(age_text)
months = age * 12
print(f"Hi {name}! You are about {months} months old.")
height = float(input("Your height in metres? "))
print(f"In centimetres that is {height * 100} cm.")`,
    notes: {
      1: ['Asks for the user\'s name and stores the answer in `name`.', 'The program pauses here until the user presses Enter. A name is text, so no conversion is needed.'],
      2: ['Asks for the age and stores the answer, **as a string**, in `age_text`.', 'The variable name ends in `_text` as a reminder that this is still text, not a number.'],
      3: ['Converts the text (for example `"36"`) into the integer `36`.', 'Without this, line 4 would repeat the text 12 times instead of multiplying.'],
      4: ['Multiplies the age by 12 to get months.', 'Now that `age` is an int, `*` means real multiplication.'],
      5: ['Prints a greeting with the name and the months.', 'f-strings can show both strings and numbers without any conversion.'],
      6: ['Asks for the height and converts the answer to a float, in one line.', 'Python runs `input()` first (inside), then `float()` on its answer. Heights have decimals, so `float()` rather than `int()`.'],
      7: ['Prints the height converted to centimetres.', 'You can put a calculation inside the braces of an f-string. A float times 100 is still a float, so 1.75 prints as `175.0`. (Some heights, such as 1.1, show a long decimal; lesson 2.4 explains why.)']
    },
    stdin: ['Ada', '36', '1.75'],
    run: true,
    trace: true
  },
  walkthrough: `This program needs answers from a user. In this course, the answers come from the **Input** lines given to the program (here: \`Ada\`, \`36\`, \`1.75\`), as if someone typed them. Step through and watch \`age_text\` hold \`'36'\` (a string, with quotes) while \`age\` holds \`36\` (a number, without quotes).`,
  output: `What is your name? Ada
How old are you? 36
Hi Ada! You are about 432 months old.
Your height in metres? 1.75
In centimetres that is 175.0 cm.`,
  mistakes: [
    {
      title: 'Doing math with the raw input string',
      md: 'The user typed `36`, but `age` holds the string `"36"`. Adding the number 1 to a string is not allowed.',
      code: { lang: 'python', src: `age = input("Age? ")
print(age + 1)`, stdin: ['36'] },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(age + 1)
          ~~~~^~~
TypeError: can only concatenate str (not "int") to str`,
      fix: 'Convert the input with `int()` before doing math.',
      fixed: { lang: 'python', src: `age = int(input("Age? "))
print(age + 1)`, stdin: ['36'] }
    },
    {
      title: 'The silent bug: multiplying a string',
      md: 'This one gives **no error**, which is worse. `"5" * 3` repeats the text, so the user sees nonsense.',
      code: { lang: 'python', src: `tickets = input("How many tickets? ")
print("Total:", tickets * 3, "dollars")`, stdin: ['5'] },
      error: `(no error message, but the answer is wrong)
How many tickets? 5
Total: 555 dollars`,
      fix: 'When a number looks "glued together", suspect a string. Convert with `int()`.',
      fixed: { lang: 'python', src: `tickets = int(input("How many tickets? "))
print("Total:", tickets * 3, "dollars")`, stdin: ['5'] }
    },
    {
      title: 'Converting text that is not a whole number',
      md: 'The user typed `3.5`. That is a fine number, but not a whole one, so `int()` refuses.',
      code: { lang: 'python', src: `cups = int(input("Cups of flour? "))`, stdin: ['3.5'] },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    cups = int(input("Cups of flour? "))
ValueError: invalid literal for int() with base 10: '3.5'`,
      fix: '"Invalid literal for int()" means "this text does not look like a whole number". Use `float()` when decimals are allowed. The message even shows you the exact text that failed (`\'3.5\'`).',
      fixed: { lang: 'python', src: `cups = float(input("Cups of flour? "))
print(cups)`, stdin: ['3.5'] }
    }
  ],
  project: {
    title: 'A recipe scaler',
    md: `A recipe for pancakes serves 4 people. Ask how many people are eating and scale every ingredient.

**Plan.**
1. Store the original amounts for 4 servings in variables.
2. Ask the user how many servings they want, and convert to \`int\`.
3. Work out the *scale factor*: wanted servings ÷ 4.
4. Multiply each ingredient by the factor and print a shopping list.

**How it works.** Dividing with \`/\` always gives a float, so the factor might be \`1.5\` for 6 people. Every amount is multiplied by that one factor, so the proportions stay right.`,
    code: {
      lang: 'python',
      file: 'pancakes.py',
      src: `flour_g = 200
milk_ml = 300
eggs = 2

servings = int(input("How many people are eating? "))
factor = servings / 4

print(f"Pancakes for {servings}:")
print(f"- {flour_g * factor} g flour")
print(f"- {milk_ml * factor} ml milk")
print(f"- {eggs * factor} eggs")`,
      notes: {
        1: ['Flour for 4 servings, in grams.', 'Starting amounts are stored once so they are easy to change.'],
        2: ['Milk for 4 servings, in millilitres.', 'Units in the variable name prevent mix-ups.'],
        3: ['Eggs for 4 servings.', 'Another starting amount.'],
        5: ['Asks for the number of servings and converts it to an int.', 'Math is coming, so the text must become a number.'],
        6: ['Works out how much bigger or smaller the recipe must be.', '`/` always produces a float, such as 1.5.'],
        8: ['Prints a heading.', 'Shows the user what the list is for.'],
        9: ['Prints the scaled flour.', 'Original amount times the factor.'],
        10: ['Prints the scaled milk.', 'Same rule for every ingredient keeps proportions correct.'],
        11: ['Prints the scaled eggs.', 'Results are floats, so you might see `3.0 eggs`.']
      },
      stdin: ['6'],
      run: true
    },
    output: `How many people are eating? 6
Pancakes for 6:
- 300.0 g flour
- 450.0 ml milk
- 3.0 eggs`
  },
  exercise: {
    md: `Write a **temperature converter**. Ask the user for a temperature in Celsius (it may have decimals), convert it to Fahrenheit with the formula **F = C × 9 / 5 + 32**, and print a sentence like \`25.0°C is 77.0°F\`.

Test it with \`25\`, then try \`-40\` (a fun one: the answer is the same in both scales).`,
    starter: { lang: 'python', src: `celsius = input("Temperature in Celsius? ")
`, stdin: ['25'] },
    hints: [
      'The starter stores a string. Wrap the `input(...)` in `float(...)` so you can do math with it.',
      'Write the formula as `fahrenheit = celsius * 9 / 5 + 32`. Python multiplies and divides before adding, the same as in math class.'
    ],
    solution: { lang: 'python', src: `celsius = float(input("Temperature in Celsius? "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius}°C is {fahrenheit}°F")`, stdin: ['25'] },
    solutionMd: '`float()` turns the typed text into a number (and allows decimals like `21.5`). The formula follows normal math order: `*` and `/` first, then `+ 32`. Because `celsius` is a float, `fahrenheit` is too, so both print with `.0`.',
    output: `Temperature in Celsius? 25
25.0°C is 77.0°F`
  },
  quiz: [
    {
      q: 'The user types `7` when asked `n = input("Number? ")`. What is in `n`?',
      answer: 1,
      options: [
        ['The integer `7`', '`input()` never converts. You would need `int(input(...))`.'],
        ['The string `"7"`', 'Correct. `input()` always returns a string.'],
        ['The float `7.0`', 'No conversion happens automatically.'],
        ['Nothing, until you convert it', '`n` holds the text the user typed.']
      ]
    },
    {
      q: 'What does `"4" + "4"` give?',
      answer: 3,
      options: [
        ['`8`', 'That is `4 + 4` with numbers.'],
        ['`"8"`', 'Python does not do math on strings.'],
        ['An error', 'Joining two strings is allowed.'],
        ['`"44"`', 'Right. `+` joins (concatenates) two strings.']
      ]
    },
    {
      q: 'Which conversion fails with a ValueError?',
      answer: 2,
      options: [
        ['`int("12")`', 'This works and gives `12`.'],
        ['`float("12")`', 'This works and gives `12.0`.'],
        ['`int("12.5")`', 'Correct. "12.5" is not a whole number, so `int()` refuses it.'],
        ['`str(12)`', 'Any number can become a string: `"12"`.']
      ]
    },
    {
      q: 'In `int(input("Age? "))`, what runs first?',
      answer: 0,
      options: [
        ['`input()`, then `int()` converts its answer', 'Yes. Python works from the inside out.'],
        ['`int()`, then `input()`', 'There is nothing for `int()` to convert until `input()` returns.'],
        ['Both at the same time', 'Python runs one thing at a time.'],
        ['Neither; this is an error', 'Putting one call inside another is valid and very common.']
      ]
    }
  ],
  recap: [
    '`input("prompt ")` pauses, waits for the user, and returns what they typed.',
    'The answer from `input()` is **always a string**, even if it looks like a number.',
    'Convert with `int()`, `float()`, and `str()`. Nested calls run from the inside out.',
    '`TypeError` usually means you mixed strings and numbers; `ValueError` means the text could not be converted.',
    'A number that looks "glued together" (`555`) is a sign you forgot to convert.'
  ]
};

window.LESSONS['m2-4'] = {
  id: 'm2-4',
  minutes: 30,
  goal: [
    'use the arithmetic [[operators|operator]] `+ - * / // % **`',
    'compare values with `== != < > <= >=` and get `True` or `False`',
    'combine conditions with `and`, `or`, and `not`',
    'predict the value of an [[expression]], including operator order'
  ],
  analogy: {
    icon: '🧮',
    md: `Think of a calculator with a few extra buttons. The normal ones add, subtract, multiply, and divide. Python's calculator also has a "how many whole times does it fit?" button (\`//\`), a "what's left over?" button (\`%\`), and a "power" button (\`**\`).

It also has a set of yes/no buttons that answer questions: "Is this bigger than that?" "Are these the same?" Those questions always answer \`True\` or \`False\`.`
  },
  explain: `An **[[operator]]** is a symbol that does something with values. An **[[expression]]** is any piece of code that produces a value: \`2 + 3\`, \`age * 12\`, \`name == "Ada"\`. Python **evaluates** (works out) the expression and you get the result.

### Arithmetic operators

| Operator | Meaning | Example | Result |
|---|---|---|---|
| \`+\` | add | \`7 + 2\` | \`9\` |
| \`-\` | subtract | \`7 - 2\` | \`5\` |
| \`*\` | multiply | \`7 * 2\` | \`14\` |
| \`/\` | divide | \`7 / 2\` | \`3.5\` (always a float) |
| \`//\` | floor division: whole times it fits | \`7 // 2\` | \`3\` |
| \`%\` | remainder (also called "modulo") | \`7 % 2\` | \`1\` |
| \`**\` | power | \`7 ** 2\` | \`49\` |

\`//\` and \`%\` are a pair: sharing 7 cookies between 2 people, each gets \`7 // 2 = 3\` and \`7 % 2 = 1\` is left over. \`%\` is also handy for checking even numbers: \`n % 2 == 0\` is \`True\` only when \`n\` is even.

### Order of operations

Python follows the same order you learned in math class: \`**\` first, then \`* / // %\`, then \`+ -\`. So \`2 + 3 * 4\` is \`14\`, not \`20\`. Use parentheses to choose the order yourself: \`(2 + 3) * 4\` is \`20\`.

:::tip When in doubt, add parentheses
Parentheses never hurt, and they make your intention obvious to the next reader: \`total = (price * quantity) + shipping\`.
:::

### Comparison operators

These ask a question and produce a [[boolean]]:

| Operator | Question | Example | Result |
|---|---|---|---|
| \`==\` | equal? | \`3 == 3\` | \`True\` |
| \`!=\` | not equal? | \`3 != 3\` | \`False\` |
| \`<\` \`>\` | less / greater? | \`2 < 5\` | \`True\` |
| \`<=\` \`>=\` | less or equal / greater or equal? | \`5 >= 5\` | \`True\` |

:::warn = and == are different
One \`=\` **stores** a value (\`x = 5\`). Two \`==\` **asks** whether two values are equal (\`x == 5\`). Mixing them up is one of the most common beginner mistakes.
:::

### Logical operators

- \`and\`: \`True\` only if **both** sides are \`True\`.
- \`or\`: \`True\` if **at least one** side is \`True\`.
- \`not\`: flips \`True\` to \`False\` and back.

\`age >= 13 and age <= 19\` asks "is this a teenager?".

### Operators on strings

\`+\` joins strings (\`"Hi" + "!"\` gives \`"Hi!"\`) and \`*\` repeats them (\`"ha" * 3\` gives \`"hahaha"\`).

:::why Why is 0.1 + 0.2 not exactly 0.3?
Try \`print(0.1 + 0.2)\` in the runner: you get \`0.30000000000000004\`. Computers store floats in binary, and 0.1 cannot be written exactly in binary (like 1/3 cannot be written exactly in decimal: 0.333...). The error is tiny, and \`round(0.1 + 0.2, 2)\` gives \`0.3\`. For money, programs often count in whole cents to avoid this.
:::`,
  code: {
    lang: 'python',
    file: 'apples.py',
    src: `apples = 17
people = 5

each = apples // people
left_over = apples % people
exact = apples / people

print("Each person gets", each, "apples")
print("Apples left over:", left_over)
print("Exact share:", exact)
print("2 to the power 10 is", 2 ** 10)
print("Is the share fair?", left_over == 0)
print("Enough for everyone?", apples >= people and people > 0)
print("Hi" + "!" * 3)`,
    notes: {
      1: ['Stores the number of apples.', 'Named values make the calculations below readable.'],
      2: ['Stores the number of people.', 'Change this one number and every result updates.'],
      4: ['Floor division: how many whole apples each person gets (3).', '`//` throws away the fraction, which is what you want for things you cannot cut, like whole apples.'],
      5: ['Remainder: how many apples are left after sharing (2).', '`%` gives what does not fit evenly. 5 people × 3 apples = 15, and 17 − 15 = 2.'],
      6: ['Normal division: the exact share (3.4).', '`/` always gives a float, even when the answer is a whole number.'],
      8: ['Prints the whole-apple share.', 'Separate arguments print with spaces between.'],
      9: ['Prints the leftovers.', 'Shows the result of `%`.'],
      10: ['Prints the exact share.', 'Notice the decimal: this came from `/`.'],
      11: ['Calculates and prints 2 to the power 10.', '`**` is the power operator. 2 × 2 × ... (10 times) = 1024.'],
      12: ['Asks "is the remainder zero?" and prints the boolean answer.', '`==` compares; it does not store. 2 is not 0, so the answer is `False`.'],
      13: ['Checks two conditions joined with `and`.', 'Both sides must be `True` for `and` to be `True`: 17 ≥ 5 and 5 > 0, so `True`.'],
      14: ['Repeats `"!"` three times, then joins it to `"Hi"`.', '`*` runs before `+`, even for strings, so this is `"Hi" + "!!!"`.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Step through and watch the three variables \`each\`, \`left_over\`, and \`exact\` appear. Before pressing **Next step** on each \`print\` line, try to predict what it will show.`,
  output: `Each person gets 3 apples
Apples left over: 2
Exact share: 3.4
2 to the power 10 is 1024
Is the share fair? False
Enough for everyone? True
Hi!!!`,
  mistakes: [
    {
      title: 'Using = when you mean ==',
      md: 'Inside a question (like an `if`, coming in the next lesson), you need `==`. A single `=` tries to store a value, which makes no sense there.',
      code: { lang: 'python', src: `score = 10
if score = 10:
    print("Perfect!")` },
      error: `  File "main.py", line 2
    if score = 10:
       ^^^^^^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?`,
      fix: 'Use `==` to compare. Python\'s message even suggests it.',
      fixed: { lang: 'python', src: `score = 10
if score == 10:
    print("Perfect!")` }
    },
    {
      title: 'Dividing by zero',
      md: 'Division by zero has no answer in math, so Python stops with an error rather than inventing one.',
      code: { lang: 'python', src: `people = 0
print(17 / people)` },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(17 / people)
          ~~~^~~~~~~~
ZeroDivisionError: division by zero`,
      fix: 'Make sure the number you divide by cannot be zero. In lesson 2.5 you will learn to check first with an `if`.',
      fixed: { lang: 'python', src: `people = 5
print(17 / people)` }
    },
    {
      title: 'Forgetting the order of operations',
      md: 'This finds the average of two test scores... or does it? `*` and `/` happen before `+`, so only the second score is divided.',
      code: { lang: 'python', src: `average = 80 + 90 / 2
print(average)` },
      error: `(no error message, but the answer is wrong)
125.0`,
      fix: 'Add parentheses so the addition happens first.',
      fixed: { lang: 'python', src: `average = (80 + 90) / 2
print(average)` }
    }
  ],
  project: {
    title: 'A pizza party planner',
    md: `Work out how many pizzas to order.

**Plan.** Ask how many guests are coming and how many slices each will eat. Each pizza has 8 slices. Print the total slices needed, how many pizzas to order, and how many slices will be spare.

**How it works.** \`slices // 8\` would round *down*, leaving people hungry. A classic trick rounds *up*: \`(slices + 7) // 8\`. Adding 7 pushes any partial pizza over the line into a whole one. (If \`slices\` is exactly 16, then \`23 // 8\` is still 2; if it is 17, \`24 // 8\` becomes 3.) The spare slices are then \`pizzas * 8 - slices\`.`,
    code: {
      lang: 'python',
      file: 'pizza.py',
      src: `guests = int(input("How many guests? "))
slices_each = int(input("Slices per guest? "))

slices = guests * slices_each
pizzas = (slices + 7) // 8
spare = pizzas * 8 - slices

print(f"Slices needed: {slices}")
print(f"Order {pizzas} pizzas.")
print(f"Spare slices: {spare}")`,
      notes: {
        1: ['Asks for the number of guests, as an int.', 'We will do math with it, so convert immediately.'],
        2: ['Asks how many slices each guest eats.', 'Also converted, for the multiplication below.'],
        4: ['Total slices needed.', 'Guests times slices each.'],
        5: ['Number of pizzas, rounded **up**.', 'Adding 7 before floor-dividing by 8 turns any leftover fraction into one more pizza.'],
        6: ['Slices left over.', 'Slices ordered minus slices needed.'],
        8: ['Prints the slices needed.', 'An f-string shows the number in a sentence.'],
        9: ['Prints the order.', 'The key answer.'],
        10: ['Prints the spare slices.', 'A nice check that the rounding worked.']
      },
      stdin: ['7', '3'],
      run: true
    },
    output: `How many guests? 7
Slices per guest? 3
Slices needed: 21
Order 3 pizzas.
Spare slices: 3`
  },
  exercise: {
    md: `Convert a number of seconds into hours, minutes, and seconds. For \`4000\` seconds the program should print \`4000 seconds is 1 h 6 min 40 s\`.

Use only \`//\` and \`%\`.`,
    starter: { lang: 'python', src: `total = int(input("Seconds? "))
`, stdin: ['4000'] },
    hints: [
      'There are 3600 seconds in an hour. `total // 3600` gives the whole hours.',
      'What is left after the hours is `total % 3600`. Divide that by 60 (with `//`) for minutes; the remainder (`% 60`) is the seconds.'
    ],
    solution: { lang: 'python', src: `total = int(input("Seconds? "))
hours = total // 3600
rest = total % 3600
minutes = rest // 60
seconds = rest % 60
print(f"{total} seconds is {hours} h {minutes} min {seconds} s")`, stdin: ['4000'] },
    solutionMd: '`4000 // 3600` is 1 hour, with `4000 % 3600 = 400` seconds left. `400 // 60` is 6 minutes, with `400 % 60 = 40` seconds left. `//` and `%` always work as a pair: "how many whole ones" and "what is left over".',
    output: `Seconds? 4000
4000 seconds is 1 h 6 min 40 s`
  },
  quiz: [
    {
      q: 'What is `17 % 5`?',
      answer: 2,
      options: [
        ['`3`', 'That is `17 // 5`: how many whole 5s fit in 17.'],
        ['`3.4`', 'That is `17 / 5`.'],
        ['`2`', 'Correct. 5 fits into 17 three times (15), leaving a remainder of 2.'],
        ['`85`', 'That is `17 * 5`.']
      ]
    },
    {
      q: 'What is `2 + 3 * 4`?',
      answer: 1,
      options: [
        ['`20`', 'That would be `(2 + 3) * 4`. Multiplication happens first.'],
        ['`14`', 'Right. `3 * 4 = 12` first, then `2 + 12 = 14`.'],
        ['`24`', 'Not a possible order of these operations.'],
        ['An error', 'This is a valid expression.']
      ]
    },
    {
      q: 'What is `10 / 2`?',
      answer: 0,
      options: [
        ['`5.0`', 'Yes. `/` always produces a float, even when the division is exact.'],
        ['`5`', 'That is `10 // 2`. Plain `/` gives a float.'],
        ['`"5"`', 'Math never produces a string.'],
        ['`0`', 'That is `10 % 2`, the remainder.']
      ]
    },
    {
      q: 'If `age = 15`, what is `age >= 13 and age <= 19`?',
      answer: 3,
      options: [
        ['`False`', 'Both comparisons are true for 15.'],
        ['`15`', 'Comparisons and `and` produce `True` or `False` here.'],
        ['An error', 'This is valid: two comparisons joined with `and`.'],
        ['`True`', 'Correct. 15 ≥ 13 is `True` and 15 ≤ 19 is `True`, and `True and True` is `True`.']
      ]
    }
  ],
  recap: [
    'Arithmetic: `+ - * /`, plus `//` (whole times), `%` (remainder), and `**` (power). `/` always gives a float.',
    'Order: `**`, then `* / // %`, then `+ -`. Parentheses override it.',
    'Comparisons (`== != < > <= >=`) produce `True` or `False`. `=` stores; `==` compares.',
    '`and`, `or`, `not` combine booleans.',
    'Floats can be slightly imprecise (`0.1 + 0.2`); `round()` helps.'
  ]
};

window.LESSONS['m2-5'] = {
  id: 'm2-5',
  minutes: 35,
  goal: [
    'make your program choose what to do with `if`, `elif`, and `else`',
    'write [[conditions|condition]] using comparisons and `and` / `or` / `not`',
    'use [[indentation]] correctly to group lines into a [[block]]',
    'trace which branch runs for a given input'
  ],
  analogy: {
    icon: '🚦',
    md: `Every morning you make decisions like this: **if** it is raining, take an umbrella. **Otherwise if** it is cold, take a jacket. **Otherwise**, wear a T-shirt.

You check the questions in order and act on the **first** one that is true. Once you have decided, you stop asking. Python's \`if\`, \`elif\` ("else if"), and \`else\` work exactly the same way.`
  },
  explain: `Until now, every line of your programs ran, top to bottom. **Conditionals** let a program choose which lines run.

### if

\`\`\`python
if temperature > 30:
    print("It's hot!")
\`\`\`

- \`if\` is followed by a **[[condition]]**: an expression that is \`True\` or \`False\`.
- The line ends with a colon \`:\`. The colon means "a block of code is coming".
- The lines that belong to the \`if\` are **indented** by 4 spaces. They form a **[[block]]**. They run only when the condition is \`True\`.

### else

\`else\` gives the code to run when the condition is \`False\`. It has no condition of its own:

\`\`\`python
if raining:
    print("Take an umbrella.")
else:
    print("No umbrella needed.")
\`\`\`

Exactly one of the two blocks runs, never both.

### elif

When there are more than two choices, add \`elif\` branches between \`if\` and \`else\`:

\`\`\`python
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
else:
    print("Keep practising!")
\`\`\`

Python checks from the top and runs the **first** branch whose condition is \`True\`, then skips the rest. For \`score = 95\`, both \`>= 90\` and \`>= 80\` are true, but only "A" is printed, because the first match wins.

:::why Why does indentation matter so much?
Many languages use curly braces \`{ }\` to group lines. Python uses indentation instead. The indentation **is** the grouping: it tells Python which lines belong inside the \`if\`. As a bonus, it forces code to look tidy. Use 4 spaces per level (VS Code inserts them when you press Tab).
:::

:::warn Order your elif branches carefully
Put the most specific (or strictest) condition first. If you check \`score >= 50\` before \`score >= 90\`, a score of 95 matches the first branch and never reaches the second.
:::

### Truthy and falsy (a peek)

You can also write \`if raining:\` with a boolean variable on its own, which reads naturally. Python also treats some values as false in a condition: \`0\`, \`""\` (an empty string), and empty collections. So \`if name:\` means "if the name is not empty".`,
  code: {
    lang: 'python',
    file: 'weather.py',
    src: `temperature = 23
raining = False

if temperature > 30:
    print("It's hot! Wear a hat.")
elif temperature >= 18:
    print("Nice and warm.")
else:
    print("Bring a jacket.")

if raining:
    print("Take an umbrella.")
else:
    print("No umbrella needed.")

if temperature >= 18 and not raining:
    print("Great day for a picnic!")`,
    notes: {
      1: ['Stores the temperature in degrees Celsius.', 'Try changing this number in the runner below to see different branches run.'],
      2: ['Stores whether it is raining.', 'A boolean is perfect for a yes/no fact.'],
      4: ['Asks: is it above 30 degrees?', 'The colon starts a block. 23 > 30 is `False`, so Python skips line 5 and moves to the `elif`.'],
      5: ['Runs only if it is above 30.', 'Indented 4 spaces, so it belongs to the `if` on line 4.'],
      6: ['Otherwise, asks: is it at least 18 degrees?', '`elif` is only checked when every condition above it was `False`. 23 >= 18 is `True`.'],
      7: ['Runs because the `elif` condition was `True`.', 'Once a branch runs, Python skips the remaining `elif`/`else` branches.'],
      8: ['`else`: the fallback when nothing above matched.', 'It has no condition. Here it is skipped, because the `elif` already matched.'],
      9: ['Would run only if the temperature were below 18.', 'Exactly one of lines 5, 7, or 9 runs, never two.'],
      11: ['Starts a new, separate decision: is it raining?', 'This `if` is not connected to the first one. `raining` is `False`, so its block is skipped.'],
      12: ['Runs only when it is raining.', 'Part of the `if` block on line 11.'],
      13: ['Fallback for the raining question.', 'Runs because `raining` was `False`.'],
      14: ['Prints that no umbrella is needed.', 'Part of the `else` block.'],
      16: ['Checks two things at once: warm enough **and** not raining.', '`not raining` flips `False` to `True`. Both sides are `True`, so `and` gives `True`.'],
      17: ['Runs because both conditions were met.', 'An `if` with no `else` does nothing when its condition is `False`.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Step through and notice which lines get the yellow highlight and which are **jumped over**. Python visits line 4, finds it false, and jumps to line 6. After line 7 it skips straight past the \`else\` to line 11. Then change \`temperature\` to \`35\` or \`10\` in the runner below and predict the output before pressing Run.`,
  output: `Nice and warm.
No umbrella needed.
Great day for a picnic!`,
  mistakes: [
    {
      title: 'Forgetting the colon',
      md: 'Every `if`, `elif`, and `else` line must end with `:`.',
      code: { lang: 'python', src: `age = 20
if age >= 18
    print("Adult")` },
      error: `  File "main.py", line 2
    if age >= 18
                ^
SyntaxError: expected ':'`,
      fix: 'Add the colon at the end of the line.',
      fixed: { lang: 'python', src: `age = 20
if age >= 18:
    print("Adult")` }
    },
    {
      title: 'Forgetting to indent the block',
      md: 'After a colon, Python expects at least one indented line.',
      code: { lang: 'python', src: `age = 20
if age >= 18:
print("Adult")` },
      error: `  File "main.py", line 3
    print("Adult")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 2`,
      fix: 'Indent the line by 4 spaces so it belongs to the `if`.',
      fixed: { lang: 'python', src: `age = 20
if age >= 18:
    print("Adult")` }
    },
    {
      title: 'Comparing the raw input string with a number',
      md: '`input()` returns a string, and Python cannot ask whether a string is bigger than a number.',
      code: { lang: 'python', src: `age = input("Age? ")
if age >= 18:
    print("Adult")`, stdin: ['20'] },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    if age >= 18:
       ^^^^^^^^^
TypeError: '>=' not supported between instances of 'str' and 'int'`,
      fix: 'Convert the input to a number first. ("Instances of \'str\' and \'int\'" means "a string and an integer".)',
      fixed: { lang: 'python', src: `age = int(input("Age? "))
if age >= 18:
    print("Adult")`, stdin: ['20'] }
    },
    {
      title: 'Branches in the wrong order',
      md: 'A score of 95 should get an A, but the first true condition wins, and `>= 50` is true.',
      code: { lang: 'python', src: `score = 95
if score >= 50:
    print("Pass")
elif score >= 90:
    print("A")` },
      error: `(no error message, but the result is wrong)
Pass`,
      fix: 'Check the strictest condition first.',
      fixed: { lang: 'python', src: `score = 95
if score >= 90:
    print("A")
elif score >= 50:
    print("Pass")` }
    }
  ],
  project: {
    title: 'A grade calculator',
    md: `Turn a test score into a letter grade.

**Plan.**
1. Ask for a score and convert it to an int.
2. First check the score is valid (0 to 100). If not, say so.
3. Otherwise, pick the grade: A for 90+, B for 80+, C for 70+, D for 60+, F below that.
4. Print an encouraging message.

**How it works.** The validity check uses \`or\`: the score is invalid if it is below 0 **or** above 100. The grade branches go from strictest to loosest, so the first match is always the right grade. Each branch sets a variable \`grade\` instead of printing, so one \`print\` at the end shows the result. Notice the second \`if\` is **nested** (indented) inside the \`else\`: it only runs for valid scores.`,
    code: {
      lang: 'python',
      file: 'grades.py',
      src: `score = int(input("Enter the score (0-100): "))

if score < 0 or score > 100:
    print("That score is not between 0 and 100.")
else:
    if score >= 90:
        grade = "A"
    elif score >= 80:
        grade = "B"
    elif score >= 70:
        grade = "C"
    elif score >= 60:
        grade = "D"
    else:
        grade = "F"
    print(f"A score of {score} is a grade {grade}.")
    if grade == "F":
        print("Don't give up: review the material and try again.")
    else:
        print("Well done!")`,
      notes: {
        1: ['Asks for the score and converts it to an int.', 'Comparisons with numbers need a number, not text.'],
        3: ['Checks for an impossible score.', '`or` makes this `True` if either problem is present.'],
        4: ['Tells the user the score was invalid.', 'Validating input first avoids nonsense results.'],
        5: ['Everything below runs only for valid scores.', 'The rest of the program is indented one level, inside this `else`.'],
        6: ['Checks for an A first.', 'Strictest condition first, so 95 does not fall into a lower grade.'],
        7: ['Stores "A" in `grade`.', 'Storing instead of printing lets one `print` handle all grades.'],
        8: ['Otherwise, checks for a B.', 'Only reached if the score is below 90.'],
        9: ['Stores "B".', 'Same pattern for every grade.'],
        10: ['Otherwise, checks for a C.', 'Below 80 but maybe 70 or above.'],
        11: ['Stores "C".', ''],
        12: ['Otherwise, checks for a D.', ''],
        13: ['Stores "D".', ''],
        14: ['Everything else is an F.', 'The `else` catches every score below 60.'],
        15: ['Stores "F".', ''],
        16: ['Prints the result.', 'Indented to the `else` level (not the grade branches), so it runs once for every valid score.'],
        17: ['A second decision, based on the grade.', 'You can compare strings with `==`.'],
        18: ['Encouragement for a failing grade.', 'Errors and low scores are clues, not failures.'],
        19: ['Otherwise...', ''],
        20: ['Congratulates the user.', '']
      },
      stdin: ['87'],
      run: true
    },
    output: `Enter the score (0-100): 87
A score of 87 is a grade B.
Well done!`
  },
  exercise: {
    md: `Write a **ticket price** program. Ask for the visitor's age and print the price:

- under 3: free
- 3 to 12: $5
- 13 to 64: $12
- 65 and over: $7

Then test your program with the ages 2, 3, 12, 13, 64, and 65. These "edge" values are exactly where bugs hide.`,
    starter: { lang: 'python', src: `age = int(input("Age? "))
`, stdin: ['12'] },
    hints: [
      'Start with `if age < 3:`. Then use `elif age <= 12:`: you already know the age is at least 3 if Python gets that far.',
      'You need three `elif`/`else` branches after the first `if`. The last one can be a plain `else` for 65 and over.'
    ],
    solution: { lang: 'python', src: `age = int(input("Age? "))
if age < 3:
    print("Free entry!")
elif age <= 12:
    print("Child ticket: $5")
elif age <= 64:
    print("Adult ticket: $12")
else:
    print("Senior ticket: $7")`, stdin: ['12'] },
    solutionMd: 'Each `elif` only runs when every condition above it was false, so `elif age <= 12` already knows the age is 3 or more. That is why you do not need `age >= 3 and age <= 12`. Testing the edges (12 and 13, 64 and 65) proves that `<=` versus `<` is right.',
    output: `Age? 12
Child ticket: $5`
  },
  quiz: [
    {
      q: 'With `x = 15`, what does this print?\n\n```python\nif x > 10:\n    print("big")\nelif x > 5:\n    print("medium")\nelse:\n    print("small")\n```',
      answer: 0,
      options: [
        ['`big`', 'Correct. The first condition is true, so its block runs and the rest are skipped.'],
        ['`medium`', '15 > 5 is true, but `elif` is only checked when the `if` was false.'],
        ['`big` and `medium`', 'Only one branch of an if/elif/else chain ever runs.'],
        ['`small`', '`else` only runs if nothing above matched.']
      ]
    },
    {
      q: 'What does the colon at the end of an `if` line mean?',
      answer: 2,
      options: [
        ['It ends the program', 'No; it introduces a block.'],
        ['It is optional decoration', 'Leaving it out causes `SyntaxError: expected \':\'`.'],
        ['An indented block of code follows', 'Yes. The colon says "the lines that belong to me come next, indented".'],
        ['It compares two values', 'Comparisons use operators like `==` and `>`.']
      ]
    },
    {
      q: 'How does Python know which lines belong inside an `if`?',
      answer: 3,
      options: [
        ['They are in curly braces', 'Some languages do that, but Python does not.'],
        ['They are all on the same line', 'Blocks usually span several lines.'],
        ['Python guesses from the meaning', 'Python never guesses; it follows strict rules.'],
        ['They are indented under it', 'Correct. Indentation defines the block.']
      ]
    },
    {
      q: 'With `raining = False` and `cold = True`, what is `raining or cold`?',
      answer: 1,
      options: [
        ['`False`', '`or` only needs one side to be true.'],
        ['`True`', 'Right. `cold` is true, so `raining or cold` is true.'],
        ['`None`', '`or` with booleans gives a boolean.'],
        ['An error', 'Combining booleans with `or` is valid.']
      ]
    }
  ],
  recap: [
    '`if condition:` runs its indented block only when the condition is `True`.',
    '`elif` adds more choices; `else` is the fallback. The **first** true branch wins, and only one runs.',
    'Every `if`/`elif`/`else` line ends with `:`, and its block is indented 4 spaces.',
    'Order branches from strictest to loosest, and test the edge values.',
    'Convert input to numbers before comparing them with numbers.'
  ]
};

window.LESSONS['m2-6'] = {
  id: 'm2-6',
  minutes: 40,
  goal: [
    'repeat code with a `for` [[loop]] and with a `while` loop',
    'generate number sequences with `range()`',
    'stop a loop early with `break`, and skip an [[iteration]] with `continue`',
    'keep a running total inside a loop, and avoid [[infinite loops|infinite loop]]'
  ],
  analogy: {
    icon: '🔁',
    md: `Imagine handing out exam papers. You do not write separate instructions for each student ("give a paper to Ana, give a paper to Ben, ..."). You say once: **for each student in the room, give them a paper.** That is a \`for\` loop.

Now imagine stirring soup: **while** the soup is not boiling, keep stirring. You do not know in advance how many stirs it takes; you keep checking. That is a \`while\` loop.`
  },
  explain: `A **[[loop]]** repeats a block of code. Each trip through the block is called an **[[iteration]]**.

### for loops: once per item

\`\`\`python
for name in ["Ana", "Ben", "Cleo"]:
    print("Hello,", name)
\`\`\`

The variable \`name\` takes each value in turn: first \`"Ana"\`, then \`"Ben"\`, then \`"Cleo"\`. The indented block runs once for each. (The square brackets make a *list*; lesson 2.7 is all about lists.) You can loop over the characters of a string too: \`for letter in "hey":\`.

### range(): counting

\`range()\` produces a sequence of numbers to loop over:

| Code | Numbers produced |
|---|---|
| \`range(5)\` | 0, 1, 2, 3, 4 |
| \`range(1, 5)\` | 1, 2, 3, 4 |
| \`range(0, 10, 2)\` | 0, 2, 4, 6, 8 |

:::warn range stops BEFORE the end number
\`range(1, 5)\` gives 1 to 4, not 1 to 5. Think of the end number as "stop when you reach this". To count 1 to 10, write \`range(1, 11)\`.
:::

### while loops: as long as a condition is True

\`\`\`python
countdown = 3
while countdown > 0:
    print(countdown)
    countdown = countdown - 1
\`\`\`

Before each iteration, Python checks the condition. If it is \`True\`, the block runs; then it checks again. When it becomes \`False\`, the loop ends and the program continues below it.

Something inside the loop **must** eventually make the condition \`False\`. Here, \`countdown\` goes down by one each time. Forget that line and you get an **[[infinite loop]]**: the program repeats forever.

:::tip Stuck in an infinite loop?
Press **Ctrl + C** in the terminal to stop the program. In this website's runner, a program that runs far too long is stopped for you.
:::

### break and continue

- \`break\` exits the loop immediately, skipping any remaining iterations.
- \`continue\` skips the rest of **this** iteration and jumps to the next one.

\`\`\`python
for n in range(1, 6):
    if n == 3:
        continue      # skip 3
    print(n)          # prints 1, 2, 4, 5
\`\`\`

### for or while?

Use \`for\` when you know what you are looping over (each item, or a fixed count). Use \`while\` when you repeat "until something happens" (until the user types quit, until a guess is right).

:::why Why does total = total + number work in a loop?
This is the **accumulator** pattern. \`total\` starts at 0 *before* the loop. Each iteration takes the current total, adds one number, and stores the result back. After the loop, \`total\` holds the sum of everything. If you set \`total = 0\` *inside* the loop, it would reset every time.
:::`,
  code: {
    lang: 'python',
    file: 'loops.py',
    src: `total = 0
for number in range(1, 5):
    total = total + number
    print("Added", number, "-> total is", total)
print("Final total:", total)

countdown = 3
while countdown > 0:
    print(countdown, "...")
    countdown = countdown - 1
print("Lift off!")

for word in ["apple", "stop", "pear"]:
    if word == "stop":
        break
    print(word)`,
    notes: {
      1: ['Creates the running total, starting at 0.', 'The accumulator must exist **before** the loop, so it is not reset on every iteration.'],
      2: ['Loops with `number` taking the values 1, 2, 3, 4.', '`range(1, 5)` stops before 5. The indented lines below form the loop body.'],
      3: ['Adds the current number to the total.', 'Right side first: current total plus number, then the result replaces the old total.'],
      4: ['Prints progress on each iteration.', 'Printing inside a loop is a great way to see what is happening at every step.'],
      5: ['Prints the final total, once.', 'Not indented, so it is **after** the loop and runs only when the loop is finished.'],
      7: ['Sets the starting value for the countdown.', 'The `while` condition will check this variable.'],
      8: ['Repeats while `countdown` is greater than 0.', 'Python checks this condition before every iteration.'],
      9: ['Prints the current countdown number.', 'Part of the loop body.'],
      10: ['Decreases `countdown` by 1.', 'This is what eventually makes the condition `False`. Without it, the loop would never end.'],
      11: ['Prints "Lift off!" once the loop has finished.', 'Runs when `countdown` reaches 0 and `0 > 0` is `False`.'],
      13: ['Loops over a list of three words.', 'The loop variable `word` takes each value in order.'],
      14: ['Checks whether this word is "stop".', 'A condition inside a loop decides what happens on each iteration.'],
      15: ['Leaves the loop immediately.', '`break` ends the whole loop, so "pear" is never reached.'],
      16: ['Prints the word.', 'Only reached for words before "stop".']
    },
    run: true,
    trace: true
  },
  walkthrough: `This is the best program in the course so far for the step-through view. Watch the yellow line **jump back up** to line 2 after line 4, and watch \`number\` and \`total\` change on every trip. In the \`while\` loop, see Python check line 8 again before each iteration. At the end, notice "pear" is never printed.`,
  output: `Added 1 -> total is 1
Added 2 -> total is 3
Added 3 -> total is 6
Added 4 -> total is 10
Final total: 10
3 ...
2 ...
1 ...
Lift off!
apple`,
  mistakes: [
    {
      title: 'An infinite loop: forgetting to update the variable',
      md: 'Nothing inside the loop changes `countdown`, so `countdown > 0` is `True` forever.',
      code: { lang: 'python', test: false, src: `countdown = 3
while countdown > 0:
    print(countdown)` },
      error: `(no error at first: the program prints 3 forever)
3
3
3
...
(after you press Ctrl + C:)
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(countdown)
KeyboardInterrupt`,
      fix: 'Make sure something inside the loop moves it toward ending. Here, decrease `countdown`. `KeyboardInterrupt` means "you stopped it with the keyboard", not a bug in itself.',
      fixed: { lang: 'python', src: `countdown = 3
while countdown > 0:
    print(countdown)
    countdown = countdown - 1` }
    },
    {
      title: 'Looping over a number instead of a range',
      md: 'A `for` loop needs a sequence of items. A single number is not a sequence.',
      code: { lang: 'python', src: `for i in 5:
    print(i)` },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    for i in 5:
             ^
TypeError: 'int' object is not iterable`,
      fix: '"Not iterable" means "cannot be looped over". Use `range(5)` to get the numbers 0 to 4.',
      fixed: { lang: 'python', src: `for i in range(5):
    print(i)` }
    },
    {
      title: 'Off by one with range',
      md: 'The goal is to print 1 to 5, but `range(1, 5)` stops before 5.',
      code: { lang: 'python', src: `for i in range(1, 5):
    print(i)` },
      error: `(no error message, but 5 is missing)
1
2
3
4`,
      fix: 'The end number of `range()` is never included. Use one more than the last number you want.',
      fixed: { lang: 'python', src: `for i in range(1, 6):
    print(i)` }
    },
    {
      title: 'Resetting the total inside the loop',
      md: 'Because `total = 0` is inside the loop, it is reset on every iteration, and only the last number survives.',
      code: { lang: 'python', src: `for n in range(1, 4):
    total = 0
    total = total + n
print(total)` },
      error: `(no error message, but the sum is wrong)
3`,
      fix: 'Create the accumulator once, **before** the loop.',
      fixed: { lang: 'python', src: `total = 0
for n in range(1, 4):
    total = total + n
print(total)` }
    }
  ],
  project: {
    title: 'A number guessing game',
    md: `The computer picks a secret number from 1 to 100. You have 7 guesses; after each one it tells you "higher" or "lower".

**Plan.**
1. Pick a random secret number.
2. Repeat up to 7 times: ask for a guess, compare it with the secret.
3. If correct, congratulate and stop the loop early with \`break\`.
4. Otherwise, give a hint.
5. After the loop, if nobody guessed it, reveal the number.

**How it works.** \`import random\` brings in Python's random-number tools (lesson 2.11 explains imports; for now read it as "bring in the dice"). \`random.randint(1, 100)\` picks a whole number from 1 to 100, including both ends. A \`for\` loop with \`range(1, 8)\` gives exactly 7 tries, and \`attempt\` tells the player which try they are on. A boolean \`won\` remembers whether the player succeeded, so the program knows what to say after the loop.

:::tip A clever strategy
Always guess the middle of the remaining range: 50, then 25 or 75, and so on. Each guess halves the possibilities, so 7 guesses are always enough for 1 to 100. Programmers call this *binary search*.
:::

The Input box below holds 7 guesses that follow this strategy only roughly. Because the secret is random, the result changes every time you press Run. Change the inputs and play!`,
    code: {
      lang: 'python',
      file: 'guess.py',
      src: `import random

secret = random.randint(1, 100)
won = False
print("I'm thinking of a number from 1 to 100.")

for attempt in range(1, 8):
    guess = int(input(f"Guess #{attempt}: "))
    if guess == secret:
        print(f"Yes! It was {secret}. You got it in {attempt} tries.")
        won = True
        break
    elif guess < secret:
        print("Higher!")
    else:
        print("Lower!")

if not won:
    print(f"Out of guesses. The number was {secret}.")`,
      notes: {
        1: ['Brings in the `random` module.', 'Python\'s random-number tools live in a separate module that you load with `import`.'],
        3: ['Picks a random whole number from 1 to 100.', 'Both ends are included. A different number every run makes the game replayable.'],
        4: ['Remembers whether the player has won yet.', 'After the loop, this tells us which message to show.'],
        5: ['Explains the game.', 'Always tell the user what is going on.'],
        7: ['Loops 7 times, with `attempt` going 1 to 7.', '`range(1, 8)` stops before 8. Starting at 1 makes the attempt numbers human-friendly.'],
        8: ['Asks for a guess and converts it to an int.', 'The prompt uses an f-string to show the attempt number.'],
        9: ['Checks for a correct guess.', '`==` compares the two numbers.'],
        10: ['Celebrates and reports the number of tries.', '`attempt` holds the current try number.'],
        11: ['Records the win.', 'The code after the loop needs to know.'],
        12: ['Leaves the loop early.', 'No point asking for more guesses once it is solved.'],
        13: ['Checks whether the guess was too low.', 'Only reached if the guess was wrong.'],
        14: ['Hints to go higher.', ''],
        15: ['Otherwise the guess was too high.', ''],
        16: ['Hints to go lower.', ''],
        18: ['After the loop: did the player fail?', '`not won` is `True` only if `won` is still `False`.'],
        19: ['Reveals the secret number.', 'A fair ending: the player learns the answer.']
      },
      stdin: ['50', '25', '75', '12', '88', '37', '63'],
      run: true
    }
  },
  exercise: {
    md: `Print the **times table** for a number the user chooses, from 1 to 10, like this for 7:

\`\`\`text
7 x 1 = 7
7 x 2 = 14
...
7 x 10 = 70
\`\`\`

Then add one more line after the loop: the **sum** of all ten answers.`,
    starter: { lang: 'python', src: `n = int(input("Which times table? "))
`, stdin: ['7'] },
    hints: [
      'Use `for i in range(1, 11):`. Remember the end number is not included.',
      'For the sum, create `total = 0` **before** the loop and add `n * i` to it inside the loop. Print it after the loop (not indented).'
    ],
    solution: { lang: 'python', src: `n = int(input("Which times table? "))
total = 0
for i in range(1, 11):
    answer = n * i
    print(f"{n} x {i} = {answer}")
    total = total + answer
print(f"Sum of all answers: {total}")`, stdin: ['7'] },
    solutionMd: '`range(1, 11)` produces 1 to 10. Each iteration calculates one answer, prints it, and adds it to the running `total`. The last `print` is not indented, so it runs once, after the loop. (For 7 the sum is 7 × 55 = 385.)',
    output: `Which times table? 7
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
Sum of all answers: 385`
  },
  quiz: [
    {
      q: 'Which numbers does `range(2, 6)` produce?',
      answer: 1,
      options: [
        ['2, 3, 4, 5, 6', 'The end number is never included.'],
        ['2, 3, 4, 5', 'Correct. It starts at 2 and stops before 6.'],
        ['3, 4, 5, 6', 'The start number is included.'],
        ['0, 1, 2, 3, 4, 5', 'That would be `range(6)`.']
      ]
    },
    {
      q: 'What does `break` do inside a loop?',
      answer: 3,
      options: [
        ['Skips to the next iteration', 'That is `continue`.'],
        ['Pauses the program', 'Python has no pause button here; `break` leaves the loop.'],
        ['Causes an error', '`break` is a normal, valid statement.'],
        ['Exits the loop immediately', 'Yes. The program continues with the first line after the loop.']
      ]
    },
    {
      q: 'Why does this loop never end?\n\n```python\nn = 1\nwhile n < 5:\n    print(n)\n```',
      answer: 0,
      options: [
        ['`n` never changes, so `n < 5` is always True', 'Right. Add `n = n + 1` inside the loop.'],
        ['`while` loops always run forever', 'They stop as soon as their condition is false.'],
        ['`print()` restarts the loop', '`print()` only shows output.'],
        ['It needs a `for` instead', 'A `while` loop is fine here; it is missing an update.']
      ]
    },
    {
      q: 'When is `while` a better choice than `for`?',
      answer: 2,
      options: [
        ['When looping over every item in a list', '`for` is designed for exactly that.'],
        ['When counting from 1 to 10', '`for i in range(1, 11)` is clearer.'],
        ['When you repeat until something happens and do not know how many times in advance', 'Correct, for example "until the user types quit".'],
        ['Never; for can do everything', 'Both have their place.']
      ]
    }
  ],
  recap: [
    'A `for` loop runs its block once per item: `for item in sequence:`.',
    '`range(start, stop)` counts from `start` up to, but **not including**, `stop`.',
    'A `while` loop repeats as long as its condition is `True`; something inside must eventually make it `False`.',
    '`break` exits a loop; `continue` skips to the next iteration.',
    'Accumulators (like `total = 0`) are created before the loop and updated inside it.'
  ]
};
