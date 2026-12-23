/* Module 4, lesson 1: What a web framework is, and why Flask is good for beginners. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-1'] = {
  id: 'm4-1',
  minutes: 30,
  goal: [
    'explain what a [[web framework]] does for you, and which jobs are still yours',
    'compare [[Flask|flask]], Django, and FastAPI in a sentence each, and say why Flask is a friendly first choice',
    'create a [[virtual environment]], install Flask with [[pip]], and check it with `flask --version`',
    'read the smallest possible Flask app and recognize a typical project folder'
  ],
  analogy: {
    icon: '🍳',
    md: `Imagine you want to open a restaurant. You could start by pouring a concrete floor, running water pipes, wiring the stoves, and building an order-ticket printer. A year later, you might finally cook a meal.

Or you could rent a **kitchen that is already built**: stoves that light, sinks that drain, a rail where order tickets arrive. All you bring is your **recipes**.

A **[[web framework|web framework]]** is that ready-built kitchen.

- The stoves, plumbing, and ticket rail are the boring-but-hard parts of a web server: listening for [[requests|request]], reading the raw text of each one, finding the right code to run, and packaging a [[response]].
- The **recipes** are the small Python functions you write: "when someone asks for the home page, make *this* page."

When an order ticket arrives, the kitchen does not ask you to build anything. It hands the ticket straight to the right recipe. That is exactly how Flask works. You write recipes. Flask runs the kitchen.`
  },
  explain: `In Module 3 you learned that every visit to a website is a **conversation**: the [[browser]] sends a request, and a [[server]] sends back a response. In Module 4 you become the person who writes the server side of that conversation, using [[Python|python]].

### What does a web server program have to do?

Suppose you wanted to answer web requests with nothing but plain Python. Every single time someone visits your site, your program would need to:

1. **Listen** on a network [[port]] for incoming connections, and keep listening forever.
2. **Read the raw text** of the request. It looks like this:

\`\`\`text
GET /about HTTP/1.1
Host: 127.0.0.1:5000
Accept: text/html
\`\`\`

3. **Parse** that text: split out the [[HTTP method|http method]] (\`GET\`), the path (\`/about\`), and every [[header]].
4. **Decide which code to run** for that path.
5. **Build the response text** in exactly the right shape, with a status line, headers, a blank line, and then the body:

\`\`\`text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 26

<h1>Hello from Flask!</h1>
\`\`\`

6. **Send it back**, close the connection cleanly, and get ready for the next visitor.

Steps 1, 2, 3, 5, and 6 are the same for every web app in the world. Only step 4, *what should this page say?*, is different for your app. A web framework takes care of the repeated steps so you can spend your time on the part that makes your app yours.

### Who does what?

| The framework handles... | You write... |
|---|---|
| Listening for connections on a [[port]] | Which URLs your app has (\`/\`, \`/about\`, ...) |
| Reading and **parsing** the raw HTTP request | The Python functions that build each page |
| **Matching** the URL to the right function (this is called *routing*) | What data to show (a name, a list, a total) |
| Building a correct HTTP response with a [[status code]] and headers | The HTML (or [[template|template]]) for each page |
| Reporting a friendly \`404 Not Found\` when no URL matches | Your own rules, like "only show this to logged-in people" |

The Python functions in the right-hand column have a name: **[[view functions|view function]]**. A view function receives a request (indirectly) and returns what should be shown. You will write dozens of them in this course.

:::why A framework calls you; a library you call
You already use libraries, like \`random\` or \`json\`: your code is in charge and calls them when you need them. A framework flips this around. **Flask is in charge**, it waits for visitors, and *it calls your function* at the right moment. This is sometimes described as "inversion of control", but the kitchen picture is enough: you do not run the kitchen, you hand it recipes.
:::

### Meet Flask

[[Flask|flask]] is a web framework for Python. It was first released in 2010 and is used by many companies and hobbyists. Flask is built on top of two other Python packages that you will hear about now and then:

- **Werkzeug** (German for "tool") handles the low-level HTTP parts: reading requests, matching URLs, building responses.
- **[[Jinja2|jinja2]]** is the [[template engine|template engine]] that fills in HTML pages with your data. You will meet it in lesson 4.4.

You never need to use Werkzeug or Jinja directly to get started. Flask wraps them in a tidy, Python-friendly package.`,
  sections: [
    {
      h: 'Flask, Django, and FastAPI: three popular choices',
      md: `Python has several well-known web frameworks. You do not need to learn them all. Here is the one-sentence version of each, so the names make sense when you meet them. (Module 8 compares them more deeply.)

| Framework | In one sentence | Good for |
|---|---|---|
| **Flask** | A small core that does routing and responses, and lets you add the rest when you need it. | Learning, small and medium apps, prototypes |
| **[[Django|django]]** | "Batteries included": it ships with a database layer, user accounts, and an admin site, and expects you to follow its project layout. | Websites that need accounts, a database, and pages for editing content from day one |
| **[[FastAPI|fastapi]]** | A modern framework focused on building [[APIs|api]] that return [[JSON|json]], with automatic documentation and type hints. | APIs for apps and other programs |

None of them is "the best". They are different tools. A small framework does not do everything a big one does out of the box, and that is exactly what makes it friendly to learn.

#### Why Flask suits beginners

- **It is small.** You can build a working app with five lines, so there is very little to memorize before you see a result.
- **It is explicit.** Nothing happens by magic. Every page exists because you wrote a function and attached a route to it, so you can always point at the line responsible for a behavior.
- **It is plain Python.** View functions are ordinary functions, and data is ordinary lists and dictionaries, which you already know from Module 2.
- **You add features one at a time.** Templates in lesson 4.4, static files in 4.5, forms in 4.6, a database in Module 5. Each new piece arrives when you are ready for it.
- **What you learn transfers.** Routes, requests, responses, and templates exist in every framework. Learning them in Flask means Django and FastAPI will look familiar.

:::tip "Micro" does not mean "toy"
Flask is called a *micro-framework* because its core is small, not because it is limited. Large production sites run on Flask. "Micro" only means that Flask does not force decisions on you.
:::`
    },
    {
      h: 'Install Flask in a virtual environment',
      md: `Flask is not part of Python itself, so you install it once per project. In Module 1 you learned the safe way to do that: first make a [[virtual environment]] (lesson [1.5](#/lesson/m1-5)), then install packages into it with [[pip]] (lesson [1.6](#/lesson/m1-6)). Here is the whole routine again, with Flask as the package.

**Step 1.** Create a folder for your first Flask project and open a [[terminal]] inside it. In this course we will call the folder \`my-first-flask\`. (Lesson [1.4](#/lesson/m1-4) showed how to move around with \`cd\`.)

**Step 2.** Create the virtual environment and activate it. Pick the tab for your computer.`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam\\my-first-flask> python -m venv .venv
PS C:\\Users\\sam\\my-first-flask> .venv\\Scripts\\Activate.ps1
(.venv) PS C:\\Users\\sam\\my-first-flask>
\`\`\`

- \`python -m venv .venv\` creates a new, private toolbox in a folder named \`.venv\`. The \`-m\` [[flag]] tells Python "run one of your own built-in tools as a command". The tool here is \`venv\`, and \`.venv\` is the name of the folder it builds.
- \`.venv\\Scripts\\Activate.ps1\` runs the activation script that lives inside that folder. It points \`python\` and \`pip\` at the private toolbox. If PowerShell says *"running scripts is disabled on this system"*, go back to lesson [1.5](#/lesson/m1-5): the fix is a one-time \`Set-ExecutionPolicy\` command.
- The \`(.venv)\` at the start of the prompt means the box is active.

On **Windows Command Prompt**, the activation line is \`.venv\\Scripts\\activate.bat\` instead.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $
\`\`\`

- \`python3 -m venv .venv\` creates a new, private toolbox in a folder named \`.venv\`. The \`-m\` [[flag]] tells Python "run one of your own built-in tools as a command". The tool here is \`venv\`, and \`.venv\` is the name of the folder it builds. (On macOS and Linux the command is usually \`python3\`.)
- \`source .venv/bin/activate\` runs the activation script *inside your current terminal window*, so that \`python\` and \`pip\` now point at the private toolbox. The word \`source\` is what makes the change stick to this window.
- The \`(.venv)\` at the start of the prompt means the box is active.`
        }
      ]
    },
    {
      h: 'Install Flask and check it worked',
      md: `With \`(.venv)\` showing in your prompt, install Flask and ask it for its version. Below, the first command is the install and the second is the check. Hover over or click a line for the explanation.`,
      code: {
        lang: 'terminal',
        src: `(.venv) $ python -m pip install flask
Collecting flask
  Downloading flask-3.1.3-py3-none-any.whl
Installing collected packages: ... flask
Successfully installed flask-3.1.3 ...
(.venv) $ flask --version
Python 3.13.2
Flask 3.1.3
Werkzeug 3.1.3`,
        notes: {
          1: ['Runs pip (as a module, with `-m pip`) and asks it to **install** the package named `flask`.', '`python -m pip` guarantees the install goes into the Python that is active right now, which is the one inside `.venv`. Flask also pulls in the packages it needs (Werkzeug, Jinja2, and a few more), so you will see several names scroll by.'],
          2: ['Output from pip: it is looking Flask up on the Python package index ([[PyPI|pypi]]).', 'Reading this output is optional. What matters is that the last line says "Successfully installed".'],
          3: ['Output from pip: it is downloading Flask.', 'Package files are small, so this usually takes a few seconds.'],
          4: ['Output from pip: it is unpacking everything it downloaded.', 'The `...` stands in for the helper packages, which vary a little between versions.'],
          5: ['Output from pip: success message listing what was installed.', 'If you see a red error instead, check that `(.venv)` is in your prompt and that you are connected to the internet. Lesson 1.7 lists the usual fixes.'],
          6: ['Runs the `flask` command that the installation added to your toolbox, with the `--version` [[flag]].', '`--version` asks any command-line tool "which version of yourself are you?". It is the quickest way to prove Flask is installed and visible.'],
          7: ['Output: the version of Python that is running.', 'Confirms which Python Flask is using. It should match the one inside `.venv`.'],
          8: ['Output: the version of Flask.', 'Flask 3.1 is the version this course uses. A slightly newer 3.1.x is fine.'],
          9: ['Output: the version of Werkzeug, the toolkit underneath Flask.', 'You did not install it on purpose. pip fetched it automatically because Flask needs it.']
        }
      }
    },
    {
      h: 'What a Flask project looks like on disk',
      md: `A Flask project is an ordinary folder. Here is the layout you will grow throughout Module 4. Do not worry about the folders that do not exist yet; each one arrives in its own lesson.

\`\`\`text
my-first-flask/
├── .venv/            ← the private toolbox (created by python -m venv; never share it)
├── app.py            ← your Flask app: the routes and view functions  (this lesson)
├── templates/        ← HTML templates that Python fills in           (lesson 4.4)
│   └── index.html
└── static/           ← CSS, images, and other fixed files            (lesson 4.5)
    └── style.css
\`\`\`

- **\`app.py\`** is where your Flask code lives. Using the name \`app.py\` is a convention that lets Flask find your app without extra instructions.
- **\`templates/\`** is a folder with exactly this name. Flask looks for your HTML templates there and nowhere else, so spelling matters.
- **\`static/\`** is also a name Flask knows. Files here are sent to the browser as they are.
- **\`.venv/\`** is private to your computer. If you share your project with [[Git|git]], list \`.venv/\` in a [[.gitignore|gitignore]] file.

In this lesson your whole project is one file, \`app.py\`. That is all the next code needs.`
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
    return "<h1>Hello from Flask!</h1>"`,
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: 'Hello from Flask!' } }
    ],
    notes: {
      1: ['Brings the `Flask` class (a blueprint for web apps) out of the Flask [[package]].', 'Flask is not built into Python. You installed it into your `.venv`, and `import` makes it available in this file.'],
      3: ['Creates your web app and stores it in a variable named `app`.', 'This one object is the "kitchen": listening, routing, and building responses are all attached to it. `__name__` tells Flask where this file lives; lesson 4.2 explains it.'],
      6: ['Registers a [[route]]: "when someone asks for the path `/`, run the function directly below".', 'The line starting with `@` is a [[decorator|decorator]]. It is how you attach a URL to a function, and you will write one for every page.'],
      7: ['Defines the [[view function|view function]] named `home`.', 'This is your recipe. Flask calls it each time a browser requests `/`.'],
      8: ['Returns a string of HTML. Flask turns that string into the response body.', 'Whatever a view function returns is what the visitor receives. A plain string is the simplest thing it can return.']
    }
  },
  walkthrough: `Here is what the Flask "kitchen" does when you visit this app. (The practice lab below does all of these steps for real; you can watch them in the server log.)

1. **Start-up.** Python runs \`app.py\` from the top. Line 1 imports \`Flask\`, line 3 creates the \`app\`, and lines 6 to 8 register one [[route]]: the path \`/\` belongs to the function \`home\`. Something then has to start the server so it listens for visitors. In the practice lab, the **Run app** button does that. On your own computer, you run a command such as \`flask --app app run --debug\`, which lesson 4.2 explains line by line.
2. **A request arrives.** You type the address into the browser. The browser sends \`GET /\` to your app.
3. **Flask reads and parses it.** Flask turns the raw text into a request object: method \`GET\`, path \`/\`.
4. **Flask matches the route.** It compares the path \`/\` with its list of routes and finds the one you registered.
5. **Flask calls your view function.** \`home()\` runs. It has no work to do except return a string.
6. **Flask builds the response.** It wraps the string in a response with status \`200 OK\` and \`Content-Type: text/html\`.
7. **The browser draws the page.** It receives the HTML and shows a big heading.

Five lines of Python, and you have written the server side of the conversation from Module 3.`,
  output: `The practice browser shows a large heading:

Hello from Flask!

Server log:
 * Running on http://127.0.0.1:5000 (inside your browser)
GET /  →  200 OK`,
  mistakes: [
    {
      title: 'No module named \'flask\' (not installed, or the virtual environment is not active)',
      md: 'This is the most common first-day Flask message. Python looked for a package named `flask` and could not find it. There are two usual causes: you never ran `python -m pip install flask`, or you installed it into `.venv` but then opened a new terminal without activating `.venv` again.',
      code: {
        lang: 'terminal',
        src: `$ python app.py`
      },
      error: `Traceback (most recent call last):
  File "app.py", line 1, in <module>
    from flask import Flask
ModuleNotFoundError: No module named 'flask'`,
      fix: 'Look at your prompt. If `(.venv)` is missing, activate the environment again (`.venv\\Scripts\\Activate.ps1` on Windows PowerShell, `source .venv/bin/activate` on macOS and Linux). Then run `python -m pip install flask`, and check with `flask --version`. Each new terminal window needs activating again.',
      fixed: {
        lang: 'terminal',
        src: `$ source .venv/bin/activate
(.venv) $ python -m pip install flask
(.venv) $ flask --version`
      }
    },
    {
      title: 'Naming your own file flask.py',
      md: 'If your file is called `flask.py`, then `from flask import Flask` finds *your file* instead of the real package. Python imports itself, and Flask is not in it.',
      code: {
        lang: 'terminal',
        src: `$ python flask.py`
      },
      error: `Traceback (most recent call last):
  File "C:\\Users\\sam\\my-first-flask\\flask.py", line 1, in <module>
    from flask import Flask
  File "C:\\Users\\sam\\my-first-flask\\flask.py", line 1, in <module>
    from flask import Flask
ImportError: cannot import name 'Flask' from 'flask' (consider renaming 'C:\\Users\\sam\\my-first-flask\\flask.py' if it has the same name as a library you intended to import)`,
      fix: 'Notice that the traceback shows *your* \`flask.py\` twice: Python imported your file instead of the real package. (On Python 3.12 the last line reads \`cannot import name \'Flask\' from partially initialized module \'flask\' (most likely due to a circular import)\` instead. Newer versions add the helpful "consider renaming" hint.) Rename the file to `app.py`, and delete the folder named `__pycache__` if one appeared. Never name a file after a package you import (`flask.py`, `random.py`, `json.py`).'
    },
    {
      title: 'Forgetting to create the app object',
      md: 'The `@app.route` line uses the name `app`. If the line `app = Flask(__name__)` is missing, Python has never heard of `app`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask


@app.route("/")
def home():
    return "<h1>Hello from Flask!</h1>"`
      },
      error: `Traceback (most recent call last):
  File "app.py", line 4, in <module>
    @app.route("/")
     ^^^
NameError: name 'app' is not defined`,
      fix: 'Create the app object before any route uses it: `app = Flask(__name__)`, placed right after the import.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Hello from Flask!</h1>"`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Hello from Flask!' } }]
      }
    },
    {
      title: 'Writing the route but not the decorator marker (@)',
      md: 'A route is attached by the `@app.route(...)` line, including the `@`. Without it, `app.route("/")` is a call that returns something you throw away, and the function is never registered.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

app.route("/")
def home():
    return "<h1>Hello from Flask!</h1>"`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `(no Python error: the app starts, but the browser shows "404 Not Found: The requested URL was not found on the server." because no route was registered)`,
      fix: 'Put the `@` in front: `@app.route("/")`. The `@` is what attaches the function below to the route.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Hello from Flask!</h1>"`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Hello' } }]
      }
    }
  ],
  project: {
    title: 'A personal homepage with two pages',
    md: `Build a tiny personal website with a **home page** and a **hobbies page** that link to each other.

**The plan.**
1. One [[route]] and one [[view function|view function]] per page: \`/\` and \`/hobbies\`.
2. Each function returns a string of HTML.
3. Each page contains a link (an \`<a href="...">\` from lesson 3.2) to the other page, so you can click back and forth.

**Something new.** The \`return\` statements use parentheses with several strings stacked on separate lines. Python glues neighboring strings together into one, which keeps long HTML readable. Use your own name and hobbies when you try it.

Project folder:

\`\`\`text
homepage/
├── .venv/
└── app.py
\`\`\``,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return (
        "<h1>Hi, I'm Samira</h1>"
        "<p>I am learning Python to build web apps.</p>"
        '<p><a href="/hobbies">See my hobbies</a></p>'
    )


@app.route("/hobbies")
def hobbies():
    return (
        "<h1>My hobbies</h1>"
        "<ul><li>Baking bread</li><li>Hiking</li><li>Python puzzles</li></ul>"
        '<p><a href="/">Back to the home page</a></p>'
    )`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Samira', 'href="/hobbies"'] } },
        { method: 'GET', path: '/hobbies', expect: { status: 200, contains: ['My hobbies', 'Baking bread'] } },
        { method: 'GET', path: '/contact', expect: { status: 404 } }
      ],
      notes: {
        1: ['Imports the `Flask` class.', 'Needed once per app file.'],
        3: ['Creates the app object.', 'Every `@app.route` below attaches to it.'],
        6: ['Registers the home page route for the path `/`.', 'The decorator links the URL to the function below.'],
        7: ['Defines the view function for the home page.', 'Flask calls `home()` when someone visits `/`.'],
        8: ['Starts a `return` with an opening parenthesis.', 'The parentheses let the returned text continue over several lines.'],
        9: ['First piece of HTML: a heading.', 'Python glues this string to the ones below it into one string.'],
        10: ['Second piece: a paragraph.', 'Becomes part of the same page.'],
        11: ['Third piece: a link to `/hobbies`, written with single quotes outside so the double quotes inside stay as they are.', 'Clicking it makes the browser send `GET /hobbies`, which matches the second route.'],
        12: ['Closes the parenthesis, ending the `return`.', 'The three strings are now one string of HTML.'],
        15: ['Registers the route for `/hobbies`.', 'A second route is a second decorator with its own function.'],
        16: ['Defines the view function for the hobbies page.', 'Function names must be different from each other (lesson 4.2).'],
        17: ['Starts the `return` for this page.', 'Same pattern as the home page.'],
        18: ['The hobbies heading.', 'Tells the visitor which page they are on.'],
        19: ['An unordered list with three items.', 'Plain HTML from lesson 3.2.'],
        20: ['A link back to the home page `/`.', 'Lets the visitor move in both directions.'],
        21: ['Closes the parenthesis.', 'Ends the `return`.']
      }
    },
    output: `Home page (/): a heading "Hi, I'm Samira", a sentence, and a link "See my hobbies".
Hobbies page (/hobbies): a heading "My hobbies", a bulleted list of three hobbies, and a link "Back to the home page".
Visiting /contact: "404 Not Found", because you have no route for it yet.`
  },
  exercise: {
    md: `Add a third page to the site below: a **contact page** at the path \`/contact\`.

1. Write a new [[view function|view function]] named \`contact\` and attach it with \`@app.route("/contact")\`.
2. It should return a heading \`Contact\`, and a paragraph that says \`Email me at samira@example.com\`.
3. Add a link to \`/contact\` on the home page, so a visitor can find it.

Press **Run app**, then click your new link to test it.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Welcome</h1><p>This site is under construction.</p>"


# Add your contact page below this line
`,
      requests: [{ method: 'GET', path: '/' }]
    },
    hints: [
      'Copy the shape of `home`: a decorator line, a `def` line, and a `return` line. Change the path in `@app.route(...)`, and change the function name to `contact`.',
      'Your `return` should hold HTML such as `"<h1>Contact</h1><p>Email me at samira@example.com</p>"`.',
      'To link to the page from the home page, add `<p><a href="/contact">Contact me</a></p>` inside the string that `home` returns. Use single quotes around the whole string if it contains double quotes.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return (
        "<h1>Welcome</h1>"
        "<p>This site is under construction.</p>"
        '<p><a href="/contact">Contact me</a></p>'
    )


@app.route("/contact")
def contact():
    return "<h1>Contact</h1><p>Email me at samira@example.com</p>"`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'href="/contact"' } },
        { method: 'GET', path: '/contact', expect: { status: 200, contains: ['Contact', 'samira@example.com'] } }
      ]
    },
    solutionMd: 'The new function follows the same recipe as `home`: one decorator that names the URL (`/contact`), one function with a different name (`contact`), and a `return` with the HTML. The home page needed a link, written as an ordinary `<a href="/contact">`, because visitors cannot find a page that nothing links to. Notice that nothing else changed: adding a page never means editing the other routes.'
  },
  quiz: [
    {
      q: 'What is the main job of a web framework like Flask?',
      answer: 1,
      options: [
        ['To replace HTML so you never write it', 'No. You still write HTML (or templates). A framework handles the web plumbing, not the page content.'],
        ['To handle the repeated web-server work (listening, parsing requests, matching URLs, building responses) so you write only your own page-building code', 'Yes. That is the kitchen that is already built.'],
        ['To make your computer connect to the internet', 'No. Your connection is separate. Flask runs on a computer whether or not it is online.'],
        ['To turn Python into JavaScript for the browser', 'No. Flask runs Python on the server. The browser never sees your Python.']
      ]
    },
    {
      q: 'Which of these is still YOUR job when you use Flask?',
      answer: 2,
      options: [
        ['Reading the raw text of each HTTP request', 'Flask does that for you.'],
        ['Matching each URL to the right function', 'Flask does that too, using the routes you registered.'],
        ['Writing the view functions that build each page', 'Correct. Flask calls them, but you write what each page says.'],
        ['Adding the correct status line and headers to every response', 'Flask adds these automatically (for example 200 OK).']
      ]
    },
    {
      q: 'Which is a good reason Flask suits beginners?',
      answer: 0,
      options: [
        ['It is small and explicit: a working app is five lines, and you can point to the line responsible for each behavior', 'Yes. Little to memorize, and nothing happens by magic.'],
        ['It writes your whole app for you after you answer a few questions', 'No. Flask does not generate your app.'],
        ['It is the only Python web framework', 'No. Django and FastAPI are popular alternatives.'],
        ['It does not need Python to be installed', 'No. Flask is a Python package, so it needs Python (and a virtual environment is a good idea).']
      ]
    },
    {
      q: 'You run `python app.py` and see `ModuleNotFoundError: No module named \'flask\'`. What should you check first?',
      answer: 3,
      options: [
        ['Whether your HTML is valid', 'This error comes before any HTML is involved.'],
        ['Whether your browser is up to date', 'The error is from Python in the terminal, not the browser.'],
        ['Whether the file is named flask.py', 'That causes a different error (`cannot import name \'Flask\'`).'],
        ['Whether `(.venv)` is in your prompt, and whether you ran `python -m pip install flask` inside it', 'Yes. The usual cause is an inactive virtual environment or a missing install.']
      ]
    }
  ],
  recap: [
    'A **web framework** is a ready-built kitchen: it listens, parses requests, matches URLs, and builds responses. You write the **view functions** that decide what each page says.',
    'Flask is small, explicit, and plain Python. Django ("batteries included") and FastAPI (APIs) are other good tools, and Module 8 compares all three.',
    'Set up each project the same way: make a folder, `python -m venv .venv`, activate it, `python -m pip install flask`, and check with `flask --version`.',
    'The smallest Flask app is five lines: import `Flask`, create `app = Flask(__name__)`, then attach a function to a path with `@app.route("/")` and `return` some HTML.',
    'A Flask project is an ordinary folder: `app.py`, plus `templates/` and `static/` folders (with exactly those names) that arrive in later lessons.'
  ]
};
