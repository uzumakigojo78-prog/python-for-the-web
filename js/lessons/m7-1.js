/* Module 7, lesson 1: Debugging: print, the Flask debugger, reading errors. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m7-1'] = {
  id: 'm7-1',
  minutes: 95,
  goal: [
    'follow a debugging method you can repeat every time: [[reproduce]], read, locate, guess, test, change one thing, confirm',
    'tell a crash (an [[exception]] and a [[traceback]]) from a [[logic bug]] (a wrong answer with no error at all)',
    'read a long Flask traceback: find the lines that belong to **your** `app.py` among the lines from Flask, Werkzeug and Jinja',
    'use [[print debugging]] well in Flask (`print(f"{name=}")`, `type()`, `request.form`), know where the output appears, and move on to `app.logger` with [[log levels|log level]]',
    'use the [[debugger]] page in your browser (the console icon and the [[PIN|debugger pin]]), and explain why it must never run on a public site',
    'pause a request with `breakpoint()` and the [[pdb]] commands `n`, `p`, `c` and `q`, and pick the right tool for a 404, 405, 400, 500, `TemplateNotFound`, an old-looking page, or a click that does nothing'
  ],
  analogy: {
    icon: '🔧',
    md: `Picture a good car mechanic.

- First they **make the noise happen again**: "Does it squeak when you brake, or when you turn?" They drive the car until they hear it themselves. A noise you cannot hear again is a noise you cannot fix.
- They **read the warning light** on the dashboard. It does not say *how* to fix the problem, but it says *where* to look.
- They look **in the right place**. The light says "brakes", so they check the brakes, not the radio.
- They make **one guess** ("the left brake pad is worn"), and they **check it** before buying parts.
- They **change one part at a time**. If they changed the pads, the tyres and the oil all at once, they would never know which change helped.
- Then comes a **test drive**: the same road, the same braking, and no squeak.

Some faults never light a warning lamp. The car drives fine, but the speedometer says 50 when you are doing 80. That is the hardest kind: nothing complains, and only a careful comparison ("my phone's GPS says 80") shows that something is wrong. In programming that is a **logic bug**.

Today you learn to work like this mechanic, with the tools of a Flask developer.`
  },
  explain: `Every programmer spends a large part of each day **[[debugging]]**: finding out why a program does something it should not, and fixing it. You have already met the pieces. In lesson [2.10](#/lesson/m2-10) you read tracebacks from the bottom up. In lesson [4.2](#/lesson/m4-2) you switched on [[debug mode|debug mode]]. In lessons [4.6](#/lesson/m4-6) and [4.7](#/lesson/m4-7) you met \`400\`, \`405\` and \`404\`. This lesson joins those pieces into one **method** and a **toolbox**, so that a bug stops being a surprise and becomes a puzzle with steps.

Errors are clues, not failures. A program that crashes with a clear message is **telling you** where to look.

### Two kinds of bug

| | A crash | A logic bug |
|---|---|---|
| What you see | An error page (\`500 Internal Server Error\`, \`400\`, \`405\`...) | A normal page with a **wrong** answer |
| What Python says | An [[exception]] and a [[traceback]] | Nothing at all |
| Where the clue is | The last line of the traceback names the problem | Only in **your head**: what did you expect, and what did you get? |
| Example | \`TypeError: can't multiply sequence by non-int of type 'float'\` | 6 coffees at 3.50 cost 2.10 |

A crash is noisy but kind: it points at a line. A [[logic bug]] is quiet. To find one, you compare what you **expected** with what really **happened**, one step at a time, until you find the first step where they differ.

### A method you can repeat every time

When something goes wrong, it is tempting to change random things and hope. That wastes hours. Use these seven steps instead. They work for a crash, for a logic bug, and for bugs you have never seen before.

1. **Reproduce it.** Make the bug happen again on purpose, and write down the exact steps: which page, which values you typed, which button you pressed. (This is called being able to [[reproduce]] the bug.) A bug you cannot repeat is a bug you cannot check.
2. **Read the error from the bottom up.** The last line names the kind of problem and gives a message. For a logic bug there is no error: write down instead what you expected and what you got ("expected 18.90, got 2.10").
3. **Find the last line in YOUR code.** A Flask traceback is long, and most of it is Flask's own code. Look for the lowest line that comes from **your** file, such as \`app.py\`. That is where to start.
4. **Form one guess.** Say it as a sentence: *"I think \`quantity\` is text, not a number."* One guess at a time.
5. **Test the guess** without changing the program's behaviour: print the value, log it, or look at it in a debugger. Now you **know** instead of guessing.
6. **Change one thing at a time.** Make one change, then repeat the steps from step 1. If you change three things at once and the bug disappears, you do not know which change fixed it, or whether one of them broke something else.
7. **Confirm the fix.** Repeat your exact steps from step 1: the bug is gone. Then try the cases **around** it (a smaller number, a bigger one, an empty box), and remove the temporary prints you added.

:::tip Write it down
Keep a small note while you debug: the steps to reproduce, the error's last line, your guess, and what you saw when you tested it. When you are stuck, this note is also exactly what someone else needs to help you.
:::

:::why Why one guess at a time?
A guess is a small experiment. If it turns out wrong, you have still learned something: that place is fine, so the bug is elsewhere. Several guesses at once give a result you cannot read.
:::

The rest of the lesson gives you the tools for steps 2 to 5: reading a long Flask traceback, printing and logging, the debugger in your browser, pausing your code with \`breakpoint()\`, and your browser's developer tools. At the end, in the mini-project, you hunt five real bugs in a small café app.`,
  sections: [
    {
      h: 'Reading a long Flask traceback',
      md: `Here is a real traceback. A café app crashed when someone opened the home page. This is what the terminal that runs \`flask --app app run --debug\` showed. (The folder names at the start of each path will be different on your computer.)

\`\`\`text
127.0.0.1 - - [21/Dec/2026 17:42:56] "GET / HTTP/1.1" 500 -
Traceback (most recent call last):
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 1536, in __call__
    return self.wsgi_app(environ, start_response)
           ~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 1514, in wsgi_app
    response = self.handle_exception(e)
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 1511, in wsgi_app
    response = self.full_dispatch_request()
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 919, in full_dispatch_request
    rv = self.handle_user_exception(e)
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 917, in full_dispatch_request
    rv = self.dispatch_request()
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 902, in dispatch_request
    return self.ensure_sync(self.view_functions[rule.endpoint])(**view_args)  # type: ignore[no-any-return]
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\app.py", line 10, in home
    return render_template("menu.htm", menu=MENU)
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\templating.py", line 150, in render_template
    template = app.jinja_env.get_or_select_template(template_name_or_list)
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\jinja2\\environment.py", line 1087, in get_or_select_template
    return self.get_template(template_name_or_list, parent, globals)
           ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\jinja2\\environment.py", line 1016, in get_template
    return self._load_template(name, globals)
           ~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\jinja2\\environment.py", line 975, in _load_template
    template = self.loader.load(self, name, self.make_globals(globals))
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\jinja2\\loaders.py", line 126, in load
    source, filename, uptodate = self.get_source(environment, name)
                                 ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\templating.py", line 66, in get_source
    return self._get_source_fast(environment, template)
           ~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\templating.py", line 100, in _get_source_fast
    raise TemplateNotFound(template)
jinja2.exceptions.TemplateNotFound: menu.htm
\`\`\`

Thirty lines of text, and only **one** of them is a line you wrote. Here is how to find it in seconds.

**Step 1: the last line.** \`jinja2.exceptions.TemplateNotFound: menu.htm\` has two parts, split by the colon:

- Before the colon is the **exception type** with its full "address": the class \`TemplateNotFound\`, which lives in the module \`exceptions\` of the package \`jinja2\`. The short name is what matters: *a template was not found*.
- After the colon is the **message**: \`menu.htm\`, the name of the template it looked for.

**Step 2: sort the frames.** Each pair of lines that starts with \`File "..."\` (plus the code under it) is one **[[stack frame]]**: one function on the way to the error. The oldest call is at the top, the newest at the bottom. Look at the **path** of each frame:

| The path contains | Whose code is it? | Should you change it? |
|---|---|---|
| \`.venv\\Lib\\site-packages\\flask\` | Flask, which you installed | No |
| \`.venv\\Lib\\site-packages\\werkzeug\` | Werkzeug, the toolkit under Flask | No |
| \`.venv\\Lib\\site-packages\\jinja2\` | Jinja, the template engine | No |
| \`cafe\\app.py\` (your project folder, outside \`.venv\`) | **You** | Yes: start here |

(On macOS and Linux the paths use \`/\` and look like \`.venv/lib/python3.12/site-packages/flask/app.py\`. The idea is the same: anything inside \`site-packages\` is installed code.)

**Step 3: the lowest frame in your own file.** Read upward from the bottom and stop at the first frame from your project: \`File "C:\\Users\\you\\cafe\\app.py", line 10, in home\`, with the code \`return render_template("menu.htm", menu=MENU)\`. That is line 10 of \`app.py\`, inside the function \`home\`. Together with the message, the bug is plain: the file is called \`menu.html\`, and the code asks for \`menu.htm\`.

The frames **above** yours show how Flask received the request and called your view function. The frames **below** yours show what Flask and Jinja did with what you gave them. Installed packages like Flask are tested by thousands of people every day. When their frames appear, they are almost always **reacting** to something your line gave them.

:::tip The squiggles
Lines like \`~~~~~~^^^^^^\` under a line of code point at the exact part that was running. The \`^\` marks are the piece that failed; the \`~\` marks are the rest of that expression. Python 3.11 added them; older versions do not show them.
:::

### Where you can read a traceback

- **The terminal** that runs your app: always the full traceback, as above.
- **The browser**, when debug mode is on: the same frames on an interactive page (below, in "The debugger in your browser").
- **The practice lab** on this site: its server log shows only the frames from your own files, to keep it short. On your own computer you will see them all.

Some problems have **no** traceback, because your Python code never ran. A \`405\` is an example: Flask refused the request before calling your view function. Then the only clue in the terminal is the request line:

\`\`\`text
127.0.0.1 - - [21/Dec/2026 17:43:20] "POST /order HTTP/1.1" 405 -
\`\`\`

Read it as: the visitor's address, the time, then **method, path and status code**. Here: a \`POST\` to \`/order\` got a \`405\`.`
    },
    {
      h: 'print debugging, done well',
      md: `The simplest way to test a guess is to **look at the value**. You add a \`print()\` line, run the program, and read what it shows. This is called [[print debugging]], and professionals use it every day. A few habits make it much more useful.

### Where does the output go?

In a Flask app, \`print()\` writes to the **terminal that runs the server**, not to the web page. The browser never sees it. (In the practice lab, it appears in the **server log** under the practice browser.) If you print and "nothing happens", look in the terminal.

### Print the name too: \`f"{name=}"\`

An [[f-string|f-string]] with an \`=\` after the name prints the name **and** the value: \`print(f"{quantity=}")\` shows \`quantity='2'\`. You no longer wonder which line printed what. Even better, it shows the value the way a programmer needs to see it. Run this:`,
      code: {
        lang: 'python',
        file: 'look.py',
        src: `quantity = "2"
count = 2
print(quantity, count)
print(f"{quantity=}, {count=}")
print(type(quantity), type(count))
print(repr(quantity), repr(count))
name = "Ada "
print(f"{name=}")`,
        notes: {
          1: ['Stores the text "2" (with quotes, so it is a string).', 'Values from a form or an address are always text, like this one.'],
          2: ['Stores the whole number 2.', 'We compare it with the text version.'],
          3: ['Prints both values the ordinary way.', 'Both appear as 2: print() hides the difference between text and number.'],
          4: ['Prints each name with = and its value.', 'The {x=} form shows quantity with quotes, so you see at once that it is text.'],
          5: ['Prints the type of each value.', "type() answers the question \"what kind of value is this?\" directly: str or int."],
          6: ['Prints the repr() of each value.', "repr() is the programmer's view of a value: text keeps its quotes. The {x=} form uses it."],
          7: ['Stores a name with a space at the end.', 'A stray space is invisible in normal output, and a classic cause of "these two names should be equal, but they are not".'],
          8: ['Prints the name with its quotes.', 'The quotes show where the text really ends, so the hidden space becomes visible.']
        },
        run: true,
        output: `2 2
quantity='2', count=2
<class 'str'> <class 'int'>
'2' 2
name='Ada '`
      }
    },
    {
      h: 'Reading what print() shows',
      md: `Look at the output of \`look.py\` (press **Run** above if you have not):

\`\`\`text
2 2
quantity='2', count=2
<class 'str'> <class 'int'>
'2' 2
name='Ada '
\`\`\`

The first line is the trap: \`print()\` shows text and numbers the same way. The other lines tell the truth. The function [[repr]] gives the "developer view" of a value, with quotes around text, and \`f"{x=}"\` uses that view for you. Two of the most common Flask bugs (text where a number was expected, and a stray space) are visible at a glance this way.

### Print what the browser sent

When a form or a link behaves strangely, print what really arrived, before your code touches it:

\`\`\`python
print(request.form)    # fields sent by a POST form
print(request.args)    # values from the address, after the ?
\`\`\`

A real run of \`print(f"{request.args=}")\` for the address \`/tip?bill=40&percent=15\` shows:

\`\`\`text
request.args=ImmutableMultiDict([('bill', '40'), ('percent', '15')])
\`\`\`

\`ImmutableMultiDict\` is Werkzeug's version of a [[dictionary]]: "immutable" means you cannot change it, and "multi" means one key may have several values (a form can have several checkboxes with the same name). Read it as a list of pairs: the key \`bill\` with the **text** \`'40'\`, the key \`percent\` with the text \`'15'\`. This line answers two questions at once: *which keys did the browser send?* and *are the values text?*

### Three more habits

- **Print before and after a suspicious line.** \`print(f"before: {total=}")\` and \`print(f"after: {total=}")\` around a calculation show whether *that* line changed the value the wrong way.
- **Cut the search in half.** If a value is right at the start of a function and wrong at the end, print it in the middle. Now you know which half to look at. Repeat.
- **Clean up afterwards.** When the bug is fixed, remove the prints. Search your project for \`print(\` with your editor's search (\`Ctrl+F\` in one file, or \`Ctrl+Shift+F\` in all files in VS Code; on a Mac \`Cmd+F\` and \`Cmd+Shift+F\`). Forgotten prints fill the terminal with noise, and a print of \`request.form\` can write **passwords** that people typed into a log file. Never leave that in an app.`
    },
    {
      h: 'app.logger: the grown-up version of print',
      md: `Every Flask app comes with a **[[logger]]**, \`app.logger\`. A logger is like \`print()\` with two extra pieces of information on every line: **when** it happened, and **how important** it is. The importance is called the [[log level|log level]]. There are five, from least to most serious:

| Call | Level | Use it for |
|---|---|---|
| \`app.logger.debug("...")\` | DEBUG | details only you need while you debug: values, steps |
| \`app.logger.info("...")\` | INFO | normal events worth noting: "an order was placed" |
| \`app.logger.warning("...")\` | WARNING | something odd that is not an error yet: "a very large tip" |
| \`app.logger.error("...")\` | ERROR | something failed |
| \`app.logger.critical("...")\` | CRITICAL | the app cannot go on |

A logger shows the messages **at or above** its level and hides the rest. That is its big advantage over \`print()\`: you can **leave** useful log lines in your code, and choose how much you see by choosing a level, instead of deleting lines and adding them back.

### What you see, with and without debug mode

The app in **The code** part below has three prints and three log lines. Here are two real runs on a computer, with the same two visits (\`/tip?bill=40&percent=15\` and \`/tip?bill=1000&percent=20\`).

With \`flask --app app run --debug\`, Flask sets its logger to DEBUG, so **every** level appears:

\`\`\`text
request.args=ImmutableMultiDict([('bill', '40'), ('percent', '15')])
bill='40', percent='15'
<class 'str'>
[2026-12-21 17:44:32,794] DEBUG in app: Worked out amount=6.0
[2026-12-21 17:44:32,794] INFO in app: A tip was calculated
127.0.0.1 - - [21/Dec/2026 17:44:32] "GET /tip?bill=40&percent=15 HTTP/1.1" 200 -
request.args=ImmutableMultiDict([('bill', '1000'), ('percent', '20')])
bill='1000', percent='20'
<class 'str'>
[2026-12-21 17:44:32,832] DEBUG in app: Worked out amount=200.0
[2026-12-21 17:44:32,834] INFO in app: A tip was calculated
[2026-12-21 17:44:32,834] WARNING in app: Very large tip: 200.0
127.0.0.1 - - [21/Dec/2026 17:44:32] "GET /tip?bill=1000&percent=20 HTTP/1.1" 200 -
\`\`\`

With \`flask --app app run\` (no \`--debug\`), only WARNING and above appear. The prints still appear, because \`print()\` has no level:

\`\`\`text
request.args=ImmutableMultiDict([('bill', '40'), ('percent', '15')])
bill='40', percent='15'
<class 'str'>
127.0.0.1 - - [21/Dec/2026 17:44:39] "GET /tip?bill=40&percent=15 HTTP/1.1" 200 -
request.args=ImmutableMultiDict([('bill', '1000'), ('percent', '20')])
bill='1000', percent='20'
<class 'str'>
[2026-12-21 17:44:39,176] WARNING in app: Very large tip: 200.0
127.0.0.1 - - [21/Dec/2026 17:44:39] "GET /tip?bill=1000&percent=20 HTTP/1.1" 200 -
\`\`\`

Each log line reads: \`[date and time] LEVEL in module: message\`. "in app" means the message came from the file \`app.py\`.

Without debug mode, Flask also uses this same logger to report crashes: an unhandled exception appears as \`ERROR in app: Exception on /order [POST]\` followed by the traceback. On a real host (lesson [7.5](#/lesson/m7-5)) these log lines are what you read when a visitor says "it broke".

The practice lab runs your app **without** debug mode, like a real site. So in the lab you see the prints and the WARNING line, but not the DEBUG and INFO lines. If you want to see every level without debug mode, add this line after \`app = Flask(__name__)\`:

\`\`\`python
app.logger.setLevel("DEBUG")
\`\`\`

### Which lines stay?

- **Remove** the prints and DEBUG lines you added to chase one bug, once it is fixed.
- **Keep** a few INFO and WARNING lines that will help you later, such as "an order was placed" or "a very large tip". They cost nothing when nobody reads them.
- **Never log secrets**: no passwords, no secret keys, no full \`request.form\` of a login form. Log files are read by people and tools that should not see them.`
    },
    {
      h: 'The debugger in your browser',
      md: `When debug mode is on and your code raises an exception, the browser does not show a plain "Internal Server Error". It shows the **Werkzeug [[debugger]]** page instead. (Werkzeug is the toolkit under Flask, lesson [4.1](#/lesson/m4-1).) In Flask 3.1 with Werkzeug 3.1 it has these parts, from top to bottom:

1. A **heading** with the exception type, such as \`jinja2.exceptions.TemplateNotFound\`, and under it the **message**.
2. **Traceback (most recent call last)**: the same frames as in the terminal, oldest first. Frames from installed packages are shown in grey; frames from your own files stand out. **Click a frame** to see a few lines of code before and after it.
3. A **plain-text** version: click the word **Traceback** to switch to it, which is handy for copying the whole traceback into a note or a search.
4. A friendly footer: *"Brought to you by DON'T PANIC, your friendly Werkzeug powered traceback interpreter."* Good advice.

### The console icon: Python inside the crash

Move the mouse over a line of code in a frame. A small **terminal icon** appears on the right of that line. Click it, and a Python prompt \`>>>\` opens **inside that frame**: you can type any Python and it runs with that function's variables, at the moment of the crash.

The first time, a box called **Console Locked** asks for a **PIN**. The [[PIN|debugger pin]] is printed in the terminal when the server starts:

\`\`\`text
 * Debugger is active!
 * Debugger PIN: 500-712-295
\`\`\`

(Yours is different.) Type it in and press **Confirm Pin**. The browser then remembers it for a while. After about ten wrong tries the console stays locked until you restart the server.

Here is what a real console session showed inside the crashed \`order\` function of the café app from the mini-project, where the line \`total = price * quantity\` had failed:

\`\`\`text
>>> quantity
'2'
>>> type(quantity)
<class 'str'>
>>> price
3.5
>>> request.form
werkzeug.datastructures.structures.ImmutableMultiDict({'item': 'coffee', 'quantity': '2'})
>>> int(quantity) * price
7.0
\`\`\`

Useful things to type there:

- a variable name, to see its value (step 5 of the method: test your guess);
- \`type(name)\`, to see whether it is text or a number;
- \`request.form\` or \`request.args\`, to see what the browser sent;
- your **fix idea**, such as \`int(quantity) * price\`, to check it gives the right answer before you change the file;
- \`dump()\`, a helper of the debugger that lists all variables of the frame.

The console does not change your file. When you have found the fix, change \`app.py\`, save, and reproduce the bug again to confirm.

:::warn Never on a public site
The console runs **any** Python you type, with your permissions, on the computer that runs the app. It could read your files, your secret key and your database, or delete them. If debug mode were on in a site that strangers can reach, anyone who caused an error would get that power, guarded only by the PIN. Flask's own documentation says the PIN *"should not be relied on for security."* Werkzeug 3.1 adds more locks (only addresses such as \`localhost\` and \`127.0.0.1\` may use the console, and too many wrong PINs lock it), but these are seat belts, not walls. The rule from lesson 4.2 stands: **debug mode only on your own computer.** Lesson [7.5](#/lesson/m7-5) shows how a real deployment runs with debug mode off. Read more in the [Werkzeug debugger documentation](https://werkzeug.palletsprojects.com/en/stable/debug/).
:::

The practice lab on this site has no debugger page: it runs your app without debug mode, like a real site. It shows a plain error page, and the traceback in the server log.`
    },
    {
      h: 'Pausing your code: breakpoint() and pdb',
      md: `The browser debugger opens **after** a crash. Sometimes you want to stop **before** the problem, while the request is still running, for example to follow a logic bug line by line. For that, Python has a built-in function, \`breakpoint()\`. When Python reaches it, the program **pauses** and the **[[pdb]]** debugger (the Python debugger that comes with Python) waits for your commands in the terminal. That line is called a [[breakpoint]].

This works on your own computer only (the practice lab has no terminal to type into). Save this small app in a new folder, for example \`tips\`:

\`\`\`python
from flask import Flask, request

app = Flask(__name__)


@app.route("/tip")
def tip():
    bill = request.args.get("bill", "0")
    percent = request.args.get("percent", "15")
    breakpoint()
    amount = float(bill) * float(percent) / 100
    return f"Tip: {amount:.2f}"
\`\`\`

Start it with \`flask --app app run --debug\` and open \`http://127.0.0.1:5000/tip?bill=40&percent=15\` in the browser. The browser **keeps loading**: the request is paused. The terminal shows the \`(Pdb)\` prompt. Here is a real session; the words after each \`(Pdb)\` are what was typed:

\`\`\`text
> c:\\users\\you\\tips\\app.py(10)tip()
-> breakpoint()
(Pdb) p bill
'40'
(Pdb) p percent
'15'
(Pdb) n
> c:\\users\\you\\tips\\app.py(11)tip()
-> amount = float(bill) * float(percent) / 100
(Pdb) n
> c:\\users\\you\\tips\\app.py(12)tip()
-> return f"Tip: {amount:.2f}"
(Pdb) p amount
6.0
(Pdb) c
127.0.0.1 - - [21/Dec/2026 17:45:22] "GET /tip?bill=40&percent=15 HTTP/1.1" 200 -
\`\`\`

The line with \`>\` says where you are (file, line number, function). The line with \`->\` is the line that will run **next**. Four commands are enough to start:

| Command | Means | What it does |
|---|---|---|
| \`p name\` | print | shows the value of a variable or expression, like \`p type(bill)\` |
| \`n\` | next | runs the \`->\` line and stops at the next line of this function |
| \`c\` | continue | lets the program run on; the browser gets its answer |
| \`q\` | quit | stops the debugger (see below: this may stop the whole server) |

\`h\` shows the help, and \`h n\` explains one command. If you type \`p amount\` **before** the line that creates \`amount\` has run, pdb answers \`*** NameError: name 'amount' is not defined\`: the arrow line has not run yet. Type \`n\` first.

A few facts to know, all checked with Flask 3.1:

- **It works with \`flask run --debug\`.** The reloader runs your app in a second process that shares your terminal, so the \`(Pdb)\` prompt appears there. Flask's documentation warns that saving a file while you are paused can make the reloader restart the app. If that bothers you, start the server with \`flask --app app run --debug --no-reload\`: the \`--no-reload\` [[flag]] switches the automatic restart off.
- **Python versions differ a little.** Since Python 3.13, pdb stops on the \`breakpoint()\` line itself, as above. Python 3.12 stops on the line after it.
- **Prefer \`c\` to \`q\`.** Since Python 3.14, \`q\` asks *"Quit anyway? [y/n]"*, and \`y\` ends the **whole server process**. In older versions, \`q\` ends only that request, with an error (\`BdbQuit\`). Usually you want \`c\`.
- **Remove \`breakpoint()\` when you are done.** Otherwise every visit to the page will pause and wait for you.

Code editors such as VS Code have their own debuggers with buttons instead of commands. They follow the same idea. The [Flask debugging page](https://flask.palletsprojects.com/en/stable/debugging/) shows the options they need.`
    },
    {
      h: "The browser's developer tools, and which tool for which problem",
      md: `Some problems never reach your Python code: the browser asked for the wrong address, used the wrong method, showed an old copy of a file, or a script on the page failed. The terminal cannot see those. The browser's [[developer tools|devtools]] can. You opened them in lesson [3.3](#/lesson/m3-3): **F12**, or **Ctrl+Shift+I** on Windows and Linux, or **Cmd+Option+I** on a Mac.

### The Network panel

The **Network** tab (the [[network panel]]) lists every request the page makes, one row each. For debugging a Flask app, look at:

- the **Status** column: \`200\`, \`302\`, \`404\`, \`405\`, \`500\`... ([[status codes|status code]], lesson 3.1);
- the **method** and the **address** of each request (click a row, then **Headers**);
- **Payload**: the form fields that were really sent, with their names;
- **Preview** and **Response**: what the server sent back;
- **Preserve log**: tick it, so that the list is not wiped when a form submit or a redirect loads a new page;
- **Disable cache**: tick it, so that the browser fetches fresh files while DevTools is open (lesson [4.5](#/lesson/m4-5)).

### The Console panel

The **Console** tab shows JavaScript errors (lesson [3.4](#/lesson/m3-4)) and files that failed to load. If you click a button and **nothing happens**, the Console is the first place to look: a red message such as \`Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')\` means the script stopped before it could do its job.

These are the names in Chrome and Edge. Firefox has the same tools with a few different words (its "Preserve log" is called **Persist Logs**). Browsers change their menus from time to time; if a name differs, look at [Chrome's Network panel guide](https://developer.chrome.com/docs/devtools/network) or [Firefox's Network Monitor guide](https://source.firefox.dev/docs/devtools-user/network_monitor/).

### Which tool for which problem

| What you see | Where to look first | Usual cause | Fix |
|---|---|---|---|
| **404 Not Found** | Network panel: the address that was requested. The terminal shows the request line with \`404\`. | A typo in a link or a form's \`action\`, or a route that does not exist. | Compare the address with your \`@app.route\`. Build links with \`url_for()\`. |
| **405 Method Not Allowed** | Network panel: the **method** (GET or POST) and the status. | A form with \`method="post"\` sends to a route that allows only GET. | Add \`methods=["GET", "POST"]\` (or \`["POST"]\`) to the route, or fix the form. |
| **400 Bad Request** (a \`BadRequestKeyError\`) | With \`--debug\`, the terminal names the missing key: \`KeyError: 'qty'\`. In the Network panel, **Payload** shows the names really sent. | \`request.form["x"]\` reads a field that the form never sent: the \`name=\` differs or is missing. | Make the input's \`name\` and the key equal. \`print(request.form)\` shows the real names. |
| **500 Internal Server Error** | The terminal traceback, or the debugger page. | An exception in your Python code. | Read it bottom up and find the lowest frame in your own file. |
| **TemplateNotFound** | The last line of the traceback names the file it looked for. | A typo in the name, or the file is not inside the \`templates\` folder. | Fix the name or move the file. |
| **The page looks old** after you changed a file | Network panel with **Disable cache** ticked; open the file's address directly. | The browser [[cache]] kept an old copy, you edited a different copy of the file, or the server was not restarted (no \`--debug\`). | A [[hard refresh]] (\`Ctrl+F5\`, or \`Cmd+Shift+R\` on a Mac). Check the file you edited is the one in the project. |
| **Nothing happens** when you click | Console panel first, then the Network panel: was a request sent at all? | A JavaScript error, or the button is not inside the \`<form>\`. | Read the Console message. No row in Network means the browser never asked your server. |

The rule behind the table: **first find out whether the request reached your Python code.** If the terminal shows no request line, the problem is in the browser (Network and Console panels). If it shows a request line with an error status and no traceback, there are two cases. Either Flask refused the request before your function ran (a \`405\`, or a \`404\` for an address with no route), or your function ended it on purpose (\`abort(404)\`) or by asking for a form field that did not arrive (\`400\`). If there is a traceback, the problem is in your Python code.`
    },
    {
      h: 'When you are stuck',
      md: `Every programmer gets stuck. These four moves get you moving again, roughly in this order.

1. **Read the message again, slowly, every word.** Messages often contain the answer. \`Could not build url for endpoint 'hom'. Did you mean 'home' instead?\` (lesson 4.7) tells you the fix. \`can't multiply sequence by non-int of type 'float'\` says that something is a "sequence" (text is a sequence of letters) where a number was expected.
2. **Search for the last line.** Copy the exception type and the message into a search engine, but **leave out** your own names, file paths and values: search \`TypeError: can't multiply sequence by non-int of type 'float'\`, not your whole traceback. Prefer the official documentation and answers that mention a recent version; a ten-year-old answer may describe an old Flask.
3. **Explain it out loud.** Take a rubber duck, a plant or a patient friend, and explain your code line by line: *"This line reads the quantity from the form. Then this line multiplies the price by the quantity..."* Very often you hear yourself say something the code does **not** do. This is called [[rubber duck debugging]], and it works surprisingly often.
4. **Make a tiny example.** Copy the failing part into a new, tiny app or script, with everything else removed: no database, no other routes, three lines if possible. If the tiny version works, the bug is in something you removed: add pieces back one at a time. If it fails, you now have a [[minimal example]] that is easy to study, and easy to show someone when you ask for help.

When you ask someone for help, give them what they need: what you did (the steps), what you expected, what happened instead, the **full** traceback, and your minimal example. And when you have been staring at the same lines for half an hour, take a short walk. Your brain keeps working on the problem, and the answer is often waiting when you come back.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return '<a href="/tip?bill=40&percent=15">Work out a tip</a>'


@app.route("/tip")
def tip():
    print(f"{request.args=}")
    bill = request.args.get("bill", "0")
    percent = request.args.get("percent", "15")
    print(f"{bill=}, {percent=}")
    print(type(bill))
    amount = float(bill) * float(percent) / 100
    app.logger.debug(f"Worked out {amount=}")
    app.logger.info("A tip was calculated")
    if amount > 100:
        app.logger.warning(f"Very large tip: {amount}")
    return f"Tip: {amount:.2f}"


if __name__ == "__main__":
    app.run(debug=True)`,
    notes: {
      1: ['Imports Flask and the request object.', '`request` holds what the browser sent, including the values after `?` in the address.'],
      3: ['Creates the app.', 'Every Flask app also gets a logger with it, `app.logger`, used below.'],
      6: ['Connects the address `/` to the function below.', 'A start page, so that the practice browser has a link to click.'],
      7: ['Defines the view function for the start page.', 'Flask calls it for every visit to `/`.'],
      8: ['Returns a link to `/tip` with two values in the [[query string]].', 'Clicking it sends `bill=40` and `percent=15` to the tip route.'],
      11: ['Connects the address `/tip` to the function below.', 'Only GET is needed: the values travel in the address.'],
      12: ['Defines the view function that works out the tip.', 'All the debugging lines are inside it.'],
      13: ['Prints everything that arrived in the address, with its name.', 'The first question when values look wrong: what did the browser really send? The output goes to the terminal, not the page.'],
      14: ['Reads `bill` from the address, or `"0"` when it is missing.', '`.get()` with a default never crashes on a missing key (lesson 4.6).'],
      15: ['Reads `percent`, or `"15"` when it is missing.', 'A sensible default keeps the page working without the value.'],
      16: ['Prints both values with their names, in the `{x=}` form.', 'The quotes in the output (`bill=\'40\'`) show that they are text, not numbers.'],
      17: ['Prints the type of `bill`.', 'It shows `<class \'str\'>`: proof that values from the address are text, so they must be converted before any math.'],
      18: ['Converts both texts with `float()` and works out the tip.', 'This is the line the prints were protecting: it needs numbers, not text.'],
      19: ['Writes a DEBUG message with the result.', 'DEBUG is for details. It is shown in debug mode and hidden otherwise, so it can stay in the code.'],
      20: ['Writes an INFO message: a normal event.', 'INFO lines tell the story of what the app did. Also hidden without debug mode.'],
      21: ['Checks whether the tip is unusually large.', 'Something odd, but not an error, is what WARNING is for.'],
      22: ['Writes a WARNING message with the amount.', 'WARNING and above are shown even without debug mode, so this line appears in the practice lab too.'],
      23: ['Returns the tip with two decimals.', 'Only this line reaches the web page. Prints and log lines never do.'],
      26: ['Runs the code below only when you start the file with `python app.py`.', 'The [[main guard|main guard]] from lesson 2.11. `flask run` and the practice lab skip it.'],
      27: ['Starts the development server with debug mode on.', 'For your own computer only. With debug mode on, the DEBUG and INFO lines appear too.']
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: 'Work out a tip' } },
      { method: 'GET', path: '/tip?bill=40&percent=15', expect: { status: 200, contains: 'Tip: 6.00' } },
      { method: 'GET', path: '/tip?bill=1000&percent=20', expect: { status: 200, contains: 'Tip: 200.00' } }
    ]
  },
  walkthrough: `Press **Run app** in the lab below, click **Work out a tip**, and watch the server log while you read this trace of one visit to \`/tip?bill=40&percent=15\`.

1. **Match the address.** The browser asks for \`GET /tip?bill=40&percent=15\`. Flask splits it: the path \`/tip\` matches the route on line 11, and the part after \`?\` goes into \`request.args\`.
2. **Call the view function.** Flask calls \`tip()\`.
3. **Line 13 prints** \`request.args=ImmutableMultiDict([('bill', '40'), ('percent', '15')])\` to the server log. You now know both keys arrived, and that their values are text.
4. **Lines 14 and 15** read the two texts. **Line 16** prints \`bill='40', percent='15'\`, and **line 17** prints \`<class 'str'>\`.
5. **Line 18** converts both texts to numbers and works out \`40 * 15 / 100\`, which is \`6.0\`.
6. **Lines 19 and 20** write a DEBUG and an INFO message. The lab runs without debug mode, so the logger hides both. On your computer with \`--debug\`, they appear with a time stamp.
7. **Line 21**: \`6.0 > 100\` is false, so no warning.
8. **Build the response.** Line 23 returns \`Tip: 6.00\`. Flask sends it back with status \`200 OK\`, and the practice browser shows it. The prints are **not** in the page: they went to the log.

Now change the address to \`/tip?bill=1000&percent=20\` and press **Go**. The tip is \`200.0\`, so line 22 writes a WARNING. WARNING is at or above the level the logger shows without debug mode, so this one **does** appear in the log, with a time stamp.

Then try to cause a crash: \`/tip?bill=forty\`. Line 18 raises a \`ValueError\` (\`float()\` cannot read "forty"), and the log shows the traceback. Read it from the bottom up: which line of \`app.py\` is the last one in it?`,
  output: `Practice browser, in order:

/ : the link "Work out a tip"
/tip?bill=40&percent=15 : "Tip: 6.00"
/tip?bill=1000&percent=20 : "Tip: 200.00"

Server log (practice area, which runs without debug mode):
GET /  →  200 OK
request.args=ImmutableMultiDict([('bill', '40'), ('percent', '15')])
bill='40', percent='15'
<class 'str'>
GET /tip?bill=40&percent=15  →  200 OK
request.args=ImmutableMultiDict([('bill', '1000'), ('percent', '20')])
bill='1000', percent='20'
<class 'str'>
[2026-12-21 17:55:29,052] WARNING in app: Very large tip: 200.0
GET /tip?bill=1000&percent=20  →  200 OK

(The time stamp shows the moment you run it.)`,
  mistakes: [
    {
      title: 'Looking for print() output on the web page',
      md: 'You add a `print()` to a view function, reload the page, and see nothing new. The print worked: it went somewhere else.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    name = request.args.get("name", "friend")
    print(f"{name=}")
    return f"Hello, {name}!"`,
        requests: [
          { method: 'GET', path: '/?name=Ada', expect: { status: 200, contains: 'Hello, Ada!' } }
        ]
      },
      error: `(no error: the page says "Hello, Ada!", and the line name='Ada' is nowhere on the page)`,
      fix: '`print()` writes to the **terminal** that runs `flask run` (in the practice lab: the **server log**). Only what the view function **returns** reaches the page. Keep the terminal next to the browser while you debug, and look there after each reload.'
    },
    {
      title: 'Starting at the top of the traceback',
      md: 'The first frames of a Flask traceback are in Flask\'s own `app.py`, so it is tempting to think the bug is in Flask, or to open that file. Here the home page crashes with a long traceback (shortened with `...`).',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("menu.htm")`,
        files: {
          'templates/menu.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Menu</title>
</head>
<body>
  <h1>Menu</h1>
</body>
</html>`
        },
        requests: [
          { method: 'GET', path: '/' }
        ]
      },
      error: `Traceback (most recent call last):
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\app.py", line 1536, in __call__
    return self.wsgi_app(environ, start_response)
  ...
  File "C:\\Users\\you\\cafe\\app.py", line 8, in home
    return render_template("menu.htm")
  ...
  File "C:\\Users\\you\\cafe\\.venv\\Lib\\site-packages\\flask\\templating.py", line 100, in _get_source_fast
    raise TemplateNotFound(template)
jinja2.exceptions.TemplateNotFound: menu.htm`,
      fix: 'Read the **last** line first: a template called `menu.htm` was not found. Then look for the lowest frame whose path is in **your** project folder, not inside `.venv`: `app.py`, line 8, in `home`. The file in `templates` is called `menu.html`, so the fix is in your line, not in Flask.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("menu.html")`,
        files: {
          'templates/menu.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Menu</title>
</head>
<body>
  <h1>Menu</h1>
</body>
</html>`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '<h1>Menu</h1>' } }
        ]
      }
    },
    {
      title: 'A form field name that does not match (400 Bad Request)',
      md: 'The form\'s input is called `quantity`, but the view reads `request.form["qty"]`. The browser never sent a field called `qty`. Without debug mode (in the practice lab, and on a real site) the page only says "Bad Request". With `flask --app app run --debug` on your computer, the terminal shows a traceback that ends with `KeyError: \'qty\'`, which names the missing key.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return """
    <form method="post" action="/order">
      <input name="quantity" value="2">
      <button>Order</button>
    </form>
    """


@app.route("/order", methods=["POST"])
def order():
    quantity = request.form["qty"]
    return f"You ordered {quantity}."`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'name="quantity"' } },
          { method: 'POST', path: '/order', data: { quantity: '2' }, expect: { status: 400 } }
        ]
      },
      error: `Bad Request
The browser (or proxy) sent a request that this server could not understand.`,
      fix: 'Find out which names really arrived: add `print(request.form)` as the first line of `order()`. It prints `ImmutableMultiDict([(\'quantity\', \'2\')])`. The key is `quantity`, so read `request.form["quantity"]`. (In the browser, the Network panel\'s **Payload** tab shows the same names.) Then remove the print.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return """
    <form method="post" action="/order">
      <input name="quantity" value="2">
      <button>Order</button>
    </form>
    """


@app.route("/order", methods=["POST"])
def order():
    quantity = request.form["quantity"]
    return f"You ordered {quantity}."`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'name="quantity"' } },
          { method: 'POST', path: '/order', data: { quantity: '2' }, expect: { status: 200, contains: 'You ordered 2.' } }
        ]
      }
    },
    {
      title: 'A DEBUG log line that never appears',
      md: 'You add `app.logger.debug(f"{total=}")`, run the app, and the line is not in the terminal (or in the practice lab\'s log). There is no error. The logger is working: it hides DEBUG messages unless debug mode is on.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    total = 3 * 4
    app.logger.debug(f"{total=}")
    return f"Total: {total}"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Total: 12' } }
        ]
      },
      error: `(no error: the page says "Total: 12", and the log has no line "DEBUG in app: total=12")`,
      fix: 'Start the app with `flask --app app run --debug` on your computer: debug mode shows DEBUG and above. Or set the level yourself, right after `app = Flask(__name__)`, with `app.logger.setLevel("DEBUG")` (this also works in the practice lab). For a quick look you can use `app.logger.warning(...)`, which shows in both modes, but give it back its right level afterwards.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)
app.logger.setLevel("DEBUG")


@app.route("/")
def home():
    total = 3 * 4
    app.logger.debug(f"{total=}")
    return f"Total: {total}"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Total: 12' } }
        ]
      }
    },
    {
      title: 'Hiding the error instead of fixing it',
      md: 'A crash is annoying, so someone wraps the code in a bare `try` / `except` (lesson 2.10 warned about this). The error page is gone, and so is every clue.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    try:
        quantity = request.args.get("quantity", "1")
        total = 3.5 * quantity
        return f"Total: {total:.2f}"
    except:
        return "Something went wrong."`,
        requests: [
          { method: 'GET', path: '/?quantity=2', expect: { status: 200, contains: 'Something went wrong.' } }
        ]
      },
      error: `(no error: every visit shows "Something went wrong.", and the terminal shows no traceback at all)`,
      fix: 'Remove the bare `except` and let the error show. The traceback then says `TypeError: can\'t multiply sequence by non-int of type \'float\'` on the line `total = 3.5 * quantity`: `quantity` is text. Fix that cause with `int(...)`. Catch an exception only when you know what to do about it, and name it (for example `except ValueError:` for a quantity like "two").',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    quantity = int(request.args.get("quantity", "1"))
    total = 3.5 * quantity
    return f"Total: {total:.2f}"`,
        requests: [
          { method: 'GET', path: '/?quantity=2', expect: { status: 200, contains: 'Total: 7.00' } }
        ]
      }
    },
    {
      title: 'Forgetting a breakpoint() in the code',
      md: 'You debugged with `breakpoint()`, found the bug, fixed it, and forgot to delete the `breakpoint()` line. On your own computer the next visit to that page never finishes loading.',
      code: {
        lang: 'python',
        test: false,
        src: `@app.route("/tip")
def tip():
    bill = request.args.get("bill", "0")
    breakpoint()
    amount = float(bill) * 0.15
    return f"Tip: {amount:.2f}"`
      },
      error: `(no error: the browser tab keeps loading, and the terminal shows a (Pdb) prompt that waits for you)`,
      fix: 'In the terminal, type `c` and press Enter: the request finishes. Then delete the `breakpoint()` line and save. Before you share or publish code, search it for `breakpoint(` and `print(`, the same way you search for forgotten prints.',
      fixed: {
        lang: 'python',
        test: false,
        src: `@app.route("/tip")
def tip():
    bill = request.args.get("bill", "0")
    amount = float(bill) * 0.15
    return f"Tip: {amount:.2f}"`
      }
    }
  ],
  project: {
    title: 'Bug hunt at the Corner Café',
    md: `A friend built a small ordering page for a café and asks for your help: *"It worked on my laptop yesterday. Now customers keep complaining. Can you have a look?"* The app has **five** bugs. Four of them crash, and one gives a **wrong answer** without any error. Your job is to find them with the method and the tools from this lesson: one bug at a time, one change at a time.

The buggy app is in the lab at the bottom of this section. Press **Run app** to start the hunt, and follow along. Try each step yourself before you read how it was solved.

### What the app should do

- The home page \`/\` shows the menu (coffee 3.5, tea 2.5, cake 4.5) and a form: choose an item, type how many, press **Order**.
- The form sends a POST to \`/order\`, which shows the order and the **total**.
- The café gives **10% off** every order of 20.00 or more. Six coffees cost 6 × 3.50 = 21.00, so with 10% off the customer pays **18.90**.

### The project folder

\`\`\`text
cafe/
├── .venv/
├── app.py
└── templates/
    ├── menu.html
    └── order.html
\`\`\`

### The buggy app.py

\`\`\`python
from flask import Flask, render_template, request

app = Flask(__name__)

MENU = {"coffee": 3.5, "tea": 2.5, "cake": 4.5}


@app.route("/")
def home():
    return render_template("menu.htm", menu=MENU)


@app.route("/order")
def order():
    item = request.form["item"]
    quantity = request.form["qty"]
    price = MENU[item]
    total = price * quantity
    if total >= 20:
        total = total * 0.1
    return render_template("order.html", item=item, quantity=quantity, total=f"{total:.2f}")


if __name__ == "__main__":
    app.run(debug=True)
\`\`\`

### templates/menu.html

\`\`\`html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Corner Café</title>
</head>
<body>
  <h1>Corner Café</h1>
  <p>10% off every order of 20.00 or more.</p>
  <ul>
    {% for name, price in menu.items() %}
      <li>{{ name }}: {{ price }}</li>
    {% endfor %}
  </ul>
  <form method="post" action="{{ url_for('order') }}">
    <label>Item
      <select name="item">
        {% for name in menu %}
          <option value="{{ name }}">{{ name }}</option>
        {% endfor %}
      </select>
    </label>
    <label>How many? <input type="number" name="quantity" value="1" min="1"></label>
    <button>Order</button>
  </form>
</body>
</html>
\`\`\`

### templates/order.html

\`\`\`html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your order</title>
</head>
<body>
  <h1>Your order</h1>
  <p>{{ quantity }} x {{ item }}</p>
  <p>Total to pay: <strong>{{ total }}</strong></p>
  <p><a href="{{ url_for('home') }}">Order something else</a></p>
</body>
</html>
\`\`\`

The templates are correct. All five bugs are in \`app.py\`.

### Bug 1: "The home page only says Internal Server Error"

- **Reproduce.** Open \`/\`. Status \`500\` every time.
- **Read.** The last line of the traceback: \`jinja2.exceptions.TemplateNotFound: menu.htm\`.
- **Locate.** The lowest frame in your own file: \`app.py\`, line 10, in \`home\`: \`return render_template("menu.htm", menu=MENU)\`. (This is the long traceback from the section "Reading a long Flask traceback".)
- **Guess.** "The file name is wrong." The folder \`templates\` has \`menu.html\`, with an **l**.
- **Fix.** \`render_template("menu.html", menu=MENU)\`. **Confirm:** \`/\` shows the menu and the form.

### Bug 2: "When I press Order, the page says Method Not Allowed"

- **Reproduce.** Choose coffee, leave 1, press **Order**. Status \`405\`.
- **Read.** There is **no traceback**. The terminal only shows \`"POST /order HTTP/1.1" 405 -\`. No traceback means your function never ran: Flask refused the request. In the Network panel, the row for \`order\` shows the method \`POST\` and the status \`405\`.
- **Guess.** The form sends \`method="post"\`, but \`@app.route("/order")\` allows only GET (the default).
- **Fix.** \`@app.route("/order", methods=["POST"])\`. **Confirm:** press **Order** again; the 405 is gone (and the next bug appears, which is normal: bugs hide behind each other).

### Bug 3: "Now it says Bad Request"

- **Reproduce.** Same steps. Status \`400\`, and the page says *"The browser (or proxy) sent a request that this server could not understand."*
- **Read.** On your computer with \`--debug\`, the terminal shows a traceback ending in \`werkzeug.exceptions.BadRequestKeyError: 400 Bad Request: ...\` and \`KeyError: 'qty'\`, at \`app.py\`, line 16: \`quantity = request.form["qty"]\`. The practice lab runs without debug mode, so it shows only the 400 page.
- **Test the guess** "the form does not send \`qty\`": add \`print(request.form)\` as the first line of \`order()\`, and order again. The log shows:

\`\`\`text
ImmutableMultiDict([('item', 'coffee'), ('quantity', '1')])
\`\`\`

- **Fix.** The field is called \`quantity\` (see \`name="quantity"\` in \`menu.html\`): \`quantity = request.form["quantity"]\`. Remove the print. **Confirm:** order again; the 400 is gone.

### Bug 4: "Internal Server Error again, when I order"

- **Reproduce.** Order 2 coffees. Status \`500\`.
- **Read.** \`TypeError: can't multiply sequence by non-int of type 'float'\`, at \`app.py\`, line 18: \`total = price * quantity\`.
- **Guess.** "A sequence" is a hint: text is a sequence of letters. So one of the two is text. Which one?
- **Test.** On your computer, the debugger page lets you open the console on that line. A real session:

\`\`\`text
>>> quantity
'2'
>>> type(quantity)
<class 'str'>
>>> int(quantity) * price
7.0
\`\`\`

In the lab, \`print(f"{quantity=}, {price=}")\` before line 18 shows the same: \`quantity='2'\` with quotes. Form values are **always text**.
- **Fix.** Convert when reading: \`quantity = int(request.form["quantity"])\`. **Confirm:** 2 coffees show **7.00**. No crash anywhere now. Is the app fixed?

### Bug 5: "I ordered 6 coffees and paid 2.10. Great for me, but..."

This is the **logic bug**. Nothing crashes. Every status is \`200\`. Only a person who knows the expected answer notices.

- **Reproduce.** Order 6 coffees. **Expected** 18.90 (21.00 minus 10%). **Got** 2.10.
- **Locate.** No traceback to help, so follow the value. Print \`total\` before and after the discount:

\`\`\`python
    total = price * quantity
    print(f"before the discount: {total=}")
    if total >= 20:
        total = total * 0.1
    print(f"after the discount: {total=}")
\`\`\`

A real run with 6 coffees prints:

\`\`\`text
before the discount: total=21.0
after the discount: total=2.1
\`\`\`

The value is right before the discount and wrong after it. The bug is in the two lines between the prints.
- **Guess.** \`total * 0.1\` keeps **10%** of the price. "10% off" means the customer pays **90%**: \`total * 0.9\`.
- **Fix.** \`total = total * 0.9\`. Remove both prints.
- **Confirm, with the cases around the bug.** 6 coffees: **18.90**. 5 coffees (17.50, under 20): **17.50**, no discount. 8 teas (exactly 20.00, the edge): **18.00**. 1 cake: **4.50**.

### The fixed app.py

\`\`\`python
from flask import Flask, render_template, request

app = Flask(__name__)

MENU = {"coffee": 3.5, "tea": 2.5, "cake": 4.5}


@app.route("/")
def home():
    return render_template("menu.html", menu=MENU)


@app.route("/order", methods=["POST"])
def order():
    item = request.form["item"]
    quantity = int(request.form["quantity"])
    price = MENU[item]
    total = price * quantity
    if total >= 20:
        total = total * 0.9
    app.logger.info(f"Order: {quantity} x {item} = {total:.2f}")
    return render_template("order.html", item=item, quantity=quantity, total=f"{total:.2f}")


if __name__ == "__main__":
    app.run(debug=True)
\`\`\`

The templates did not change. The one new line, \`app.logger.info(...)\`, is a log line worth **keeping**: on a real host it tells you what customers ordered when someone reports a wrong total. You see it when you run with \`--debug\`.

To check your result in the lab, paste the fixed \`app.py\` into the editor, press **Run app**, and order 6 coffees.

### How each bug was found

| Bug | Symptom | Crash or wrong answer? | The tool that found it |
|---|---|---|---|
| 1. \`menu.htm\` | 500 on the home page | crash | the traceback: last line, then the lowest frame in \`app.py\` |
| 2. route without POST | 405 on Order | crash (no traceback) | the status code in the terminal's request line or the Network panel |
| 3. \`"qty"\` | 400 on Order | crash | \`KeyError: 'qty'\` in debug mode, and \`print(request.form)\` |
| 4. text times number | 500 on Order | crash | the traceback's \`TypeError\`, then the debugger console (\`type(quantity)\`) |
| 5. \`* 0.1\` | wrong total | **wrong answer** | expected versus actual, and prints before and after the discount |

Notice the order: each fix revealed the next bug. That is normal. It is also why you confirm after **every** change.

### Going further

- A visitor could send a quantity of \`two\` (by editing the page, or with a tool like \`curl\` from lesson 6.3). \`int("two")\` raises a \`ValueError\`. Use \`try\` / \`except ValueError\` and show a friendly message, as in lesson 4.6.
- What if someone sends \`item=pizza\`? Find out which exception you get, and answer with \`abort(400)\` instead (lesson 4.7).

### Run it on your own computer

Create the folder and the three files, activate your \`.venv\` (lesson 1.5), and start the app from inside the \`cafe\` folder:

\`\`\`text
flask --app app run --debug
\`\`\`

Then open \`http://127.0.0.1:5000\`. On your computer you also get the debugger page and the DEBUG lines that the lab does not have.`,
    code: {
      lang: 'python',
      flask: true,
      test: false,
      file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)

MENU = {"coffee": 3.5, "tea": 2.5, "cake": 4.5}


@app.route("/")
def home():
    return render_template("menu.htm", menu=MENU)


@app.route("/order")
def order():
    item = request.form["item"]
    quantity = request.form["qty"]
    price = MENU[item]
    total = price * quantity
    if total >= 20:
        total = total * 0.1
    return render_template("order.html", item=item, quantity=quantity, total=f"{total:.2f}")


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/menu.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Corner Café</title>
</head>
<body>
  <h1>Corner Café</h1>
  <p>10% off every order of 20.00 or more.</p>
  <ul>
    {% for name, price in menu.items() %}
      <li>{{ name }}: {{ price }}</li>
    {% endfor %}
  </ul>
  <form method="post" action="{{ url_for('order') }}">
    <label>Item
      <select name="item">
        {% for name in menu %}
          <option value="{{ name }}">{{ name }}</option>
        {% endfor %}
      </select>
    </label>
    <label>How many? <input type="number" name="quantity" value="1" min="1"></label>
    <button>Order</button>
  </form>
</body>
</html>`,
        'templates/order.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your order</title>
</head>
<body>
  <h1>Your order</h1>
  <p>{{ quantity }} x {{ item }}</p>
  <p>Total to pay: <strong>{{ total }}</strong></p>
  <p><a href="{{ url_for('home') }}">Order something else</a></p>
</body>
</html>`
      },
      notes: {
        1: ['Imports Flask, the template function, and the request object.', 'Everything this app needs. No bug here.'],
        3: ['Creates the app.', 'No bug here.'],
        5: ['The menu: each item name with its price.', 'A dictionary, so `MENU[item]` finds a price by name.'],
        8: ['Connects `/` to `home()`.', 'No bug in this line.'],
        9: ['Defines the home page view.', 'Flask calls it for `GET /`.'],
        10: ['Renders the menu template. **Bug 1** is on this line.', 'Compare the file name with the files in `templates/`.'],
        13: ['Connects `/order` to `order()`. **Bug 2** is on this line.', 'Which methods does this route allow, and which one does the form send?'],
        14: ['Defines the order view.', 'Flask calls it when the form is sent.'],
        15: ['Reads the chosen item from the form.', 'The `<select>` is called `item`, so this key matches.'],
        16: ['Reads the quantity. **Bugs 3 and 4** are on this line.', 'Is the key the same as the input\'s `name`? And what type is a form value?'],
        17: ['Looks up the price of the item.', 'A number such as 3.5.'],
        18: ['Multiplies the price by the quantity.', 'Crashes while `quantity` is still text.'],
        19: ['Checks whether the order is 20.00 or more.', 'The café\'s rule for the discount.'],
        20: ['Applies the discount. **Bug 5** is on this line.', 'What does multiplying by 0.1 leave? What should "10% off" leave?'],
        21: ['Renders the order page with the total formatted to two decimals.', 'The `f"{total:.2f}"` turns 18.9 into "18.90".'],
        24: ['The main guard.', 'Skipped by `flask run` and by the practice lab.'],
        25: ['Starts the development server with debug mode on.', 'On your own computer only.']
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 500 } },
        { method: 'POST', path: '/order', data: { item: 'coffee', quantity: '6' }, expect: { status: 405 } }
      ]
    }
  },
  exercise: {
    md: `Your turn to hunt. This grade checker should answer **excellent** for 90 to 100, **pass** for 50 to 89, and **fail** below 50. Users report:

> "Checking a score crashes with Internal Server Error."

1. Press **Run app**, then press **Check** (the box already contains 95). Read the traceback in the server log from the bottom up. Which line of \`app.py\` is it, and what is the problem? Fix it.
2. Now it does not crash. Test **95**, **75** and **40**, and compare each answer with what it **should** be. One of them is wrong, without any error: a logic bug.
3. Add \`print(f"{score=}")\` at the start of the \`if\`, and \`app.logger.warning(f"{result=}")\` before the \`return\`, to watch what happens. Find the bug and fix it.
4. Confirm with the cases around the edges: **90**, **89**, **50** and **49**. Then remove your print and your log line.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return """
    <h1>Grade checker</h1>
    <form action="/grade">
      <label>Score (0 to 100): <input name="score" value="95"></label>
      <button>Check</button>
    </form>
    """


@app.route("/grade")
def grade():
    score = request.args.get("score", "0")
    if score >= 50:
        result = "pass"
    elif score >= 90:
        result = "excellent"
    else:
        result = "fail"
    return f"<p>A score of {score} is: <strong>{result}</strong></p>"


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Grade checker' } },
        { method: 'GET', path: '/grade?score=95', expect: { status: 500 } }
      ]
    },
    hints: [
      'The last line of the first traceback is `TypeError: \'>=\' not supported between instances of \'str\' and \'int\'`. Which of the two sides of `>=` is text? Where did it come from?',
      'Values from `request.args` are always text. Convert the score with `int(...)` where you read it, the same way the café app needed `int()` for the quantity.',
      'For 95 the answer is "pass". Python checks the `if` and `elif` conditions from top to bottom and runs only the **first** one that is true. Is 95 >= 50 true? Then does Python ever look at `score >= 90`?',
      'Put the strictest test first: check `score >= 90` before `score >= 50`.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/")
def home():
    return """
    <h1>Grade checker</h1>
    <form action="/grade">
      <label>Score (0 to 100): <input name="score" value="95"></label>
      <button>Check</button>
    </form>
    """


@app.route("/grade")
def grade():
    score = int(request.args.get("score", "0"))
    if score >= 90:
        result = "excellent"
    elif score >= 50:
        result = "pass"
    else:
        result = "fail"
    return f"<p>A score of {score} is: <strong>{result}</strong></p>"


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/grade?score=95', expect: { status: 200, contains: 'excellent' } },
        { method: 'GET', path: '/grade?score=90', expect: { status: 200, contains: 'excellent' } },
        { method: 'GET', path: '/grade?score=89', expect: { status: 200, contains: '<strong>pass</strong>' } },
        { method: 'GET', path: '/grade?score=75', expect: { status: 200, contains: '<strong>pass</strong>' } },
        { method: 'GET', path: '/grade?score=50', expect: { status: 200, contains: '<strong>pass</strong>' } },
        { method: 'GET', path: '/grade?score=49', expect: { status: 200, contains: '<strong>fail</strong>' } },
        { method: 'GET', path: '/grade?score=40', expect: { status: 200, contains: '<strong>fail</strong>' } }
      ]
    },
    solutionMd: `**Bug 1, the crash.** The traceback ends with \`TypeError: '>=' not supported between instances of 'str' and 'int'\`, at \`app.py\` in \`grade\`, on the line \`if score >= 50:\`. Python cannot say whether the text \`'95'\` is "bigger" than the number \`50\`. The print \`score='95'\` (with quotes) confirms that \`score\` is text. Converting it where it is read, with \`int(...)\`, fixes it.

**Bug 2, the logic bug.** After the first fix, 95 gave "pass". The print showed \`score=95\` (a correct number now), and the warning showed \`result='pass'\`. So the value was right and the **decision** was wrong. Python runs only the **first** true branch of an \`if\` / \`elif\` chain. Since 95 >= 50 is true, the \`elif score >= 90\` line was never even checked: "excellent" could never appear. Testing the strictest condition first fixes it.

**Why test 90, 89, 50 and 49?** Bugs love edges. A \`>\` written instead of \`>=\` would only show at exactly 90 or 50. Testing on both sides of each edge catches it.

Because \`score\` is now a number made by \`int()\`, it is safe to put in the returned HTML. (A visitor's raw text in HTML is a security problem: lesson [7.4](#/lesson/m7-4) explains why.) A score such as \`abc\` would still crash with a \`ValueError\`: catching that is a good extra step.`
  },
  quiz: [
    {
      q: 'Customers say that 6 coffees cost 2.10, but the café expects 18.90. There is no error page, and the terminal shows status `200`. What kind of bug is this, and what is a good first step?',
      answer: 2,
      options: [
        ['A crash: read the last line of the traceback', 'No. A crash makes an error page and a traceback. Here every status is 200 and there is no traceback to read.'],
        ['A browser cache problem: do a hard refresh', 'No. A cached page would show an old page, not a new wrong number for a new order.'],
        ['A logic bug: write down expected and actual, then print the value before and after the step that should change it', 'Yes. A logic bug gives no error. Following the value with prints (or pdb) shows the first step where it becomes wrong.'],
        ['A bug in Flask: update Flask to the newest version', 'No. Flask does the arithmetic you asked for. The wrong formula is in your code.']
      ]
    },
    {
      q: 'A Flask traceback has thirty lines. Most frames are in `.venv\\Lib\\site-packages\\flask\\...` and one is in `cafe\\app.py`, line 18. After reading the last line, where should you look?',
      answer: 0,
      options: [
        ['At `app.py`, line 18: the lowest frame from your own code', 'Yes. The frames inside `site-packages` are installed code, which is reacting to what your line gave it. Start at your own line.'],
        ['At the first frame at the top, because that is where it started', 'No. The top frame is where Flask received the request. It is the oldest call, and it is not your code.'],
        ['At the very last frame, inside Flask, because that is where the error was raised', 'Not quite. The error was raised there, but Flask raised it because of what your line asked for. You change your code, not Flask.'],
        ['At none of them: tracebacks are too long to be useful', 'No. Long tracebacks are easy once you skip the installed frames. Errors are clues.']
      ]
    },
    {
      q: 'You add `print(f"{quantity=}")` inside a view function and reload the page. Where do you see `quantity=\'2\'`?',
      answer: 3,
      options: [
        ['On the web page, under the normal content', 'No. Only what the view function returns becomes the page.'],
        ['In the browser\'s Console panel', 'No. The Console shows the page\'s JavaScript messages. Python runs on the server.'],
        ['Nowhere, because print() does not work inside Flask', 'No. It works: it writes to a place you may not be looking at.'],
        ['In the terminal that runs the server (in the practice lab: the server log)', 'Yes. print() writes where the server runs. The quotes around 2 also tell you that quantity is text.']
      ]
    },
    {
      q: 'Why must debug mode never be on for a site that other people can reach?',
      answer: 1,
      options: [
        ['It makes the site slow for everybody', 'Speed is not the reason. The danger is much worse than slowness.'],
        ['The debugger page has a console that runs any Python code on the server, and its PIN is not real protection', 'Yes. Anyone who triggers an error could try to read or delete your files and secrets. Flask\'s documentation says the PIN should not be relied on for security.'],
        ['It turns off the logger, so you lose your log lines', 'No. Debug mode shows more log lines, not fewer.'],
        ['Browsers refuse to open sites in debug mode', 'No. Browsers open them without any warning. That is exactly why you must switch it off yourself.']
      ]
    },
    {
      q: 'You press a form\'s button and get `405 Method Not Allowed`. The terminal shows `"POST /join HTTP/1.1" 405 -` and no traceback. What does that tell you?',
      answer: 2,
      options: [
        ['Your view function crashed with an exception', 'No. A crash in your code gives a 500 and a traceback. There is no traceback here.'],
        ['The address /join does not exist at all', 'No. A missing address gives 404. With 405 the address exists, but not for this method.'],
        ['Flask refused the request before calling your function: the route does not allow POST', 'Yes. No traceback means your code never ran. Compare the form\'s method with the route\'s `methods=[...]`.'],
        ['The browser used an old cached copy of the page', 'No. A cache problem shows an old page; it does not produce a 405 from the server.']
      ]
    }
  ],
  recap: [
    'A **crash** gives an error page and a traceback. A **logic bug** gives a wrong answer and no error: compare what you expected with what you got.',
    'The method: **reproduce** it, **read** the error from the bottom up, **find the last line in your own code**, form **one guess**, **test** it, **change one thing at a time**, and **confirm** (with the cases around the bug).',
    'In a long Flask traceback, frames inside `.venv` / `site-packages` are Flask, Werkzeug and Jinja. Start at the **lowest frame from your own file**. A 405, or a 404 for an address with no route, has no traceback: Flask refused the request before your function ran. A 400 often means your function asked for a form field that did not arrive.',
    '`print()` in a view writes to the **terminal**, not the page. Use `f"{name=}"`, `type()` and `print(request.form)` / `print(request.args)`: quotes reveal text and stray spaces. Remove debugging prints afterwards, and never print or log passwords.',
    '`app.logger.debug / info / warning / error / critical` adds a time and a level. With `--debug` you see DEBUG and above; without it, WARNING and above (`app.logger.setLevel("DEBUG")` changes that). Keep a few useful INFO and WARNING lines.',
    'With debug mode on, a crash shows the **debugger page**: click a frame, use the **console icon** (unlocked with the PIN from the terminal) to inspect variables and test a fix. It runs any Python, so **never** on a public site.',
    '`breakpoint()` pauses a request; at `(Pdb)` use `p name`, `n`, `c` (and `q`, which can stop the whole server). Remove it afterwards. Use the browser\'s **Network** panel for status codes, methods and form data, and the **Console** panel when a click does nothing.',
    'When stuck: read the message again, search for its last line (without your own names), explain the code out loud to a rubber duck, and make a minimal example.'
  ]
};
