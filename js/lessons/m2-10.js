/* Module 2, lesson 10: Errors and exceptions. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-10'] = {
  id: 'm2-10',
  minutes: 35,
  goal: [
    'tell the difference between a syntax error and a runtime exception',
    'read a traceback from the bottom up to find what went wrong and where',
    'recognize NameError, TypeError, ValueError, ZeroDivisionError, IndexError, and KeyError',
    'catch specific exceptions with try, except, else, and finally, and raise your own with raise'
  ],
  analogy: {
    icon: '🚨',
    md: `A smoke alarm does not stop fires from starting. It shouts when something is wrong, tells you which room to check, and gives you a chance to act before the whole house is in trouble.

In Python, an [[error]] report works the same way. The [[traceback]] is the alarm's readout: it names the problem and points to the exact line where it happened.

An [[exception]] is also like a safety net under a trapeze artist. When a step fails, Python drops into the net instead of letting the whole show fall apart. You can set up your own net with [[try/except|try/except]], so your program catches the problem, stays calm, and keeps helping the user.`
  },
  explain: `By now you have written programs that print, decide, repeat, store lists, and use functions. Today you meet the moment every programmer faces many times a day: something goes wrong, and Python tells you about it.

Here is the most important sentence in this lesson: **Errors are clues, not failures.** Every error message is Python trying to help you. Once you can read one calmly, you have a skill that separates people who guess from people who fix.

### Two kinds of trouble: syntax errors and exceptions

A **syntax error** happens before your program starts running. Python reads your file like a careful editor and notices that a rule of the language was broken: a missing closing parenthesis, a forgotten quote, a missing colon. Python reports the line, and nothing in the program runs. Think of a recipe with a missing ingredient list: the cook stops at the top of the page before turning on the stove.

A **runtime error**, called an [[exception]] in Python, happens while the program is running. The spelling and grammar were fine, so Python started, ran a few lines, and then hit something it could not do: dividing by zero, turning the word "twelve" into a number, or looking up a name that does not exist. Python stops at that line and prints a [[traceback]].

### Reading a traceback from the bottom up

A [[traceback]] looks scary because it has several lines. It is easier than it looks. Read it **from the bottom up**:

1. **The last line is the headline.** It names the kind of error and gives a short message. For example, \`ZeroDivisionError: division by zero\` tells you Python tried to divide by zero.
2. **The line above the headline shows the code that failed**, with little \`^\` marks pointing at the exact piece that caused trouble.
3. **The \`File "..."\` lines show where to look**: the file name and line number. If your program called a [[function]] that called another function, you see each stop along the way, with the oldest call at the top and the newest at the bottom.

:::tip Start with the last line
When a traceback appears, cover everything except the bottom line first. That line tells you what happened. Then look up one line at a time to see where it happened.
:::

The last line is a normal [[statement]] you can run in the Python shell. Try typing \`"10" + 5\` or \`int("twelve")\` to see the message appear without any file at all.`,
  diagram: 'traceback',
  sections: [
    {
      h: 'The exceptions you will meet most',
      md: `Python has names for each kind of problem, and the names are quite descriptive once you read them in plain words.

| Exception | What it means | A line that causes it |
|---|---|---|
| \`NameError\` | Python does not recognize a name. Often a variable was never created, or text lost its quotes. | \`print(Hello)\` |
| \`TypeError\` | A value was used with the wrong [[data type]], such as adding text to a number. | \`"10" + 5\` |
| \`ValueError\` | The type is right but the value makes no sense, such as asking \`int()\` to read \`"twelve"\`. | \`int("twelve")\` |
| \`ZeroDivisionError\` | Something was divided by zero, which is impossible. | \`10 / 0\` |
| \`IndexError\` | A [[list]] or string was asked for a position it does not have. | \`names[5]\` on a two-item list |
| \`KeyError\` | A [[dictionary]] was asked for a [[key]] it does not contain. | \`scores["Bo"]\` when only "Ana" is stored |

**NameError** is the one you will see first. It usually means a spelling mismatch, or text that should have been in quotes. Writing \`print(Hello)\` asks Python to look up a [[variable]] named \`Hello\`; writing \`print("Hello")\` prints a [[string]].

**TypeError** means two [[values|value]] do not fit together. \`"10" + 5\` fails because text and an [[integer]] cannot be added. The fix is a [[type conversion]], such as \`int("10") + 5\`.

**ValueError** means the type was accepted but the value was not. \`int("12")\` works, while \`int("twelve")\` raises a ValueError. Reading [[input]] from a user is the most common place to meet it, because input always arrives as text.

**ZeroDivisionError** appears when the bottom of a division is zero. **IndexError** means you reached past the end of a list. **KeyError** means the key you looked up is missing from a dictionary.`
    },
    {
      h: 'try, except, else, finally',
      md: `An uncaught exception stops your program. Often that is fine while you are learning, because the traceback points at your bug. But a program people actually use should not crash when someone types a word instead of a number. Python lets you watch for trouble with the \`try\` statement:

\`\`\`python
try:
    number = int("42")
except ValueError as err:
    print("That was not a whole number:", err)
else:
    print("The number is", number)
finally:
    print("This always runs.")
\`\`\`

The four parts have four different jobs:

- **\`try\`** holds the code you want to watch. Python runs it normally. If no exception happens, Python skips every \`except\` block.
- **\`except\`** runs only if the matching exception happened inside the \`try\` [[block]]. The part after \`as\` gives you the error object, so \`err\` holds the message. You can print it, log it, or ignore it.
- **\`else\`** runs only when the \`try\` block finished with no exception at all. It is the "all clear" branch.
- **\`finally\`** always runs, whether an exception happened or not. Use it for cleanup or for a goodbye message that must appear no matter what.

:::why Why put risky code inside try instead of checking first?
You could check \`if text.isdigit():\` before calling \`int(text)\`, and sometimes that is wise. But many failures cannot be predicted ahead of time: a file might be missing, a network connection might drop, or your own function might raise an exception on purpose. The \`try\` statement catches what actually happened instead of guessing.
:::

You can attach more than one \`except\` block to the same \`try\`, and Python checks them from top to bottom:

\`\`\`python
try:
    result = 10 / 0
except ZeroDivisionError as err:
    print("Cannot divide:", err)
except ValueError as err:
    print("Bad value:", err)
\`\`\``
    },
    {
      h: 'Catch the specific problem',
      md: `You may see people write a bare \`except:\` with no exception name. Avoid that habit. A bare \`except\` catches **every** exception, including ones you never expected, such as a typo inside your own code. When that happens, the real problem is hidden and the program limps along with the wrong behavior.

Name the exception you expect: \`except ValueError:\` or \`except (ValueError, ZeroDivisionError):\`. If a different exception happens, the program stops and shows you the full traceback, which is exactly what you want for an unexpected bug.

:::warn Do not hide every error
\`except Exception:\` and bare \`except:\` are like putting tape over the smoke alarm. Name the specific exception you know how to handle, and let the unexpected ones tell you their story.
:::`
    },
    {
      h: 'raise: setting off your own alarm',
      md: `Sometimes your code spots a problem that Python itself cannot know about, such as a bill with zero people to split it among. You can trigger an exception on purpose with \`raise\` (the verb is **raise**):

\`\`\`python
def set_age(age):
    if age < 0:
        raise ValueError("Age cannot be negative")
    return age

print(set_age(30))
\`\`\`

\`raise ValueError("Age cannot be negative")\` creates a \`ValueError\` with your message and sets off the alarm right there. If nothing catches it, the program stops and your message appears as the last line of the traceback. If it is inside a [[try/except|try/except]] block, the matching \`except\` block can catch it and show the message politely.

Raising your own exception is how a function says, "I cannot do this job with these inputs, and here is why." That turns an impossible situation into a clear clue.`
    }
  ],
  code: {
    lang: 'python',
    file: 'split_bill.py',
    src: `def share_bill(total, people):
    if people < 1:
        raise ValueError("There must be at least one person")
    return total / people

try:
    total = float(input("Bill total: "))
    people = int(input("How many people? "))
    each = share_bill(total, people)
except ValueError as err:
    print(f"Please check your numbers: {err}")
else:
    print(f"Each person pays {each:.2f} dollars")
finally:
    print("Done splitting the bill.")`,
    notes: {
      1: ['Defines a function named share_bill that takes the bill total and the number of people.', 'Packing the tricky math into a function lets us use raise and return a clear result.'],
      2: ['Checks whether the number of people is less than 1.', 'Splitting a bill among zero or negative people is impossible, and Python cannot guess what we want.'],
      3: ['Raises a ValueError with a friendly message on purpose.', 'This sets off our own alarm so the try block can catch it and explain the problem.'],
      4: ['Divides the total by the number of people and returns the result.', 'When the inputs are sensible, the function hands back the amount each person pays.'],
      6: ['Starts the protected block where an exception might happen.', 'Anything that goes wrong inside try can be caught instead of crashing the program.'],
      7: ['Asks for the bill total, reads it as text, and converts it to a decimal number with float().', 'input() always returns text, so conversion is needed before any math.'],
      8: ['Asks for the number of people and converts the text to a whole number with int().', 'A count of people must be an integer, and bad answers like "abc" raise a ValueError here.'],
      9: ['Calls share_bill() with the values and stores the result in each.', 'If the call raises ValueError, Python jumps straight to the matching except line.'],
      10: ['Catches a ValueError and names the error object err.', 'Catching this specific exception lets us deal with bad input while other bugs stay visible.'],
      11: ['Prints a calm message that includes the error text in err.', 'The message tells the user what to fix without showing a long traceback.'],
      12: ['Starts the else block, which runs only when no exception happened.', 'Here an answer exists only if the try block succeeded, so the success message lives here.'],
      13: ['Prints the result with two decimal places using an f-string.', 'The format specifier .2f shows money neatly, such as 20.00.'],
      14: ['Starts the finally block, which always runs.', 'A closing message should appear whether the calculation worked or not.'],
      15: ['Prints a farewell line.', 'This proves that finally runs after an error, after a success, and even after a return.']
    },
    stdin: ['60', '3'],
    run: true,
    trace: true
  },
  walkthrough: `Watch what happens when the program runs with the inputs **60** and **3**. Python enters the \`try\` block, calls \`share_bill()\`, and when nothing goes wrong it skips \`except\`, runs \`else\`, and finishes with \`finally\`. Change the second input to \`0\` or \`abc\` and watch the error take a different path: \`except\` runs, \`else\` is skipped, and \`finally\` still runs.`,
  output: `Bill total: 60
How many people? 3
Each person pays 20.00 dollars
Done splitting the bill.`,
  mistakes: [
    {
      title: 'Forgetting the quotes around text',
      md: 'You want to print the word Hello, but you write it as a name instead of text. Python looks for a variable called `Hello` and cannot find one.',
      code: { lang: 'python', src: `print(Hello)` },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(Hello)
          ^^^^^
NameError: name 'Hello' is not defined`,
      fix: `Put quotation marks around text so Python treats it as a [[string]] rather than a [[variable]] name.`,
      fixed: { lang: 'python', src: `print("Hello")` }
    },
    {
      title: 'Adding text to a number',
      md: 'Values that arrived from `input()` are text, even when they look like numbers. Adding a number to text raises a TypeError.',
      code: { lang: 'python', src: `age = "10"
print(age + 5)` },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(age + 5)
          ~~~~^~~
TypeError: can only concatenate str (not "int") to str`,
      fix: `Convert the text to a number first with \`int()\` or \`float()\`. After the conversion, \`+\` adds numbers instead of gluing text together.`,
      fixed: { lang: 'python', src: `age = "10"
print(int(age) + 5)` }
    },
    {
      title: 'Catching the wrong exception',
      md: 'You wrapped risky code in `try`, but the `except` line names a different exception from the one Python actually raised. Python only catches an exact match, so the error escapes.',
      code: { lang: 'python', src: `try:
    age = int("twelve")
except TypeError as err:
    print("Bad age:", err)` },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    age = int("twelve")
ValueError: invalid literal for int() with base 10: 'twelve'`,
      fix: `Read the last line of the traceback: it says **ValueError**. Name that exception in the \`except\` line so the block runs.`,
      fixed: { lang: 'python', src: `try:
    age = int("twelve")
except ValueError as err:
    print("Bad age:", err)` }
    },
    {
      title: 'A missing closing parenthesis',
      md: 'A syntax error is caught before the program starts. Python shows the line and points near the open bracket that was never closed.',
      code: { lang: 'python', src: `print("Hello"` },
      error: `  File "main.py", line 1
    print("Hello"
         ^
SyntaxError: '(' was never closed`,
      fix: `Every opening bracket needs a matching closing bracket. Add the missing \`)\` at the end of the line.`,
      fixed: { lang: 'python', src: `print("Hello")` }
    }
  ],
  project: {
    title: 'Safe calculator',
    md: `### What it will do

- Ask for two numbers and one operator: \`+\`, \`-\`, \`*\`, or \`/\`.
- Print the answer neatly when everything is valid.
- Never crash on bad input: words where numbers belong, an unknown operator, or division by zero.
- Always print a closing message, even after a problem.

### How it works

1. The function \`calculate(first, operator, second)\` checks the operator one possibility at a time. Each branch returns the answer as soon as it can.
2. For division, the function checks whether the second number is zero. If it is, the function uses \`raise\` to trigger a \`ZeroDivisionError\` with a clear message.
3. If the operator matches nothing, the function raises a \`ValueError\`, because the symbol is not one we support.
4. The main program reads both numbers inside a \`try\` block. \`float(input(...))\` converts the text to a number, and a word like \`abc\` raises a \`ValueError\` that we catch.
5. A second \`except\` block catches \`ZeroDivisionError\` from our own \`raise\`.
6. The \`else\` block prints the math only when no error happened, and \`finally\` prints the farewell.

:::tip Try it with different inputs
Run it once with \`10\`, \`/\`, \`0\` as shown. Then try \`abc\`, \`+\`, \`1\` and \`6\`, \`x\`, \`2\`. Each time the calculator explains the problem and closes politely instead of crashing.
:::`,
    code: {
      lang: 'python',
      file: 'calculator.py',
      src: `def calculate(first, operator, second):
    if operator == "+":
        return first + second
    if operator == "-":
        return first - second
    if operator == "*":
        return first * second
    if operator == "/":
        if second == 0:
            raise ZeroDivisionError("You cannot divide by zero")
        return first / second
    raise ValueError(f"Unknown operator: {operator}")

print("Safe calculator")
try:
    first = float(input("First number: "))
    operator = input("Operator (+, -, *, /): ")
    second = float(input("Second number: "))
    answer = calculate(first, operator, second)
except ValueError as err:
    print(f"Input error: {err}")
except ZeroDivisionError as err:
    print(f"Math error: {err}")
else:
    print(f"{first} {operator} {second} = {answer}")
finally:
    print("Calculator closed.")`,
      notes: {
        1: ['Defines calculate(), which takes two numbers and one operator symbol.', 'Keeping the math in one function makes it easy to call inside a try block.'],
        2: ['Checks whether the operator is a plus sign.', 'Each operator needs its own rule, and plus is the first one we check.'],
        3: ['Returns the sum of the two numbers.', 'return hands the answer back and leaves the function immediately.'],
        4: ['Checks whether the operator is a minus sign.', 'If the operator was not plus, it might be minus.'],
        5: ['Returns the first number minus the second.', 'Gives the correct answer for subtraction.'],
        6: ['Checks whether the operator is an asterisk.', 'The asterisk is Python\'s symbol for multiplication.'],
        7: ['Returns the two numbers multiplied together.', 'Gives the correct answer for multiplication.'],
        8: ['Checks whether the operator is a slash.', 'Division needs a special safety check before we compute it.'],
        9: ['Checks whether the number we would divide by is zero.', 'Division by zero is impossible, so we must stop before trying it.'],
        10: ['Raises a ZeroDivisionError with a friendly message.', 'Raising our own exception lets the main program catch it and explain the problem.'],
        11: ['Returns the quotient of the two numbers.', 'Only reached when the second number is not zero.'],
        12: ['Raises a ValueError because the operator matched none of the four symbols.', 'A clear error is better than silently returning the wrong answer.'],
        14: ['Prints a title so the user knows the program started.', 'A friendly heading makes the output easy to read.'],
        15: ['Starts the protected try block.', 'All input and calculation that might fail goes inside this block.'],
        16: ['Asks for the first number, reads it as text, and converts it with float().', 'A word like "abc" cannot become a number, so Python raises ValueError here.'],
        17: ['Asks for the operator symbol as text.', 'The operator is not converted because it is meant to stay text.'],
        18: ['Asks for the second number and converts it with float().', 'Another place where bad text raises ValueError.'],
        19: ['Calls calculate() and stores the returned answer.', 'This line may also raise ValueError or ZeroDivisionError from inside the function.'],
        20: ['Catches a ValueError from input conversion or from an unknown operator.', 'Catching the specific exception lets us print a helpful input message.'],
        21: ['Prints the input error message.', 'The user learns what to fix and the program does not crash.'],
        22: ['Catches a ZeroDivisionError raised inside calculate().', 'Division by zero deserves its own message so the explanation fits the problem.'],
        23: ['Prints the math error message.', 'Tells the user the calculation itself was the issue.'],
        24: ['Starts the else block, which runs only when no exception happened.', 'The answer is only available when the try block succeeded.'],
        25: ['Prints the complete equation with the answer.', 'Shows the user the two numbers, the operator, and the result in one line.'],
        26: ['Starts the finally block, which always runs.', 'Even when the input was bad, the user should get a clean ending.'],
        27: ['Prints the closing message.', 'This confirms the calculator finished on every possible path.']
      },
      stdin: ['10', '/', '0'],
      run: true
    },
    output: `Safe calculator
First number: 10
Operator (+, -, *, /): /
Second number: 0
Math error: You cannot divide by zero
Calculator closed.`
  },
  exercise: {
    md: `Write a program that asks for a number and prints its square root.

1. Ask the user for a number inside a \`try\` block and convert the answer with \`float()\`.
2. If the number is negative, use \`raise\` to create a \`ValueError\` with the message \`Cannot take the square root of a negative number.\`
3. Otherwise calculate the square root with \`number ** 0.5\`.
4. Catch \`ValueError as err\` and print the error message with \`print(err)\`.
5. Use an \`else\` block to print \`The square root is ...\`, and a \`finally\` block to print \`Goodbye\`.

Test your program with \`-9\`. Then try a positive number such as \`16\`.`,
    starter: {
      lang: 'python',
      src: `# Ask for a number with input() and convert it with float().
# Raise a ValueError if the number is negative.
# Catch ValueError, show the message, and always print "Goodbye".
`,
      stdin: ['-9']
    },
    hints: [
      'Put the input, the negative check, and the square root calculation inside the same `try:` block.',
      'A number raised to the power 0.5 is its square root: `number ** 0.5`.',
      'The `else:` block runs only when no error happened, so print the answer there. Put `print("Goodbye")` under `finally:`.'
    ],
    solution: {
      lang: 'python',
      src: `try:
    number = float(input("Enter a number: "))
    if number < 0:
        raise ValueError("Cannot take the square root of a negative number.")
    answer = number ** 0.5
except ValueError as err:
    print(err)
else:
    print(f"The square root is {answer}")
finally:
    print("Goodbye")`,
      stdin: ['-9']
    },
    solutionMd: `With the input \`-9\`, \`float("-9")\` succeeds, then our check raises a \`ValueError\`. Python jumps to the \`except\` block, prints our message, skips \`else\`, and still runs \`finally\`.

If you type a word like \`abc\`, \`float()\` raises its own \`ValueError\` before our check even runs. The same \`except\` block catches it and prints Python's message about converting the text. Both kinds of bad input are handled by one specific \`except ValueError\`.

With \`16\`, no exception happens: the answer \`4.0\` is printed in the \`else\` block, and \`Goodbye\` still appears from \`finally\`.`,
    output: `Enter a number: -9
Cannot take the square root of a negative number.
Goodbye`
  },
  quiz: [
    {
      q: 'When you see a traceback, which line should you read first?',
      answer: 2,
      options: [
        ['The first line, "Traceback (most recent call last):"', 'No. That line only announces that a report follows.'],
        ['The middle line with the arrow symbols', 'No. The carets show the failing piece of code, but they are not the headline.'],
        ['The last line, which names the exception and gives its message', 'Yes! The bottom line says what went wrong. Then read upward to find where.']
      ]
    },
    {
      q: 'What does `print(Hello)` raise, and why?',
      answer: 1,
      options: [
        ['A ValueError, because Hello is not a valid value', 'No. A ValueError is about a value with the right type but the wrong content.'],
        ['A NameError, because Python looks for a variable named Hello and finds none', 'Yes! Without quotes, Hello is a name, not text. Quoting it as "Hello" fixes the problem.'],
        ['A SyntaxError, because print() needs quotes', 'No. print(Hello) is valid syntax; it fails while running as a NameError.']
      ]
    },
    {
      q: 'Which exception does `scores = {"Ana": 10}` followed by `print(scores["Bo"])` raise?',
      answer: 0,
      options: [
        ['KeyError', 'Yes! "Bo" is not a key in the dictionary, so Python raises a KeyError.'],
        ['IndexError', 'No. IndexError is for positions in a list or string, not keys in a dictionary.'],
        ['TypeError', 'No. Both the dictionary and the string key are the right types; the key is missing.']
      ]
    },
    {
      q: 'When does the `finally` block run?',
      answer: 1,
      options: [
        ['Only when an exception happened', 'No. The except block handles exceptions; finally has a different job.'],
        ['Always, whether an exception happened or not', 'Yes! finally runs on every path through the try statement, which makes it perfect for cleanup or farewell messages.'],
        ['Only when no exception happened', 'No. That describes the else block.']
      ]
    },
    {
      q: 'Why is `except ValueError:` usually better than a bare `except:`?',
      answer: 2,
      options: [
        ['Because a bare except is a syntax error', 'No. A bare except is valid Python, but it catches too much.'],
        ['Because naming an exception makes the program run faster', 'No. Speed is not the issue here.'],
        ['Because it catches only the problem you expected, so unexpected bugs still show their traceback', 'Yes! Catching exactly what you can handle keeps real bugs visible.']
      ]
    }
  ],
  recap: [
    'Errors are clues, not failures: a syntax error stops the program before it starts, while an exception happens while it runs.',
    'Read a traceback from the bottom up: the last line names the exception and message, the lines above show the file and line number.',
    'Common exceptions include NameError, TypeError, ValueError, ZeroDivisionError, IndexError, and KeyError.',
    'Use try, except, else, and finally to catch specific exceptions and keep your program helpful; catch only the exceptions you expect.',
    'Use raise to trigger an exception on purpose when your code detects a problem.'
  ]
};
