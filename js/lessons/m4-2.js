/* Module 4, lesson 2: Hello World app, explained line by line. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-2'] = {
  id: 'm4-2',
  minutes: 35,
  goal: [
    'explain every line of a Flask Hello World app, including `__name__` and the `@app.route` decorator',
    'describe how the value a view function returns becomes the response the browser receives',
    'run your app on your own computer with `flask --app app run --debug` or `python app.py`, and stop it with Ctrl+C',
    'say what `127.0.0.1`, port 5000, and debug mode mean, and why debug mode never goes online',
    'recognize and fix four common first-app errors'
  ],
  analogy: {
    icon: '🛎️',
    md: `Picture a small hotel with a front desk bell and a list of rooms taped to the wall.

- The **list on the wall** says: *"If a guest asks for the pool, send them to Alex. If they ask for breakfast, send them to Sam."* That is your list of **routes**.
- **Alex and Sam** are your **view functions**. Each one knows how to do exactly one job.
- Whatever Alex or Sam **hands back** to the guest is the reply. If Alex says nothing at all, the guest stands there confused. (That is what happens when a view function forgets to \`return\`.)
- The **front desk** is Flask. It rings no bells and does no cooking. It reads the request, checks the list, calls the right person, and passes the answer back.

Hello World is a hotel with two rooms. In this lesson we read its wall list line by line.`
  },
  explain: `In lesson 4.1 you saw the smallest Flask app. Now we will take it apart, one line at a time, so that nothing in it is a mystery. Here is the complete file we are studying:

\`\`\`python
from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return '<h1>Hello, World!</h1><p><a href="/about">About this app</a></p>'


@app.route("/about")
def about():
    return '<h1>About</h1><p>A tiny Flask app.</p><p><a href="/">Back home</a></p>'


if __name__ == "__main__":
    app.run(debug=True)
\`\`\`

### \`from flask import Flask\`

Flask lives in a [[package]] you installed into your \`.venv\`. This line reaches into that package and takes out one thing: \`Flask\`, a [[class]] (a blueprint for making objects, from lesson 2.12). You need it once per app file.

### \`app = Flask(__name__)\`

This line **creates your web application** and stores it in a variable called \`app\`. Every route and every setting you add later attaches to this one object. You can think of \`app\` as the front desk.

But what is \`__name__\`? It is a special variable that Python sets up for you in every file. Its value depends on how the file is used:

| How the file is used | Value of \`__name__\` |
|---|---|
| You run it directly: \`python app.py\` | \`"__main__"\` |
| Another file imports it: \`import app\` | \`"app"\` (the file's name without \`.py\`) |

Flask uses that name to work out **where your project lives on disk**, so it can find your \`templates/\` and \`static/\` folders later. That is why you always write \`Flask(__name__)\` and never type a name yourself. (You met \`__name__\` in lesson 2.11. It shows up again in a moment.)

### \`@app.route("/")\`: the decorator

A line that starts with \`@\` and sits directly above a function is called a **[[decorator|decorator]]**. In plain words:

> A decorator is a helper that takes the function written right below it, does something useful with it, and hands it back.

Here the helper is \`app.route("/")\`. It takes the function below, **writes it into Flask's list of routes** next to the path \`/\`, and gives the function back unchanged. After that, Flask knows: *"a request for \`/\` goes to this function."*

You do not need to write decorators yourself. You only use \`@app.route(...)\`, and you will type it dozens of times. The \`@\` is part of the line, and without it nothing is registered.

:::why Is there another way to write this?
Yes. Flask also offers \`app.add_url_rule("/", view_func=home)\`, which does the same job without an \`@\`. Almost everyone uses the decorator because it keeps the path right next to the function it belongs to, so you can read the route and its code together.
:::

### \`def home():\`: the view function

This is an ordinary Python function with an ordinary name. Flask calls it a [[view function|view function]]. Two rules matter:

1. **Every view function in one app needs a different name.** Flask stores the function's name as the route's [[endpoint|endpoint]], and two different functions cannot share one. You will see the error that happens when they do.
2. **It takes no arguments yet.** In lesson 4.3 you will add some, to receive parts of the URL.

### \`return ...\`: the response

Whatever the function \`return\`s becomes the **body of the [[response]]**. When you return a string, Flask:

- uses it as the page content (here, HTML that the browser draws),
- adds the status \`200 OK\`, which means "success", and
- adds the header \`Content-Type: text/html\`, so the browser knows to draw it as a page.

If a view function does not \`return\` anything, Python quietly gives back \`None\` and Flask has nothing to send. It stops with an error instead. You will see that message in the mistakes section.

### \`if __name__ == "__main__": app.run(debug=True)\`

You met this pattern in lesson 2.11 as the [[main guard|main guard]]. It means: *"only do this when I run the file directly with \`python app.py\`."* Inside it, \`app.run(debug=True)\` starts Flask's built-in test web server and turns on [[debug mode|debug mode]].

If you start your app with the \`flask\` command instead (shown below), that block is skipped, because the file is being imported rather than run. Either way works. Keeping the block means \`python app.py\` always works too.`,
  sections: [
    {
      h: 'Run it on your own computer',
      md: `In the practice lab below the lesson, Flask runs inside your browser. On your own computer you start it from the [[terminal]], with your \`.venv\` active (look for \`(.venv)\` in the prompt) and the terminal inside your project folder. There are two ways. The first is the one the Flask team recommends:`,
      code: {
        lang: 'terminal',
        src: `(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
 * Restarting with stat
 * Debugger is active!
 * Debugger PIN: 500-712-295
127.0.0.1 - - [14/Mar/2026 10:15:02] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [14/Mar/2026 10:15:09] "GET /zzz HTTP/1.1" 404 -
^C
(.venv) $`,
        notes: {
          1: ['Starts the Flask [[development server]]. `flask` is the command that came with your Flask install. `--app app` says *which* app to run: the first `app` is a [[flag]] name, and the second is the file name `app.py` without `.py`. `run` is the sub-command that starts the server. `--debug` turns on [[debug mode|debug mode]].', 'The `flask` command imports your file and looks for the app object inside it. That is why the `if __name__` block is skipped here.'],
          2: ['Flask tells you which app it found.', 'If this names the wrong file, you used the wrong value after `--app`.'],
          3: ['Confirms that debug mode is on.', 'Debug mode gives you the two helpers described below: auto-reload and a detailed error page.'],
          4: ['A built-in reminder that this server is for development only.', 'It is normal and not an error. Real websites use stronger servers, which you will meet in lesson 7.5 when you deploy.'],
          5: ['**The important line.** The server is listening at the address `127.0.0.1`, on [[port]] `5000`.', 'Copy `http://127.0.0.1:5000` into your browser to visit your app. Hold Ctrl (or Cmd on a Mac) and click it in many terminals.'],
          6: ['Tells you how to stop the server.', 'The server keeps running until you press Ctrl+C, so the terminal looks "stuck" while it works. That is normal.'],
          7: ['Debug mode starts the reloader: one process watches your files and runs your app in a second process.', 'When a file changes, the watcher restarts the app process. This is what makes [[auto-reload|auto-reload]] work.'],
          8: ['The interactive error page is ready.', 'If your code raises an error while debug mode is on, the browser shows a detailed page instead of a plain "Internal Server Error".'],
          9: ['A code (the PIN) that protects the interactive debugger in the browser.', 'It is worked out from your computer and your app, so it usually stays the same between restarts. You will rarely need it.'],
          10: ['The server log: one line for **every request** it receives. This line says a browser asked for `GET /` and got status `200`.', 'Reading these lines is the quickest way to see what your app is doing. The `-` at the end means "size not recorded".'],
          11: ['A request for `/zzz` got status `404`.', 'No route matched, so Flask sent "Not Found". This is correct behavior, not a bug. You may also see a `404` for `/favicon.ico`: your browser asks for a small tab icon on its own, and that is harmless.'],
          12: ['You pressed Ctrl+C. The terminal shows `^C`, then the server stops.', 'Ctrl+C means "stop the program that is running in this terminal".'],
          13: ['The prompt comes back, so the server has stopped.', 'To visit your app again you must start it again.']
        }
      }
    },
    {
      h: 'The second way: python app.py',
      md: `Because the file ends with the \`if __name__ == "__main__"\` block, you can also start it like any Python file:

\`\`\`terminal
(.venv) $ python app.py
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
\`\`\`

The output is the same as before (shortened here). The difference is *who starts the server*: with \`flask --app app run\`, Flask's command does it; with \`python app.py\`, your own \`app.run(...)\` line does it. Both start the same app.

To stop either one, click in the terminal window and press **Ctrl+C** (hold the Ctrl key and tap C; on a Mac it is still Ctrl, not Cmd). To start the server on a different port, add \`--port 5001\` to the \`flask\` command. The \`--port\` flag takes the number you want to use.

:::tip A change in your code does not show up? Check these.
1. Did you **save** the file? An unsaved editor tab changes nothing.
2. Is debug mode on? Without it, you must stop the server (Ctrl+C) and start it again after every change.
3. Did you **refresh** the browser page? The server restarted, but the browser still shows the old page until you reload.
:::`
    },
    {
      h: 'What 127.0.0.1 and port 5000 mean',
      md: `The address \`http://127.0.0.1:5000/\` looks odd the first time. It is the [[URL|url]] parts from lesson 3.1 with the numbers filled in:

- **\`http://\`**: the [[scheme|scheme]] (the language the browser speaks).
- **\`127.0.0.1\`**: an [[IP address|ip address]], the address of a computer on a network. This particular one is special: it *always* means "this computer, the one I am sitting at". The friendly name for it is [[localhost|localhost]], so \`http://localhost:5000/\` usually works too.
- **\`:5000\`**: the [[port|port]]. If an IP address is a building's street address, the port is the **door number**. One computer can run many programs that listen for visitors, and each one waits at its own numbered door. Flask picks door \`5000\` unless you say otherwise.
- **\`/\`**: the path, the page you want.

Because \`127.0.0.1\` points back at your own machine, **only you** can reach your app while it runs. Nobody on the internet, and nobody else in your house, can open it. That makes it safe for experimenting. (In lesson 7.5 you will put your app on a real server so everyone can reach it.)

:::why Why does my browser not find the app if I forget the port?
Without \`:5000\`, the browser knocks on the default door for \`http://\` addresses, which is port 80. Nothing is listening there, so you get "this site can't be reached". Port numbers are part of the address.
:::`
    },
    {
      h: 'Debug mode: great on your laptop, dangerous online',
      md: `Debug mode (\`--debug\`, or \`debug=True\`) gives you two helpers while you build:

1. **[[Auto-reload|auto-reload]].** Flask watches your files. When you save a change, it restarts the app for you, so you only have to refresh the browser.
2. **A detailed error page.** If your code crashes, the browser shows the traceback and the lines of your code involved, instead of a plain "Internal Server Error".

Both are wonderful when you are the only visitor. **Never use debug mode on a website that other people can reach.** That detailed error page can reveal your source code and secrets, and the interactive debugger can be used to run Python code *on your server*. A stranger who triggered one error could take control of your machine. Real deployments switch debug mode off, and you will do that in lesson 7.5.

For now: debug on, on your own computer only.`
    },
    {
      h: 'Your project folder',
      md: `Nothing new here yet. A Hello World project is still one file:

\`\`\`text
hello-flask/
├── .venv/        ← the private toolbox for this project
└── app.py        ← the file you have been reading
\`\`\`

Save your file with the name \`app.py\`. That is the name \`flask --app app run\` looks for. If you want a different file name, such as \`hello.py\`, change the value after \`--app\` to match (\`flask --app hello run\`).`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return '<h1>Hello, World!</h1><p><a href="/about">About this app</a></p>'


@app.route("/about")
def about():
    return '<h1>About</h1><p>A tiny Flask app.</p><p><a href="/">Back home</a></p>'


if __name__ == "__main__":
    app.run(debug=True)`,
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Hello, World!', 'href="/about"'] } },
      { method: 'GET', path: '/about', expect: { status: 200, contains: ['About', 'href="/"'] } },
      { method: 'GET', path: '/missing', expect: { status: 404 } }
    ],
    notes: {
      1: ['Imports the `Flask` class from the Flask [[package]].', 'Without this line, Python would not know what `Flask` means.'],
      3: ['Creates the application object and stores it in `app`.', 'Passing `__name__` lets Flask find your project folder, so it can later locate `templates/` and `static/`.'],
      6: ['The [[decorator|decorator]] that registers a [[route]]: the path `/` goes to the function below.', 'Without the `@`, the function exists but Flask never learns about it, and the browser gets a 404.'],
      7: ['Defines the [[view function|view function]] `home`, with no parameters.', 'Its name becomes the route\'s [[endpoint|endpoint]], so no other view function in this app may be called `home`.'],
      8: ['Returns a string of HTML. Flask makes it the body of the response, with status 200.', 'The `return` is essential: a function with no `return` gives back `None`, and Flask raises a `TypeError`. The single quotes outside let the `"` inside the HTML stay as they are.'],
      11: ['Registers a second route: the path `/about` goes to the function below.', 'One more `@app.route` line is all it takes to add a page.'],
      12: ['Defines the view function `about`.', 'It needs its own unique name. If you wrote `def home():` again, Flask would stop with an error.'],
      13: ['Returns the HTML for the About page, with a link back to `/`.', 'The links let you move between the pages by clicking, so every click sends a new request.'],
      16: ['The [[main guard|main guard]]: this block runs only when you start the file with `python app.py`.', 'It keeps `app.run` from firing when another program imports this file.'],
      17: ['Starts Flask\'s [[development server]] with [[debug mode|debug mode]] on.', 'This is what makes the app listen at `http://127.0.0.1:5000`. The practice lab skips it and runs the app for you.']
    }
  },
  walkthrough: `Here is everything that happens, from typing the address to seeing the page. Watch the server log in the practice lab below as you try it: each request leaves a line.

1. **You start the app.** Python reads \`app.py\` from the top. It imports \`Flask\`, creates \`app\`, and runs the two \`@app.route\` lines, which write \`/\` → \`home\` and \`/about\` → \`about\` into Flask's route list. Then \`app.run(...)\` starts the [[development server]], which waits for visitors.
2. **You type \`http://127.0.0.1:5000/about\` in the browser.** The browser splits the address into its parts: scheme \`http\`, host \`127.0.0.1\`, port \`5000\`, path \`/about\`.
3. **The browser connects** to your own computer, to the program listening at port 5000, and sends the request \`GET /about\`.
4. **The server reads the request** and hands it to Flask as a request object (method \`GET\`, path \`/about\`).
5. **Flask looks through its route list** for \`/about\` and finds the function \`about\`.
6. **Flask calls \`about()\`.** The function runs one line and returns a string of HTML.
7. **Flask builds the response.** It puts the string in the body, adds the status \`200 OK\` and the header \`Content-Type: text/html\`.
8. **The server sends the response back** and prints a log line such as \`"GET /about HTTP/1.1" 200 -\`.
9. **The browser draws the page.** It sees the \`<h1>\` and the paragraph, and shows a heading and a link.
10. **You click "Back home".** The browser sends \`GET /\`, and the whole process repeats from step 4, this time ending in \`home()\`.

If a path matches no route (say \`/missing\`), step 5 finds nothing. Flask builds a \`404 Not Found\` response on its own, and your code never runs.`,
  output: `The practice browser shows (at /):

Hello, World!      (a large heading)
About this app     (a link)

Click the link and it shows an "About" heading, the sentence "A tiny Flask app.", and a "Back home" link.

Server log:
 * Running on http://127.0.0.1:5000 (inside your browser)
GET /  →  200 OK
GET /about  →  200 OK
GET /missing  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'Forgetting `return`',
      md: 'Writing the HTML on its own line looks right, but Python only evaluates it and throws it away. The function ends and gives back `None`. Flask has no response to send, so it raises an error, and the browser shows "Internal Server Error".',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    "<h1>Hello, World!</h1>"`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File ".venv/Lib/site-packages/flask/app.py", line 1212, in make_response
    raise TypeError(
TypeError: The view function for 'home' did not return a valid response. The function either returned None or ended without a return statement.`,
      fix: 'Read the **last line** of the error: it names the view function (`home`) and says it "ended without a return statement". Add `return` in front of the value.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Hello, World!</h1>"`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Hello, World!' } }]
      }
    },
    {
      title: 'Two view functions with the same name',
      md: 'Copying a route and forgetting to rename the function is easy to do. Flask uses the function name as the route\'s [[endpoint|endpoint]] and refuses to register two routes under the same one. The app stops **while starting**, before any visitor arrives.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Welcome</h1>"


@app.route("/about")
def home():
    return "<h1>About</h1>"`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 11, in <module>
    @app.route("/about")
     ^^^^^^^^^^^^^^^^^^^
  ...
AssertionError: View function mapping is overwriting an existing endpoint function: home`,
      fix: 'Give each view function its own name. The name only has to be unique, and it is best when it says what the page is: `about`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Welcome</h1>"


@app.route("/about")
def about():
    return "<h1>About</h1>"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Welcome' } },
          { method: 'GET', path: '/about', expect: { status: 200, contains: 'About' } }
        ]
      }
    },
    {
      title: 'Port 5000 is already in use',
      md: 'Only one program can listen at a port at a time. If an old copy of your app is still running in another terminal window (or another program, such as the macOS AirPlay Receiver, already owns port 5000), there is a conflict. On macOS and Linux the new copy then stops with the message below. **Windows behaves differently:** a second Flask copy usually starts with no error at all, and the old copy keeps answering, so your changes never seem to appear.',
      code: {
        lang: 'terminal',
        src: `(.venv) $ flask --app app run --debug`
      },
      error: `Address already in use
Port 5000 is in use by another program. Either identify and stop that program, or start the server with a different port.
On macOS, try searching for and disabling 'AirPlay Receiver' in System Settings.`,
      fix: 'Two options. **(1)** Find the terminal where the old copy still runs and press **Ctrl+C** there. **(2)** Start the new copy on a different port with the `--port` flag, then visit `http://127.0.0.1:5001`. **On Windows**, if your changes do not show up, look for an old copy in another terminal window and stop it. If a different program owns the port, the message there reads "An attempt was made to access a socket in a way forbidden by its access permissions", and option 2 fixes it.',
      fixed: {
        lang: 'terminal',
        src: `(.venv) $ flask --app app run --debug --port 5001
 * Running on http://127.0.0.1:5001`
      }
    },
    {
      title: 'Visiting a route that does not exist (404)',
      md: 'A typo in the address, or a link that points to a path you never registered, gives a `404 Not Found` page. This is not a crash: it is Flask telling you that no route matches. Check the spelling of the **path in the address bar** and of the string in `@app.route(...)`. They must match exactly, including the `/` at the start.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/about")
def about():
    return "<h1>About</h1>"`,
        requests: [{ method: 'GET', path: '/abuot', expect: { status: 404 } }]
      },
      error: `(no Python error. The browser shows: "Not Found. The requested URL was not found on the server. If you entered the URL manually please check your spelling and try again." The server log shows: GET /abuot  →  404 NOT FOUND)`,
      fix: 'Compare the address with the route. Here the visitor typed `/abuot` but the route is `/about`. Fix the address, or the link that sent the visitor there. If you forgot to register the route at all, add an `@app.route` for it.'
    }
  ],
  project: {
    title: 'A "quote of the day" site',
    md: `Build a small site that shows one quote each day, with a second page that lists them all.

**The plan.**
1. Keep the quotes in a [[list]] of [[tuples|tuple]]: each holds the text and who said it.
2. On \`/\`, pick today's quote. \`date.today().toordinal()\` turns today's date into a whole number (the count of days since year 1), and \`% len(QUOTES)\` (the remainder operator from lesson 2.4) wraps it into a valid list position. The number changes every day, so the quote changes every day, and it stays the same for all visitors during a single day.
3. On \`/all\`, loop over the list and build one \`<li>\` per quote.
4. Link the two pages to each other.

Project folder:

\`\`\`text
quotes/
├── .venv/
└── app.py
\`\`\`

Building HTML by gluing strings together works, but it gets messy quickly. That is exactly the problem lesson 4.4 (templates) solves.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from datetime import date

from flask import Flask

app = Flask(__name__)

QUOTES = [
    ("Errors are clues, not failures.", "the course motto"),
    ("Small steps every day add up.", "a proverb"),
    ("Make it work, then make it better.", "a coder's rule of thumb"),
]


@app.route("/")
def home():
    index = date.today().toordinal() % len(QUOTES)
    text, author = QUOTES[index]
    return (
        "<h1>Quote of the day</h1>"
        f"<blockquote>{text}</blockquote>"
        f"<p>from {author}</p>"
        '<p><a href="/all">See every quote</a></p>'
    )


@app.route("/all")
def all_quotes():
    items = ""
    for text, author in QUOTES:
        items += f"<li>{text} ({author})</li>"
    return f'<h1>Every quote</h1><ul>{items}</ul><p><a href="/">Back</a></p>'


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Quote of the day', '<blockquote>', 'href="/all"'] } },
        { method: 'GET', path: '/all', expect: { status: 200, contains: ['Errors are clues, not failures.', 'Small steps every day add up.', 'Make it work, then make it better.'] } },
        { method: 'GET', path: '/nope', expect: { status: 404 } }
      ],
      notes: {
        1: ['Imports `date` from Python\'s built-in `datetime` module.', 'It lets the program ask "what is today\'s date?".'],
        3: ['Imports `Flask`.', 'Third-party imports go after the standard library ones, with a blank line between, which is a common Python habit.'],
        5: ['Creates the app.', 'Every route attaches to it.'],
        7: ['Starts the list of quotes (a constant, so the name is in capitals).', 'Data lives at the top of the file, away from the page-building code.'],
        8: ['First quote: a tuple of (text, author).', 'A tuple groups the two related pieces together.'],
        9: ['Second quote.', 'Add more lines to add more quotes. No other code needs to change.'],
        10: ['Third quote.', 'Notice the apostrophe inside a double-quoted string is safe.'],
        11: ['Closes the list.', 'Ends the data.'],
        14: ['Registers the home route for `/`.', 'Decorator, then function.'],
        15: ['Defines the view function `home`.', 'Flask calls it on every visit to `/`.'],
        16: ['Turns today\'s date into a number, then wraps it into a list position with `%`.', '`%` gives a remainder between 0 and 2 for three quotes, so the index is always valid.'],
        17: ['Looks up that quote, and unpacks the tuple into `text` and `author`.', 'Unpacking (lesson 2.7) gives each piece its own name.'],
        18: ['Starts a `return` with an opening parenthesis.', 'Lets the HTML continue over several lines.'],
        19: ['The page heading, as a plain string.', 'Python glues it to the neighboring strings.'],
        20: ['An [[f-string|f-string]] that puts the quote text into a `<blockquote>`.', 'The `{text}` is replaced by the quote.'],
        21: ['Another f-string that shows the author.', 'Same idea: `{author}` is replaced with a value.'],
        22: ['A link to the `/all` page.', 'Single quotes outside let the double quotes inside stay as written. No `{}` here, so it is not an f-string.'],
        23: ['Closes the parenthesis.', 'Ends the `return`.'],
        26: ['Registers the route for `/all`.', 'A second page for the list.'],
        27: ['Defines the view function `all_quotes`.', 'The name avoids `all`, which is a built-in Python function.'],
        28: ['Starts an empty string called `items`.', 'We will add one `<li>` per quote to it.'],
        29: ['Loops over every quote, unpacking each tuple.', 'A `for` loop (lesson 2.6) runs the next line once per quote.'],
        30: ['Adds one list item to `items` using an f-string.', '`+=` appends to the string. Over three quotes, `items` grows to three `<li>` pieces.'],
        31: ['Returns the page, with `items` placed inside a `<ul>`.', 'The link back to `/` sits at the bottom.'],
        34: ['The main guard.', 'Runs only when you start the file with `python app.py`.'],
        35: ['Starts the development server with debug mode on.', 'Skipped by the practice lab and by the `flask` command.']
      }
    },
    output: `Home page (/): "Quote of the day", then today's quote in a block, "from ..." the author, and a link "See every quote". The quote you see depends on today's date.
All page (/all): "Every quote" with a three-item bullet list, and a "Back" link.`
  },
  exercise: {
    md: `The app below has **a bug and a missing page**.

1. Press **Run app**. The page shows a 500 error. Read the **last line** in the server log: it says which view function has the problem and why. Fix it.
2. Add a new route \`/hobbies\` with a view function named \`hobbies\` that returns \`<h1>My hobbies</h1>\`.
3. Keep the \`if __name__ == "__main__":\` block at the bottom.

Press **Run app** again after your changes, and visit all three addresses.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    "<h1>Welcome to my site</h1>"


@app.route("/about")
def about():
    return "<h1>About me</h1>"


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [{ method: 'GET', path: '/' }]
    },
    hints: [
      'The error says `home` "ended without a return statement". Which line of `home` needs a word added in front of it?',
      'For the new page, copy the shape of `about`: a decorator line with the path, a `def` line with a **new** function name, and a `return` line.',
      'Remember that no two view functions can share a name, and that the new route must go **above** the `if __name__ == "__main__":` block.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Welcome to my site</h1>"


@app.route("/about")
def about():
    return "<h1>About me</h1>"


@app.route("/hobbies")
def hobbies():
    return "<h1>My hobbies</h1>"


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Welcome to my site' } },
        { method: 'GET', path: '/about', expect: { status: 200, contains: 'About me' } },
        { method: 'GET', path: '/hobbies', expect: { status: 200, contains: 'My hobbies' } }
      ]
    },
    solutionMd: 'The bug was a missing `return`: the string was evaluated and thrown away, so `home()` gave back `None`. Adding `return` makes the string the response. The new route repeats the same recipe as the others, with its own path (`/hobbies`) and its own function name (`hobbies`). It goes above the `if __name__` block because the block starts the server, and the routes need to be registered before that.'
  },
  quiz: [
    {
      q: 'What does the line `@app.route("/about")` do?',
      answer: 2,
      options: [
        ['It prints "/about" in the terminal', 'No. Nothing is printed. The line registers a route.'],
        ['It creates the folder `about`', 'No. Flask does not create folders. The path `/about` is a URL, not a directory on disk.'],
        ['It tells Flask that requests for `/about` should be answered by the function written directly below', 'Yes. The decorator writes the function into the route list next to that path.'],
        ['It starts the web server', 'No. The server starts with `app.run(...)` or the `flask run` command.']
      ]
    },
    {
      q: 'What is the value of `__name__` when you start the file with `python app.py`?',
      answer: 1,
      options: [
        ['"app"', 'That is the value when another file imports `app.py`.'],
        ['"__main__"', 'Yes. Python sets `__name__` to "__main__" in the file you run directly, which is why the `if __name__ == "__main__":` block runs.'],
        ['None', 'It is never None. Python always sets it.'],
        ['"flask"', 'No. `__name__` describes your file, not the package you imported.']
      ]
    },
    {
      q: 'What does `127.0.0.1:5000` mean?',
      answer: 0,
      options: [
        ['Port 5000 on this very computer, which only you can reach', 'Yes. 127.0.0.1 always points back to your own machine, and 5000 is the numbered door where Flask listens.'],
        ['A public website that anyone in the world can visit', 'No. That address only exists on your own computer.'],
        ['The IP address of the Flask company\'s server', 'No. Nothing here connects to Flask\'s servers.'],
        ['The version number of your app', 'No. It is an address, not a version.']
      ]
    },
    {
      q: 'Why should you never turn on debug mode on a website that other people can visit?',
      answer: 3,
      options: [
        ['It makes the website too slow to load', 'Speed is not the issue.'],
        ['It deletes your template files', 'Debug mode never deletes files.'],
        ['Flask refuses to run in debug mode on the internet', 'Flask will happily run in debug mode. That is exactly what makes it dangerous.'],
        ['Its detailed error pages and interactive debugger can leak your code and let strangers run code on your server', 'Yes. It is a tool for the developer on a private computer only.']
      ]
    },
    {
      q: 'You see `TypeError: The view function for \'home\' did not return a valid response`. What is the most likely cause?',
      answer: 1,
      options: [
        ['The route path is spelled wrong', 'A wrong path gives a 404 page, not a TypeError.'],
        ['The function `home` ended without a `return` statement, so it gave back None', 'Yes. The message says it: "returned None or ended without a return statement".'],
        ['Flask is not installed', 'Then the app would not start at all. You would see a ModuleNotFoundError.'],
        ['Port 5000 is in use', 'A port problem shows up in the terminal when the server starts, not as a `TypeError` when a page is opened.']
      ]
    }
  ],
  recap: [
    '`Flask(__name__)` creates the app. `__name__` helps Flask find your project folder, and it equals `"__main__"` only when you run the file directly.',
    '`@app.route("/path")` is a **decorator**: it registers the function below it as the answer for that path. Every view function needs a **unique name**.',
    'Whatever a view function **returns** becomes the response body (with status 200 for a string). No `return` means `None`, and Flask raises a `TypeError`.',
    'Run locally with `flask --app app run --debug` or `python app.py`. Visit `http://127.0.0.1:5000`, and stop the server with **Ctrl+C**.',
    '`127.0.0.1` means "this computer" and `5000` is the port, the numbered door. Debug mode gives auto-reload and detailed errors, and it is for your own computer only.'
  ]
};
