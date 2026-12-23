/* Module 8, lesson 1: FastAPI and Django. One small app is built three times: Flask, FastAPI, Django. */
window.LESSONS = window.LESSONS || {};

// The diagram of this lesson. js/diagrams.js is loaded before the lessons (tools/check.py loads no diagrams).
if (window.Diagrams) {
  window.Diagrams['framework-boxes'] = () => {
    const rows = ['Routes and responses', 'HTML templates', 'Checks incoming data', 'API docs page', 'Database', 'Users and login', 'Admin pages'];
    const cols = [
      { name: 'Flask', has: [1, 1, 0, 0, 0, 0, 0] },
      { name: 'FastAPI', has: [1, 1, 1, 1, 0, 0, 0] },
      { name: 'Django', has: [1, 1, 1, 0, 1, 1, 1] }
    ];
    const text = (x, y, s, cls = 'dg-text') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${s}</text>`;
    const column = (c, i) => {
      const x = 20 + i * 245;
      return text(x + 115, 24, c.name) + rows.map((r, n) => {
        const y = 38 + n * 38;
        return `<rect x="${x}" y="${y}" width="230" height="30" rx="8" class="${c.has[n] ? 'dg-hl' : 'dg-dash'}"${c.has[n] ? '' : ' fill="none"'}/>` +
          text(x + 115, y + 20, c.has[n] ? r : r + ': you add it', 'dg-small');
      }).join('');
    };
    return {
      alt: 'Three columns that show what is in the box, as installed in this lesson. Flask: routes and responses, and HTML templates. You add checks for incoming data, an API docs page, a database, users and login, and admin pages. FastAPI: routes and responses, HTML templates, checks for incoming data, and an API docs page. You add a database, users and login, and admin pages. Django: routes and responses, HTML templates, checks for incoming data, a database layer, users and login, and admin pages. You add an API docs page.',
      caption: 'What is in the box when you install each framework as in this lesson. Filled: included. Dashed: you add it yourself, usually with an extra package, **if your app needs it at all**.',
      svg: `<svg viewBox="0 0 760 312" role="img" aria-label="What is in the box">${cols.map(column).join('')}</svg>`
    };
  };
}

window.LESSONS['m8-1'] = {
  id: 'm8-1',
  minutes: 95,
  goal: [
    'look at a small [[FastAPI|fastapi]] app and a small [[Django|django]] app, and point at the parts you already know from [[Flask|flask]]',
    'read a [[type hint]], and explain how FastAPI uses it to refuse bad data',
    'start a FastAPI app on your own computer and try it from its automatic docs page',
    'create a Django project, and say what you get in return for its extra files',
    'pick a framework for a given project, and give your reason in one sentence'
  ],
  analogy: {
    icon: '🍽️',
    md: `In lesson [4.1](#/lesson/m4-1), a web framework was a **kitchen that is already built**. You bring the recipes. Now you visit two more kitchens.

- **Flask** is a small, tidy kitchen: a stove, a sink, and a lot of free wall. You hang up the tools you want, when you want them.
- **FastAPI** is a kitchen for **orders that come in on paper slips**. A clerk stands at the hatch and checks every slip before the cook sees it. "How many portions? You wrote *many*. I need a number." The clerk also keeps a printed menu up to date, so other businesses know exactly how to order.
- **Django** is a **complete restaurant**: kitchen, storage room, staff list, and an office where the manager changes the menu. It comes with a floor plan, and things work best when you follow it.

Now the important part: **you can already cook.** Heat, timing, and clean hands are the same in every kitchen. On your first day in a new one, you ask only one question: *where do they keep the pans?* This lesson answers that question.`
  },
  explain: `You have built web apps, tested them, and put one on the internet. You did it with Flask, and that was **not** a detour. A web app is a conversation: a [[request]] comes in, some Python runs, a [[response]] goes out. HTTP, [[HTML|html]], [[SQL|sql]], [[JSON|json]], [[status codes|status code]], and [[templates|template]] do not belong to Flask. They work in the same way in every framework.

So you do not start from zero today. You learn **new spellings for ideas you already have**, plus a few things that are really different. This lesson shows both honestly.

It does not end with a winner. The three frameworks have different aims, and good teams use each of them.

### How we compare them fairly

You will see **the same small app three times**. It is a reading list with three jobs:

1. The page \`/\` shows all books in HTML.
2. The address \`/api/books\` gives the same list as JSON.
3. Somebody can **add a book**. The title must not be empty, and the number of pages must be a whole number, 1 or more. **Bad data is refused.**

Jobs 1 and 2 look almost the same in all three. Job 3 shows the character of each framework, so watch that one.

### Which one has what in the box?

The picture below is the short version of the lesson. Do not read it as a score. An empty box is not a fault: if your app has no users, you do not need a login. And a full box is not free: it is more to learn before you start.

### Two ways to do this lesson

- **Best: build along.** The practice area of this course can run only Flask. You run the FastAPI and Django versions on your own computer. Every step is here, and each app needs a handful of small files.
- **Also fine: read along.** All output in this lesson is real. You can read it now and build later, when you need one of the two.

:::note Versions, checked on 22 December 2026
Everything here was run on Windows with Python 3.15 and the newest versions of that day: **Flask 3.1.3**, **FastAPI 0.168.4**, and **Django 6.1.4**. Flask 3.1 needs Python 3.9 or newer, this FastAPI needs 3.11 or newer, and Django 6.1 needs 3.12 or newer. If you use Python 3.12 or newer, as this course asks, all three work. The macOS and Linux commands follow the official documentation. Versions change often, so the official pages are linked at each step.
:::`,
  diagram: 'framework-boxes',
  sections: [
    {
      h: 'Version 1: Flask, the one you know',
      md: `Start with the version that has no surprises. The project folder:

\`\`\`text
reading-list-flask/
├── .venv/
├── app.py
└── templates/
    └── books.html
\`\`\`

**\`templates/books.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Reading list</title>
</head>
<body>
  <h1>Reading list</h1>
  <ul>
    {% for book in books %}
    <li>{{ book.title }} ({{ book.pages }} pages)</li>
    {% endfor %}
  </ul>
</body>
</html>
\`\`\`

Remember this template. You will use **this exact file** in all three apps.

The books are in a plain Python list, not in a database. That keeps the app short, but the list starts again from two books whenever the server restarts. (Lesson [5.4](#/lesson/m5-4) showed how to keep data in Flask.)

Job 3 is done by \`find_problem()\`. It is the same idea as the checking function in lesson [6.3](#/lesson/m6-3): **you** write every rule by hand, one \`if\` at a time.

Run it in the fold-out below the code. Then choose \`POST\`, the address \`/api/books\`, and this JSON body:

\`\`\`json
{"title": "Dune", "pages": "many"}
\`\`\`

Your own rule answers, with status \`400\`:

\`\`\`json
{"error": "The number of pages must be a whole number, 1 or more."}
\`\`\`

On your own computer you start it as always: \`flask --app app run --debug\`.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template, request

app = Flask(__name__)

books = [
    {"id": 1, "title": "Frankenstein", "pages": 280},
    {"id": 2, "title": "The Hobbit", "pages": 310},
]


def find_problem(data):
    """Return a message about the first problem, or None when the data is fine."""
    if not isinstance(data, dict):
        return "Send a JSON object with a title and a number of pages."
    title = data.get("title")
    if not isinstance(title, str) or not title:
        return "The title must be text that is not empty."
    pages = data.get("pages")
    if type(pages) is not int or pages < 1:
        return "The number of pages must be a whole number, 1 or more."
    return None


@app.route("/")
def home():
    return render_template("books.html", books=books)


@app.route("/api/books")
def list_books():
    return books


@app.route("/api/books", methods=["POST"])
def add_book():
    data = request.get_json(silent=True)
    problem = find_problem(data)
    if problem:
        return {"error": problem}, 400
    book = {"id": len(books) + 1, "title": data["title"], "pages": data["pages"]}
    books.append(book)
    return book, 201


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/books.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Reading list</title>
</head>
<body>
  <h1>Reading list</h1>
  <ul>
    {% for book in books %}
    <li>{{ book.title }} ({{ book.pages }} pages)</li>
    {% endfor %}
  </ul>
</body>
</html>`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Frankenstein (280 pages)', 'The Hobbit (310 pages)'] } },
          {
            method: 'GET',
            path: '/api/books',
            expect: { status: 200, json: [{ id: 1, title: 'Frankenstein', pages: 280 }, { id: 2, title: 'The Hobbit', pages: 310 }] }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', pages: 'many' },
            expect: { status: 400, json: { error: 'The number of pages must be a whole number, 1 or more.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', pages: 412 },
            expect: { status: 201, json: { id: 3, title: 'Dune', pages: 412 } }
          },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Dune (412 pages)' } }
        ],
        notes: {
          11: [
            'Your own checking function. It returns a message, or `None` when all is well.',
            'Flask reads the JSON for you, but it does not know your rules. You write them.'
          ],
          13: ['Is the JSON an object, so a Python dictionary?', 'A caller could also send a list, a number, or no JSON at all.'],
          16: ['Is the title text, and is it not empty?', 'Rule 1 of the app.'],
          19: [
            'Is it a whole number, and is it at least 1?',
            '`type(...) is not int` also refuses `true` and `false`. With `isinstance()` they would pass, because Python counts them as whole numbers.'
          ],
          26: ['Job 1: the page.', 'Jinja fills in the template with your list.'],
          31: ['Job 2: the same list as JSON.', 'Flask turns a list or a dictionary into JSON for you.'],
          36: [
            'Reads the JSON body. With `silent=True` you get `None` for broken JSON.',
            'The check in `find_problem()` then gives a friendly answer.'
          ],
          39: ['Refuses the data, with the reason.', 'The number after the comma is the status code.'],
          42: ['Sends the new book back with `201 Created`.', 'The caller learns which `id` the book got.']
        }
      }
    },
    {
      h: 'The one new piece of Python: type hints',
      md: `Before you read FastAPI code, you need one small piece of Python that this course has not used yet. A **[[type hint]]** is a note in your code that says which [[type|data type]] a value should have. You write a colon and the type after the name:

- \`number: int\` means "\`number\` should be a whole number".
- \`-> int\` after the brackets means "this function gives back a whole number".
- \`title: str\` inside a [[class]] means "each object has a \`title\`, and it should be text".

Here is the surprising part: **Python itself does not check them.** Run this and look at the second result.`,
      code: {
        lang: 'python',
        file: 'hints.py',
        run: true,
        src: `def double(number: int) -> int:
    return number * 2


print(double(21))
print(double("ha"))`,
        output: `42
haha`,
        notes: {
          1: [
            'Defines a function with two hints: `number` should be an `int`, and the result is an `int`.',
            'A reader, and your code editor, now know what the function expects.'
          ],
          2: ['Doubles the value.', 'The hints change nothing about how this line runs.'],
          5: ['Calls it with a whole number, as the hint asks.', 'Prints `42`.'],
          6: [
            'Calls it with **text**, against the hint. There is no error.',
            'Python ignores the hint, and text times 2 is the text twice. A hint is a note, not a guard.'
          ]
        }
      }
    },
    {
      h: 'So why write a hint that nobody checks?',
      md: `Because **other programs can read it**. VS Code reads your hints to suggest names while you type and to warn you about mix-ups. And a framework can read them when your app starts, and then act on them.

FastAPI does exactly that. You write \`pages: int\` once, and FastAPI uses that single note three times:

1. It **checks** the data that arrives.
2. It **converts** it to the right Python type.
3. It **describes** it on a docs page for the people who call your API.

That is the main idea of FastAPI. Everything in the next part follows from it.

:::tip You may use hints in Flask, too
Type hints belong to Python, not to FastAPI. Many people write them in every project, because they make code easier to read. Flask ignores them.
:::`
    },
    {
      h: 'Version 2: FastAPI, set up the project',
      md: 'Make a **new folder with its own virtual environment**, next to your other projects. One project, one `.venv` (lesson [1.5](#/lesson/m1-5)). Pick your tab.',
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam> mkdir reading-list-fastapi
PS C:\\Users\\sam> cd reading-list-fastapi
PS C:\\Users\\sam\\reading-list-fastapi> python -m venv .venv
PS C:\\Users\\sam\\reading-list-fastapi> .venv\\Scripts\\Activate.ps1
(.venv) PS C:\\Users\\sam\\reading-list-fastapi> python -m pip install "fastapi[standard]"
(.venv) PS C:\\Users\\sam\\reading-list-fastapi> mkdir templates
\`\`\``
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ mkdir reading-list-fastapi
$ cd reading-list-fastapi
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install "fastapi[standard]"
(.venv) $ mkdir templates
\`\`\``
        }
      ]
    },
    {
      h: 'What you installed, and the folder',
      md: `- The part in square brackets, **\`[standard]\`**, means "and the usual extras". Here they include the \`fastapi\` command, a [[server]] called [[Uvicorn|uvicorn]], and [[Jinja2|jinja2]]. **Keep the quotation marks**: in some terminals, square brackets have a special meaning.
- pip installs about sixty packages. That is normal. FastAPI stands on the work of others, as Flask stands on Werkzeug and Jinja.

FastAPI's own documentation now shows a newer tool named \`uv\` first. It does the job of \`venv\` and \`pip\` in one. You do not need it: the [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) also describes the \`pip\` way, and you know that one.

Now create two files:

\`\`\`text
reading-list-fastapi/
├── .venv/
├── main.py              <- the app
└── templates/
    └── books.html       <- the same file as in the Flask version
\`\`\`

- **\`templates/books.html\`**: copy it from Version 1. **Do not change a single letter.** FastAPI can use Jinja templates as well.
- **\`main.py\`**: the code in the next part. The name \`main.py\` is a habit in the FastAPI world, as \`app.py\` is in Flask.`
    },
    {
      h: 'FastAPI: read the code',
      md: `Before you look at the notes, try to **find these five things** yourself: the app object, the three routes, the template, the JSON answer, and the status code \`201\`. You know all of them.

Then look at what is new: the class \`NewBook\`. It inherits from \`BaseModel\`, which comes from a package named **[[Pydantic|pydantic]]**. Such a class is called a **Pydantic model**. It describes what good data looks like. It is **not** a database table, although it looks a little like the models from lesson [5.4](#/lesson/m5-4). Nothing is saved.

Two names you will meet in the FastAPI documentation:

- A **[[path operation]]** is one address plus one HTTP method, such as \`POST /api/books\`. You called that a [[route]].
- A **path operation function** is the function below it. You called that a [[view function]].`,
      code: {
        lang: 'python',
        file: 'main.py',
        src: `from fastapi import FastAPI, Request
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

app = FastAPI()
templates = Jinja2Templates(directory="templates")

books = [
    {"id": 1, "title": "Frankenstein", "pages": 280},
    {"id": 2, "title": "The Hobbit", "pages": 310},
]


class NewBook(BaseModel):
    title: str = Field(min_length=1)
    pages: int = Field(ge=1)


@app.get("/")
def home(request: Request):
    return templates.TemplateResponse(request, "books.html", {"books": books})


@app.get("/api/books")
def list_books():
    return books


@app.post("/api/books", status_code=201)
def add_book(new_book: NewBook):
    book = {"id": len(books) + 1, "title": new_book.title, "pages": new_book.pages}
    books.append(book)
    return book`,
        test: false,
        notes: {
          1: [
            'Brings in the `FastAPI` class, and `Request` for the page with the template.',
            'The same kind of first line as `from flask import Flask, ...`.'
          ],
          2: [
            'Brings in the helper for Jinja templates.',
            'FastAPI is made for APIs first, so templates are an extra that you ask for.'
          ],
          3: ['Brings in the two tools that describe data.', 'They come from Pydantic, which was installed together with FastAPI.'],
          5: ['Creates the app object.', 'In Flask: `app = Flask(__name__)`.'],
          6: ['Says where the templates are.', 'Flask finds the `templates` folder by itself. Here you name it.'],
          8: ['The list of books: a plain Python list again.', 'Nothing new. It is forgotten when the server restarts.'],
          9: ['The first book.', 'An ordinary dictionary.'],
          10: ['The second book.', 'An ordinary dictionary.'],
          11: ['Ends the list.', 'It closes the square bracket.'],
          14: [
            'Describes what a caller must send to add a book.',
            '`BaseModel` gives the class its power: it checks the data that goes in.'
          ],
          15: ['There must be a `title`. It must be text with at least 1 character.', 'This line replaces your `if` for the title.'],
          16: [
            'There must be a `pages`. It must be a whole number. `ge=1` means "**g**reater than or **e**qual to 1".',
            'This line replaces your `if` for the pages.'
          ],
          19: [
            'A route for `GET /`.',
            'The method is part of the name: `.get`, `.post`, `.patch`, `.delete`. (Flask has `@app.get` and `@app.post` as well.)'
          ],
          20: [
            'The function for the page. It asks for the request with a type hint.',
            'In Flask you import `request`. In FastAPI you write down what you need, and the framework hands it to you.'
          ],
          21: [
            'Fills in the template and sends the page.',
            'In Flask: `render_template("books.html", books=books)`. The same work, but the values travel in a dictionary.'
          ],
          24: ['A route for `GET /api/books`.', 'The same address as in the Flask version.'],
          25: ['The function for the list.', 'It needs nothing from the request, so it has no parameters.'],
          26: ['Returns the list.', 'FastAPI turns it into JSON, as Flask does.'],
          29: [
            'A route for `POST /api/books`. When all goes well, the status is `201`.',
            'In Flask you wrote the number after the `return` value. Here it stands in the decorator.'
          ],
          30: [
            'Asks for a `NewBook`. **This hint starts the check.**',
            'FastAPI reads the JSON body, compares it with the class, and calls your function only when everything fits.'
          ],
          31: ['Builds the new book from checked data.', 'You write `new_book.title` with a dot, because `new_book` is an object.'],
          32: ['Adds it to the list.', 'The same line as in Flask.'],
          33: ['Sends the new book back.', 'It becomes JSON.']
        }
      }
    },
    {
      h: 'FastAPI: run it, and send it bad data',
      md: `With \`(.venv)\` in your prompt, inside the project folder:

\`\`\`terminal
(.venv) $ fastapi dev
\`\`\`

\`dev\` means "development": the server restarts when you save a file, as with Flask's \`--debug\`. This is the important part of the output:

\`\`\`text
 🐍 Using import string: main:app (auto-discovered, use --verbose to learn more)

 🌐 Server started at http://127.0.0.1:8000
    Documentation at http://127.0.0.1:8000/docs
\`\`\`

You know \`main:app\` from lesson [7.5](#/lesson/m7-5): the file \`main.py\`, and in it the object \`app\`. The [[port]] is **8000**, not 5000. Stop the server with Ctrl+C.

Open \`http://127.0.0.1:8000\`. You see your page. Open \`http://127.0.0.1:8000/api/books\`. You see your JSON.

### The page you did not write

Now open **\`http://127.0.0.1:8000/docs\`**. FastAPI has read your routes and your hints, and it built a page from them. It lists every address, what to send, and what comes back. You can even use the API from there:

1. Click the green line **POST /api/books**.
2. Click **Try it out**. The box with the JSON is now open for typing.
3. Replace the text in the box with \`{"title": "Dune", "pages": "many"}\`.
4. Click **Execute**, and scroll down to **Server response**.

(Your browser loads the look of this page from the internet, so you need to be online.)

The answer is the status **422** and this body:

\`\`\`json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": ["body", "pages"],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "many"
    }
  ]
}
\`\`\`

Your function \`add_book()\` **never ran**. FastAPI refused the data at the door. Read the answer like a [[traceback]], one clue at a time:

- **\`loc\`** is the location: in the \`body\`, the field \`pages\`.
- **\`msg\`** says what was expected.
- **\`input\`** is what the caller sent.

The full name of the status is **[[422 Unprocessable Content|422 unprocessable content]]**. It means: "This is correct JSON, but the values in it do not fit." You sent \`400\` in your Flask apps for the same situation. Both begin with 4, so both say "the caller must change something". FastAPI chose the more exact number.

Now try \`{"title": "", "pages": 0}\`. The list in \`detail\` has **two** entries this time, one for each problem. Your Flask function stopped at the first one.

### One honest surprise

Send \`{"title": "Dune", "pages": "412"}\`, with the number in quotation marks. Your Flask version refuses it. FastAPI **accepts** it and turns the text \`"412"\` into the number \`412\`. Pydantic converts a value when the meaning is clear. Often that is handy. If you do not want it, Pydantic has a [strict mode](https://docs.pydantic.dev/latest/concepts/strict_mode/). It shows a general rule: when a tool does a job for you, find out **how** it does it.`
    },
    {
      h: 'async and ASGI, in a few sentences',
      md: `Most FastAPI examples on the internet write \`async def\` where you wrote \`def\`. You met \`async\` in JavaScript (lesson [3.4](#/lesson/m3-4)), and the idea is the same in Python. While a function **waits**, for example for an answer from another website, the program can work on another request. It helps with waiting. It does **not** make a calculation faster.

**You do not need it to use FastAPI.** Plain \`def\` works, and FastAPI's own [page about async](https://fastapi.tiangolo.com/async/) recommends plain \`def\` when you do not know which one to choose. There is even a trap: slow, ordinary code inside an \`async def\` function makes **all** other visitors wait. So stay with \`def\` until you have a reason.

And **[[ASGI|asgi]]**? In lesson [7.5](#/lesson/m7-5), [[WSGI|wsgi]] was the agreement between a web server and a Python app. ASGI is its younger relative, which also covers \`async\` code. FastAPI follows ASGI, so it runs on an ASGI server such as Uvicorn, not on Waitress. Flask follows WSGI. Django can use either.`
    },
    {
      h: 'Version 3: Django, let it build the project',
      md: 'Django is different from the first minute. You do not start with an empty file. **Django writes the project for you**, and you fill in the gaps. Stop the FastAPI server first (Ctrl+C), because Django uses port 8000 as well.',
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam> mkdir reading-list-django
PS C:\\Users\\sam> cd reading-list-django
PS C:\\Users\\sam\\reading-list-django> python -m venv .venv
PS C:\\Users\\sam\\reading-list-django> .venv\\Scripts\\Activate.ps1
(.venv) PS C:\\Users\\sam\\reading-list-django> python -m pip install django
(.venv) PS C:\\Users\\sam\\reading-list-django> django-admin startproject config .
(.venv) PS C:\\Users\\sam\\reading-list-django> python manage.py startapp books
\`\`\``
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ mkdir reading-list-django
$ cd reading-list-django
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install django
(.venv) $ django-admin startproject config .
(.venv) $ python manage.py startapp books
\`\`\``
        }
      ]
    },
    {
      h: 'Django: what all those files are for',
      md: `The last two commands print nothing. No news is good news. Here is what they mean:

- **\`django-admin startproject config .\`** creates a **[[project|django project]]**: the settings for the whole website. \`config\` is a name of our choice for the settings folder. **Do not forget the dot at the end.** It means "here, in this folder". Without it, Django makes one more folder around everything.
- **\`python manage.py startapp books\`** creates an **[[app|django app]]**. Careful: in Django, "app" is a word for **one part of the website**. A big site could have the apps \`books\`, \`members\`, and \`events\`.

Your folder now looks like this. You will touch only the files with an arrow.

\`\`\`text
reading-list-django/
├── .venv/
├── manage.py              the command tool of this project
├── config/                the settings of the whole site
│   ├── __init__.py
│   ├── settings.py        <- add one line
│   ├── urls.py            <- the list of addresses
│   ├── asgi.py            the door for an ASGI server
│   └── wsgi.py            the door for a WSGI server
└── books/                 your app
    ├── __init__.py
    ├── admin.py           <- what the admin pages show
    ├── apps.py            the name of the app
    ├── models.py          <- the database tables
    ├── tests.py           a place for tests
    ├── views.py           <- the view functions
    ├── migrations/        changes to the database, step by step
    │   └── __init__.py
    └── templates/         <- create this folder yourself
        └── books.html     <- the same template once more
\`\`\`

That looks like a lot for a list of two books. It is. In a large project it is a gift: a person who knows Django finds the models in \`models.py\` and the addresses in \`urls.py\`, in **every** Django project in the world. Flask gives you freedom, Django gives you a floor plan.

Now create the folder \`templates\` inside \`books\`, and copy your \`books.html\` into it. It works **without a change**, for the third time. Django has its own template language, but \`{% for %}\` and \`{{ book.title }}\` look the same as in Jinja. (Other details differ. For example, Django fills in a link with \`{% url %}\`, not with \`url_for()\`.)`
    },
    {
      h: 'Django: describe the data',
      md: `**First, tell the project about your app.** Open \`config/settings.py\` and find the list \`INSTALLED_APPS\`. Add the last line, \`'books',\`:

\`\`\`python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'books',
]
\`\`\`

Leave everything else in the file as it is. (This is the one file that we do not show in full. It is about 130 lines long, and yours contains a secret key that belongs only to you.)

Look at the first two names in the list: \`admin\` and \`auth\`. Those are the admin pages, and the user accounts with login. They are already switched on. **This is what people mean by "[[batteries included]]".**

**Then tell the admin pages about your books.** Replace the content of \`books/admin.py\`:

\`\`\`python
from django.contrib import admin

from books.models import Book

admin.site.register(Book)
\`\`\`

The last line says: "Make pages where the staff can manage books."

**And here is the model**, in \`books/models.py\`. You have written such [[models|model]] in lesson [5.4](#/lesson/m5-4). One class is one table, and one line is one column. Replace the content of the file with this code.`,
      code: {
        lang: 'python',
        file: 'books/models.py',
        src: `from django.core.validators import MinValueValidator
from django.db import models


class Book(models.Model):
    title = models.CharField(max_length=100)
    pages = models.IntegerField(validators=[MinValueValidator(1)])

    def __str__(self):
        return self.title`,
        test: false,
        notes: {
          1: [
            'Brings in a ready-made rule: "not smaller than ...".',
            'Django has many such validators, for example for email addresses.'
          ],
          2: [
            'Brings in Django\'s own database tools.',
            'With Flask you installed Flask-SQLAlchemy for this. Django has its own [[ORM|orm]] in the box.'
          ],
          5: ['One class is one table.', 'In Flask-SQLAlchemy: `class Book(db.Model)`. Django adds the `id` column by itself.'],
          6: [
            'A column for text, at most 100 characters.',
            'In Flask-SQLAlchemy: `db.Column(db.String(100), nullable=False)`. In Django, "must not be empty" is the normal case.'
          ],
          7: [
            'A column for a whole number, with the rule "at least 1".',
            'The rule stands next to the data. Django\'s forms and admin pages will use it.'
          ],
          9: ['How a book is shown as text.', 'The admin pages use it in their list. Without it you would see `Book object (1)`.'],
          10: ['Shows the title.', 'So a person can tell the books apart.']
        }
      }
    },
    {
      h: 'Django: the view functions and the addresses',
      md: `In Flask and FastAPI, the address stands directly above the function. Django keeps them apart: the functions are in one file, and the **list of addresses** is in another one.

Replace the content of \`config/urls.py\`:

\`\`\`python
from django.contrib import admin
from django.urls import path

from books import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", views.home),
    path("api/books", views.list_books),
]
\`\`\`

Each \`path(...)\` connects an address with a function. **There is no slash at the front**: \`""\` is the home page, and \`"api/books"\` is \`/api/books\`. The first line of the list was already there. It switches on the admin pages.

(In larger projects, each app has its own \`urls.py\`, and Django addresses often end with a slash. We keep one list and the same addresses as before, so you can compare.)

And this is \`books/views.py\`. Django calls these functions **views**. Replace the content of the file.`,
      code: {
        lang: 'python',
        file: 'books/views.py',
        src: `from django.http import JsonResponse
from django.shortcuts import render

from books.models import Book


def home(request):
    return render(request, "books.html", {"books": Book.objects.all()})


def list_books(request):
    books = list(Book.objects.values("id", "title", "pages"))
    return JsonResponse(books, safe=False)`,
        test: false,
        notes: {
          1: ['Brings in the tool for JSON answers.', 'Django does not turn a returned list into JSON by itself. You say so.'],
          2: ['Brings in the tool for templates.', 'In Flask: `from flask import render_template`.'],
          4: ['Brings in your model.', 'The file `models.py` in the folder `books`.'],
          7: [
            'The view for the home page. **Every Django view gets the request as its first parameter.**',
            'In Flask you import `request`. Here Django hands it to you, even if you do not use it.'
          ],
          8: [
            'Asks the database for all books and fills in the template.',
            'In Flask-SQLAlchemy: `db.session.execute(db.select(Book)).scalars()`.'
          ],
          11: ['The view for the JSON list.', 'The same first parameter again.'],
          12: [
            'Asks for three columns only, and makes a list of dictionaries.',
            'Objects cannot become JSON, but dictionaries can. In lesson 6.3 you wrote `to_dict()` for this.'
          ],
          13: [
            'Sends the list as JSON.',
            'Django expects a dictionary here. `safe=False` says: "I know that this is a list, and I want it."'
          ]
        }
      }
    },
    {
      h: 'Django: create the database, and run it',
      md: `Your model is only Python so far. There is no table yet. Four commands bring everything to life. They are the same on every system. (Three dots stand for lines that we left out.)

The first two are about **[[migrations|migration]]**. In lesson 5.4, \`db.create_all()\` could make new tables, but it could not change old ones. Django has the better tool in the box. When you change a model later, you run the same two commands again, and your data stays.

When you type the password, **nothing appears on the screen**. That is normal. If the password is short or common, Django complains and asks whether you want it anyway. Answer \`n\` and choose a better one.`,
      code: {
        lang: 'terminal',
        src: `(.venv) $ python manage.py makemigrations
Migrations for 'books':
  books\\migrations\\0001_initial.py
    + Create model Book
(.venv) $ python manage.py migrate
Operations to perform:
  Apply all migrations: admin, auth, books, contenttypes, sessions
Running migrations:
  Applying contenttypes.0001_initial... OK
  ...
  Applying books.0001_initial... OK
  Applying sessions.0001_initial... OK
(.venv) $ python manage.py createsuperuser
Username (leave blank to use 'sam'): sam
Email address:
Password:
Password (again):
Superuser created successfully.
(.venv) $ python manage.py runserver
...
System check identified no issues (0 silenced).
...
Django version 6.1.4, using settings 'config.settings'
Starting WSGI development server at http://127.0.0.1:8000/
...`,
        notes: {
          1: [
            'Compares your models with the last known state, and **writes** a migration file: a list of changes.',
            'You can read this file. (On macOS and Linux its path is shown with `/`.) It is a plan, and nothing has happened to the database yet.'
          ],
          5: [
            '**Carries out** all plans that have not been carried out yet, and creates the file `db.sqlite3`.',
            'You see many lines, because Django also creates its own tables for users, sessions, and the admin pages.'
          ],
          13: ['Creates the first user who may do everything.', 'You need this account to log in to the admin pages.'],
          19: [
            'Starts the development server. It restarts when you save a file.',
            'The same job as `flask run --debug` and `fastapi dev`. Stop it with Ctrl+C. (On Windows, Django\'s message names another key, but Ctrl+C works.)'
          ]
        }
      }
    },
    {
      h: 'Django: the part you did not write',
      md: `Open \`http://127.0.0.1:8000\`. You see the heading and an **empty** list. That is correct: a database table starts empty.

Now open **\`http://127.0.0.1:8000/admin/\`** and log in with the account you made. You see a full set of pages for managing the site. Under **Books**, click **Add** and do job 3:

1. Type the title \`Frankenstein\` and \`0\` pages, and click **Save**. Django refuses: *"Please correct the error below."* and *"Ensure this value is greater than or equal to 1."* The rule comes from the one line in your model.
2. Change the number to \`280\` and save. Then add \`The Hobbit\` with \`310\` pages.
3. Open the home page again. Both books are there, and they are still there after a restart. \`/api/books\` shows them as JSON.

Count what you did **not** write: a login page, password rules, a list of books that you can edit and delete, a form, its error messages, and protection against [[CSRF|csrf]]. In Flask you built most of this by hand in lessons [6.2](#/lesson/m6-2) and [7.4](#/lesson/m7-4). That was a good way to understand it. Django is a good way to have it on Monday morning.

:::note Two honest limits
- The admin pages are for **trusted staff**, not for visitors. Django's documentation [says so itself](https://docs.djangoproject.com/en/6.1/ref/contrib/admin/). Your visitors get pages that you write.
- The rule "at least 1" is checked by forms and by the admin pages. If your **own code** calls \`Book(title="Zero", pages=0).save()\`, Django saves it without a word. Data from outside must go through a form or a check.
:::

:::note Can somebody add a book with a POST request, as in the other two?
Not yet. We left it out on purpose. Django developers usually build JSON APIs with an extra package, such as [Django REST framework](https://www.django-rest-framework.org/) or [Django Ninja](https://django-ninja.dev/). The second one uses type hints and Pydantic, so it will remind you of FastAPI.
:::`
    },
    {
      h: 'Before any of the three goes public',
      md: `These are practice apps. The rules of lessons [7.4](#/lesson/m7-4) and [7.5](#/lesson/m7-5) hold for every framework. Only the places differ.

**Django** writes a secret key into \`config/settings.py\` when it creates the project, and it turns debug mode on. The file warns you in capital letters. For a public site, these three settings must change:

\`\`\`python
import os

SECRET_KEY = os.environ["SECRET_KEY"]

DEBUG = False

ALLOWED_HOSTS = ["reading-list.example.com"]
\`\`\`

- **\`os.environ["SECRET_KEY"]\`** with square brackets stops the app with a \`KeyError\` when the variable is missing. That is the same safety check as in your Flask apps.
- **\`DEBUG = False\`** hides your code from visitors.
- **\`ALLOWED_HOSTS\`** lists the names under which your site may answer. Put your own address there.

If your key has already been pushed to GitHub, treat it as known to everybody, and make a new one. Also add \`*.sqlite3\` to your \`.gitignore\`: Django's database file is called \`db.sqlite3\`, and the pattern \`*.db\` from lesson [7.3](#/lesson/m7-3) does not cover it. The command \`python manage.py check --deploy\` lists more settings to look at, and Django has a [deployment checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/).

**FastAPI** has no secret key at the start, because it has no sessions until you add them. But your API has **no login**: everybody who reaches it can add books, and everybody can read \`/docs\`. At home, use \`fastapi dev\`. The related command \`fastapi run\` is made for servers, and it opens the app to your whole network.

FastAPI's version still begins with \`0.\`. Its authors [explain](https://fastapi.tiangolo.com/deployment/versions/) that it is ready for real use, but that a new version may change something you depend on. So write the exact version into \`requirements.txt\`, for example \`fastapi[standard]==0.168.4\`. That is a good habit for every package.`
    },
    {
      h: 'Side by side: one idea, three spellings',
      md: `Keep this table for the day when you open somebody else's project.

| The idea | Flask | FastAPI | Django |
|---|---|---|---|
| Start a project | write \`app.py\` | write \`main.py\` | \`startproject\`, then \`startapp\` |
| Connect an address | \`@app.route("/")\` above the function | \`@app.get("/")\` above the function | \`path("", views.home)\` in \`urls.py\` |
| A number in the address | \`<int:book_id>\` | \`{book_id}\` and the hint \`book_id: int\` | \`<int:book_id>\` |
| Name of the function | view function | path operation function | view |
| Get the request | import \`request\` | write what you need as a parameter | first parameter, \`request\` |
| Show a template | \`render_template(...)\` | \`templates.TemplateResponse(...)\` | \`render(request, ...)\` |
| Answer with JSON | return a list or dictionary | return a list or dictionary | return \`JsonResponse(...)\` |
| Answer "not found" | \`return {...}, 404\` | \`raise HTTPException(...)\` | \`JsonResponse(..., status=404)\` |
| Check incoming data | your own \`if\`s, or Flask-WTF | a Pydantic model | a form, or rules in the model |
| Database | add Flask-SQLAlchemy | add SQLModel or SQLAlchemy | in the box |
| Test without a server | \`app.test_client()\` | \`TestClient(app)\` | \`django.test.Client\` |
| Run at home | \`flask --app app run --debug\` | \`fastapi dev\` | \`python manage.py runserver\` |
| Usual port at home | 5000 | 8000 | 8000 |
| Server for the public | WSGI | ASGI | WSGI or ASGI |

Read the first column from top to bottom. **Those are the ideas you learned in this course.** The other three columns are vocabulary, and vocabulary can be looked up.`
    },
    {
      h: 'How to choose',
      md: `Ask these questions in this order, and stop at the first clear answer.

1. **Is there already a project or a team?** Use what they use. This answer beats all others.
2. **Who are the visitors?** If they are mostly **programs** (a phone app, a JavaScript page, another company), look at FastAPI first.
3. **On day one, do you need accounts, a database, and pages where staff edit content?** Look at Django first.
4. **None of these, or you are not sure?** Take the one you know best. Today that is Flask.

Here is how that works for real projects:

| The project | A sensible first choice | The reason | What would change my mind |
|---|---|---|---|
| A page for a sports club: dates, photos, a contact form | Flask | few pages, no accounts, and you can build it this week | five club members want to edit the pages themselves: Django |
| A weather station that sends numbers to a phone app | FastAPI | the visitors are programs, and bad numbers must be refused | it is one address in a Flask app that already exists: stay with Flask |
| A local news site with editors, categories, and a review step | Django | accounts, permissions, and admin pages are needed at once | hardly anything: this is what Django was made for |
| A form that shows the result of one calculation | Flask | one page and one form | other programs want the result, too: FastAPI |
| A lending system for a small library | Django | many related tables, and staff who work with them every day | a login and staff pages already exist elsewhere, and only an API is missing: FastAPI |
| Your blog from lesson 6.2 | Flask | it works, and you understand every line | you spend your evenings rebuilding things that Django has in the box |

:::why This is a judgment, not a law
Experienced developers disagree about this table. Some start even tiny projects with Django, because they know it by heart. Others run large sites on Flask. Both can be right: **a framework that you know well is often better than a framework that fits a little better on paper.** So do not ask "Which is the best?" Ask "What does *this* project need, and what do I know?"
:::

And if you choose "wrong"? You lose some time, not your knowledge. Your HTML, your CSS, your SQL, your tests, and your understanding of HTTP move with you. You saw it today: the template moved twice and did not notice.`
    },
    {
      h: 'Five things people say, and what is true',
      md: `**"FastAPI is always faster, so it is better."** FastAPI does very well in speed tests. But its own [page about benchmarks](https://fastapi.tiangolo.com/benchmarks/) warns that such tests compare tools that do different amounts of work. Most requests in a small app spend their time waiting for a database or for the network, and no framework removes that. The [Flask documentation](https://flask.palletsprojects.com/en/stable/async-await/) adds that async code is not faster by nature. Choose by what you need. Measure when something is really slow.

**"Flask is only for small apps."** Flask calls itself a *micro* framework, and its [design page](https://flask.palletsprojects.com/en/stable/design/) explains the word: the **core** is small, and it is ready for production use. The same page is honest about the other side. It says that Flask is "not designed for large applications or asynchronous servers", and it leaves the structure to you. So a big Flask app is possible, for example with [blueprints](https://flask.palletsprojects.com/en/stable/blueprints/), which split it into parts. But **you** must keep it tidy.

**"Django is only for big companies."** Django began in the web department of a newspaper in Lawrence, Kansas, where new pages often had to be ready within hours ([Django FAQ](https://docs.djangoproject.com/en/6.1/faq/general/)). It suits one person with a deadline. You edited five files and got a site with a login.

**"FastAPI can only do JSON, and Django can only do pages."** You have seen the opposite: your FastAPI app served an HTML page, and your Django app served JSON. They have strengths, not walls.

**"I should have started with one of the others."** In FastAPI, the checking is done for you. In Django, login and forms are done for you. That is pleasant when you know what they do, and confusing when you do not. You wrote these things by hand once. Now you can judge the tools that do them for you.`
    }
  ],
  code: [
    {
      label: 'Flask',
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)

books = [
    {"id": 1, "title": "Frankenstein", "pages": 280},
    {"id": 2, "title": "The Hobbit", "pages": 310},
]


def find_problem(data):
    """Return a message about the first problem, or None when the data is fine."""
    if not isinstance(data, dict):
        return "Send a JSON object with a title and a number of pages."
    title = data.get("title")
    if not isinstance(title, str) or not title:
        return "The title must be text that is not empty."
    pages = data.get("pages")
    if type(pages) is not int or pages < 1:
        return "The number of pages must be a whole number, 1 or more."
    return None


@app.route("/")
def home():
    return render_template("books.html", books=books)


@app.route("/api/books")
def list_books():
    return books


@app.route("/api/books/<int:book_id>")
def show_book(book_id):
    for book in books:
        if book["id"] == book_id:
            return book
    return {"error": "No book with this number."}, 404


@app.route("/api/books", methods=["POST"])
def add_book():
    data = request.get_json(silent=True)
    problem = find_problem(data)
    if problem:
        return {"error": problem}, 400
    book = {"id": len(books) + 1, "title": data["title"], "pages": data["pages"]}
    books.append(book)
    return book, 201


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/books.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Reading list</title>
</head>
<body>
  <h1>Reading list</h1>
  <ul>
    {% for book in books %}
    <li>{{ book.title }} ({{ book.pages }} pages)</li>
    {% endfor %}
  </ul>
</body>
</html>`
      },
      requests: [
        { method: 'GET', path: '/api/books/2', expect: { status: 200, json: { id: 2, title: 'The Hobbit', pages: 310 } } },
        { method: 'GET', path: '/api/books/99', expect: { status: 404, json: { error: 'No book with this number.' } } },
        { method: 'GET', path: '/api/books/abc', expect: { status: 404, contains: 'Not Found' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Frankenstein (280 pages)', 'The Hobbit (310 pages)'] } },
        {
          method: 'GET',
          path: '/api/books',
          expect: { status: 200, json: [{ id: 1, title: 'Frankenstein', pages: 280 }, { id: 2, title: 'The Hobbit', pages: 310 }] }
        },
        {
          method: 'POST',
          path: '/api/books',
          json: { title: 'Dune', pages: 'many' },
          expect: { status: 400, json: { error: 'The number of pages must be a whole number, 1 or more.' } }
        },
        {
          method: 'POST',
          path: '/api/books',
          json: { title: 'Dune', pages: 412 },
          expect: { status: 201, json: { id: 3, title: 'Dune', pages: 412 } }
        },
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Dune (412 pages)' } }
      ],
      notes: {
        1: ['Brings in Flask and two helpers.', 'As in Version 1.'],
        3: ['Creates the app object.', 'Routes attach to it.'],
        5: ['The list of books.', 'Kept in memory only.'],
        6: ['Book number 1.', 'Its `id` is what the new address will use.'],
        7: ['Book number 2.', 'We will ask for this one.'],
        8: ['Ends the list.', 'It closes the square bracket.'],
        11: ['Your own checking function.', 'Flask leaves the rules to you.'],
        12: ['Says what the function returns.', 'A docstring for the reader.'],
        13: ['Is the JSON an object?', 'Anything else has no title.'],
        14: ['The message for the caller.', 'It says what to send.'],
        15: ['Takes the title, or `None`.', '`.get()` does not crash when it is missing.'],
        16: ['Text, and not empty?', 'Rule 1.'],
        17: ['The message for the title.', 'It names the field.'],
        18: ['Takes the number of pages, or `None`.', 'The same safe way.'],
        19: ['A whole number, 1 or more?', 'Rule 2.'],
        20: ['The message for the pages.', 'It names the field.'],
        21: ['No problem found.', '`None` means "fine".'],
        24: ['The home page.', 'Job 1.'],
        25: ['Its view function.', 'Flask calls it for `GET /`.'],
        26: ['Fills in the template.', 'The same file in all three apps.'],
        29: ['The JSON list.', 'Job 2.'],
        30: ['Its view function.', 'It needs no input.'],
        31: ['Returns the list as JSON.', 'Flask converts it.'],
        34: [
          '**New.** An address with a number in it.',
          '`<int:book_id>` accepts only whole numbers. For `/api/books/abc` this route does not match at all, so Flask answers `404`.'
        ],
        35: ['**New.** The view function receives the number.', 'The name must be the same as in the address.'],
        36: ['**New.** Looks at the books, one after the other.', 'A list has no search by `id`, so we write a loop.'],
        37: ['**New.** Is this the one?', 'Both sides are whole numbers.'],
        38: ['**New.** Sends it and stops looking.', '`return` ends the function.'],
        39: [
          '**New.** The loop ended without a match.',
          'Flask style: return the data **and** the status, with a comma between them.'
        ],
        42: ['Adding a book.', 'Job 3.'],
        43: ['Its view function.', 'Flask calls it for `POST /api/books`.'],
        44: ['Reads the JSON body.', '`None` when it is broken.'],
        45: ['Runs your checks.', 'The result is a message or `None`.'],
        46: ['Was there a problem?', 'Any text counts as true.'],
        47: ['Refuses the data.', '`400 Bad Request`.'],
        48: ['Builds the new book.', 'The data is checked now.'],
        49: ['Adds it to the list.', 'Until the next restart.'],
        50: ['Sends it back.', '`201 Created`.'],
        53: ['Is this file started directly?', 'A production server imports it, and then this part is skipped.'],
        54: ['Starts the development server.', 'Only for your own computer.']
      }
    },
    {
      label: 'FastAPI',
      lang: 'python',
      file: 'main.py',
      src: `from fastapi import FastAPI, HTTPException, Request
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

app = FastAPI()
templates = Jinja2Templates(directory="templates")

books = [
    {"id": 1, "title": "Frankenstein", "pages": 280},
    {"id": 2, "title": "The Hobbit", "pages": 310},
]


class NewBook(BaseModel):
    title: str = Field(min_length=1)
    pages: int = Field(ge=1)


@app.get("/")
def home(request: Request):
    return templates.TemplateResponse(request, "books.html", {"books": books})


@app.get("/api/books")
def list_books():
    return books


@app.get("/api/books/{book_id}")
def show_book(book_id: int):
    for book in books:
        if book["id"] == book_id:
            return book
    raise HTTPException(status_code=404, detail="No book with this number.")


@app.post("/api/books", status_code=201)
def add_book(new_book: NewBook):
    book = {"id": len(books) + 1, "title": new_book.title, "pages": new_book.pages}
    books.append(book)
    return book`,
      test: false,
      notes: {
        1: ['Brings in FastAPI. **New:** `HTTPException`.', 'It is the tool for answers such as `404`.'],
        2: ['The helper for templates.', 'As in Version 2.'],
        3: ['The tools that describe data.', 'As in Version 2.'],
        5: ['Creates the app object.', 'Routes attach to it.'],
        6: ['Says where the templates are.', 'The folder next to `main.py`.'],
        8: ['The list of books.', 'Kept in memory only.'],
        9: ['Book number 1.', 'A dictionary.'],
        10: ['Book number 2.', 'We will ask for this one.'],
        11: ['Ends the list.', 'It closes the square bracket.'],
        14: ['The Pydantic model for new books.', 'It holds the rules.'],
        15: ['Text, at least 1 character.', 'Rule 1.'],
        16: ['A whole number, 1 or more.', 'Rule 2.'],
        19: ['The home page.', 'Job 1.'],
        20: ['Asks for the request.', 'The template tool needs it.'],
        21: ['Fills in the template.', 'The same file in all three apps.'],
        24: ['The JSON list.', 'Job 2.'],
        25: ['Its function.', 'It needs no input.'],
        26: ['Returns the list as JSON.', 'FastAPI converts it.'],
        29: ['**New.** An address with a part in curly brackets.', 'There is no type here. The type is in the next line.'],
        30: [
          '**New.** The hint `int` checks **and** converts the part from the address.',
          'For `/api/books/abc` FastAPI answers `422` and explains what is wrong. Your function does not run.'
        ],
        31: ['**New.** Looks at the books, one after the other.', 'The same loop as in Flask.'],
        32: ['**New.** Is this the one?', '`book_id` is already a whole number.'],
        33: ['**New.** Sends it and stops looking.', 'The same as in Flask.'],
        34: [
          '**New.** FastAPI style: **raise** an exception for an error answer.',
          'It works like `abort(404)` in Flask: the function stops here. The text appears as `detail`.'
        ],
        37: ['Adding a book. The normal status is `201`.', 'Job 3.'],
        38: ['Asks for a checked `NewBook`.', 'The hint starts the check.'],
        39: ['Builds the new book.', 'The data is checked already.'],
        40: ['Adds it to the list.', 'Until the next restart.'],
        41: ['Sends it back.', 'As JSON.']
      }
    },
    {
      label: 'Django: views.py',
      lang: 'python',
      file: 'books/views.py',
      src: `from django.http import JsonResponse
from django.shortcuts import render

from books.models import Book


def home(request):
    return render(request, "books.html", {"books": Book.objects.all()})


def list_books(request):
    books = list(Book.objects.values("id", "title", "pages"))
    return JsonResponse(books, safe=False)


def show_book(request, book_id):
    book = Book.objects.filter(id=book_id).values("id", "title", "pages").first()
    if book is None:
        return JsonResponse({"error": "No book with this number."}, status=404)
    return JsonResponse(book)`,
      test: false,
      notes: {
        1: ['The tool for JSON answers.', 'As in Version 3.'],
        2: ['The tool for templates.', 'As in Version 3.'],
        4: ['Your model.', 'The books are in the database.'],
        7: ['The home page.', 'Job 1. The first parameter is always the request.'],
        8: ['Fills in the template with all books.', 'The same file in all three apps.'],
        11: ['The JSON list.', 'Job 2.'],
        12: ['Three columns of every book, as dictionaries.', 'Dictionaries can become JSON.'],
        13: ['Sends the list.', '`safe=False` allows a list.'],
        16: [
          '**New.** The number from the address arrives as the second parameter.',
          'The first one is the request, as in every view.'
        ],
        17: [
          '**New.** Asks the database for the book with this `id`. `.first()` gives the book, or `None`.',
          'No loop: searching is the job of the database. SQL does it with `WHERE id = ...`.'
        ],
        18: ['**New.** Was nothing found?', 'The same question as "did the loop end without a match?"'],
        19: [
          '**New.** Django style: the status is an argument of the response.',
          'A `return` with a comma, as in Flask, does not work here.'
        ],
        20: ['**New.** Sends the book.', 'It is one dictionary, so `safe=False` is not needed.']
      }
    },
    {
      label: 'Django: urls.py',
      lang: 'python',
      file: 'config/urls.py',
      src: `from django.contrib import admin
from django.urls import path

from books import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", views.home),
    path("api/books", views.list_books),
    path("api/books/<int:book_id>", views.show_book),
]`,
      test: false,
      notes: {
        1: ['Brings in the admin pages.', 'Django wrote this line for you.'],
        2: ['Brings in `path()`.', 'It connects an address with a view.'],
        4: ['Brings in your views.', 'So the list below can name them.'],
        6: ['The list of all addresses.', 'Django goes through it from top to bottom.'],
        7: ['The admin pages.', 'Already there.'],
        8: ['The home page.', 'Job 1.'],
        9: ['The JSON list.', 'Job 2.'],
        10: [
          '**New.** The address with a number.',
          '`<int:book_id>` is spelled exactly as in Flask, and `/api/books/abc` gives a `404` here as well.'
        ],
        11: ['Ends the list.', 'It closes the square bracket.']
      }
    }
  ],
  walkthrough: `The code above adds **one new address to all three apps**: \`/api/books/2\` shows a single book. Each tab is a complete file, and the new lines are marked **New** in the notes. (The Django change needs two files, so it has two tabs. The other files stay as they are.)

Follow one request, \`GET /api/books/2\`, through all three. The five steps are always the same.

1. **The server receives the request.** Flask's development server, Uvicorn, or Django's \`runserver\` reads the raw text and hands it to the framework.
2. **The framework looks for the address.** Flask and FastAPI compare it with the routes from your decorators. Django goes through the list in \`urls.py\`.
3. **The \`2\` becomes a number.** In Flask and Django, \`<int:book_id>\` does it. In FastAPI, the hint \`book_id: int\` does it.
4. **Your function runs with \`book_id\` equal to \`2\`.** Flask and FastAPI look through the list. Django asks its database.
5. **The answer goes out as JSON with status \`200\`.** If there is no such book, each app says \`404\` in its own style: a \`return\` with a comma, a \`raise\`, or a \`JsonResponse\` with \`status=404\`.

There is **one real difference**, and you can see it with the address \`/api/books/abc\`:

- Flask and Django say **404**: "I know no such address." For them, \`<int:...>\` is part of the address.
- FastAPI says **422**: "I know the address, but \`abc\` is not a whole number." For it, the hint is a check on the data.

Try the Flask version in the practice area below: ask for \`/api/books/2\`, then \`/api/books/99\`, then \`/api/books/abc\`. If you built the other two, add the new lines there and compare.`,
  output: `GET /api/books/2
  Flask     200   {"id": 2, "pages": 310, "title": "The Hobbit"}
  FastAPI   200   {"id":2,"title":"The Hobbit","pages":310}
  Django    200   {"id": 2, "title": "The Hobbit", "pages": 310}

GET /api/books/99
  Flask     404   {"error": "No book with this number."}
  FastAPI   404   {"detail":"No book with this number."}
  Django    404   {"error": "No book with this number."}

GET /api/books/abc
  Flask     404   (an HTML page: Not Found)
  FastAPI   422   {"detail":[{"type":"int_parsing","loc":["path","book_id"],"msg":"Input should be a valid integer, unable to parse string as an integer","input":"abc"}]}
  Django    404   (an HTML page: Page not found at /api/books/abc)

(In debug mode, Flask spreads its JSON over several lines. In Django, book 2 exists because you
added Frankenstein first and The Hobbit second.)`,
  mistakes: [
    {
      title: 'FastAPI: returning a status code the Flask way',
      md: 'In Flask, `return {...}, 404` means "this data, with this status". Your fingers will type it in FastAPI, too. FastAPI sees an ordinary Python [[tuple]] with two things in it, and turns the whole tuple into JSON. There is **no error message**, and that makes this mistake sneaky.',
      code: {
        lang: 'python',
        file: 'part of main.py',
        test: false,
        src: `@app.get("/api/books/{book_id}")
def show_book(book_id: int):
    for book in books:
        if book["id"] == book_id:
            return book
    return {"error": "No book with this number."}, 404`
      },
      error: `(no error: GET /api/books/99 answers with status 200 OK, and the 404 is inside the JSON)

[{"error":"No book with this number."},404]`,
      fix: 'In FastAPI, **raise** an `HTTPException` for an error answer. Import it with `from fastapi import FastAPI, HTTPException`. For the status of a *good* answer, use `status_code=` in the decorator.',
      fixed: {
        lang: 'python',
        file: 'part of main.py',
        test: false,
        src: `@app.get("/api/books/{book_id}")
def show_book(book_id: int):
    for book in books:
        if book["id"] == book_id:
            return book
    raise HTTPException(status_code=404, detail="No book with this number.")`
      }
    },
    {
      title: 'FastAPI: forgetting the type hint',
      md: 'In Flask, a parameter is only a name. In FastAPI, the hint decides **where the value comes from**. Without `: NewBook`, FastAPI does not know that you mean the JSON body. It looks for `?new_book=...` in the address instead.',
      code: {
        lang: 'python',
        file: 'part of main.py',
        test: false,
        src: `@app.post("/api/books", status_code=201)
def add_book(new_book):
    book = {"id": len(books) + 1, "title": new_book.title, "pages": new_book.pages}
    books.append(book)
    return book`
      },
      error: `(correct JSON is sent, but the answer is 422 Unprocessable Content)

{"detail":[{"type":"missing","loc":["query","new_book"],"msg":"Field required","input":null}]}`,
      fix: 'Read `loc`, the location. It says `query`, so FastAPI looked in the [[query string]], not in the `body`. That is the clue. Add the hint: `def add_book(new_book: NewBook):`.'
    },
    {
      title: 'FastAPI: installed without [standard]',
      md: '`pip install fastapi` installs FastAPI, but not the server and not the command that starts it.',
      code: {
        lang: 'terminal',
        src: `(.venv) $ python -m pip install fastapi
(.venv) $ fastapi dev`
      },
      error: `RuntimeError: To use the fastapi command, please install "fastapi[standard]":

	pip install "fastapi[standard]"`,
      fix: 'Do what the message says. (A related surprise: `python main.py` prints **nothing** and ends at once. The file creates an app, but no line in it starts a server. Use `fastapi dev`.)',
      fixed: {
        lang: 'terminal',
        src: `(.venv) $ python -m pip install "fastapi[standard]"
(.venv) $ fastapi dev`
      }
    },
    {
      title: 'Django: a view without the request',
      md: 'A Flask view for the home page is `def home():`. In Django, that is not enough. The page shows an error, and the terminal ends with this line:',
      code: {
        lang: 'python',
        file: 'part of books/views.py',
        test: false,
        src: `def home():
    return render(request, "books.html", {"books": Book.objects.all()})`
      },
      error: 'TypeError: home() takes 0 positional arguments but 1 was given',
      fix: 'Who gave it an argument? Django did. It hands the request to **every** view. Accept it as the first parameter.',
      fixed: {
        lang: 'python',
        file: 'part of books/views.py',
        test: false,
        src: `def home(request):
    return render(request, "books.html", {"books": Book.objects.all()})`
      }
    },
    {
      title: 'Django: the app is not in INSTALLED_APPS',
      md: 'You wrote the model, the view, and the address, but you did not tell the project about the app `books`. The first `manage.py` command that reads your model fails with a long traceback. As always, start at the last line.',
      code: { lang: 'terminal', src: '(.venv) $ python manage.py makemigrations' },
      error: 'RuntimeError: Model class books.models.Book doesn\'t declare an explicit app_label and isn\'t in an application in INSTALLED_APPS.',
      fix: 'Add `\'books\',` to the list `INSTALLED_APPS` in `config/settings.py`, save the file, and run the command again.'
    },
    {
      title: 'Django: forgetting migrate',
      md: 'The model is Python. The table is in the database. They meet only when you run the migrations. You met the same problem in Module 5, when the table did not exist yet.',
      code: {
        lang: 'terminal',
        src: `(.venv) $ python manage.py makemigrations
(.venv) $ python manage.py runserver`
      },
      error: 'django.db.utils.OperationalError: no such table: books_book',
      fix: 'Run `python manage.py migrate`. The rule for every change of a model is: **`makemigrations`, then `migrate`**. The table is called `books_book` because Django joins the name of the app and the name of the model. When you start the server, Django also reminds you with a line that begins "You have ... unapplied migration(s)".',
      fixed: {
        lang: 'terminal',
        src: `(.venv) $ python manage.py makemigrations
(.venv) $ python manage.py migrate
(.venv) $ python manage.py runserver`
      }
    },
    {
      title: 'Two servers on port 8000',
      md: 'FastAPI and Django both use port 8000. If you leave one running and start the other, you may look at the wrong app. In our test on Windows, the second server started **without any complaint**. On macOS and Linux it normally refuses, with a message that the address or port is already in use.',
      code: { lang: 'terminal', src: '(.venv) $ python manage.py runserver' },
      error: '(no error on Windows: the server starts, but the browser may show the pages of the other app)',
      fix: 'Stop the first server with Ctrl+C in its own terminal window. Or give the second one another port. The first line below is for Django, and the second one is for FastAPI.',
      fixed: {
        lang: 'terminal',
        src: `(.venv) $ python manage.py runserver 8001
(.venv) $ fastapi dev --port 8001`
      }
    }
  ],
  exercise: {
    md: `**Translate an app.** This is what developers do when they join a new team: they read code in a framework that they do not know well. A friend has written this small FastAPI app. It knows how many days each plant can wait for water.

\`\`\`python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

plants = {"basil": 2, "cactus": 21}


class NewPlant(BaseModel):
    name: str = Field(min_length=1)
    days: int = Field(ge=1, le=60)


@app.get("/plants/{name}")
def show_plant(name: str):
    if name not in plants:
        raise HTTPException(status_code=404, detail="Unknown plant.")
    return {"name": name, "days": plants[name]}


@app.post("/plants", status_code=201)
def add_plant(new_plant: NewPlant):
    plants[new_plant.name] = new_plant.days
    return {"name": new_plant.name, "days": new_plant.days}
\`\`\`

**First, read.** Answer in your head, or on paper:

1. Which two addresses does the app have, and which methods?
2. What does it answer for \`GET /plants/rose\`?
3. Which numbers of days does it accept? (\`ge\` you know. Guess what \`le\` means.)
4. Which status does the caller get for \`{"name": "mint", "days": 0}\`?

**Then write the Flask version** in the workspace below. Your app should have the same addresses, the same rules, and the same status codes: \`200\`, \`201\`, \`404\`, and \`422\`. For errors, answer with \`{"error": "..."}\` and a message of your own.

Test it in the practice browser:

- \`GET /plants/basil\` gives \`basil\` and \`2\`.
- \`GET /plants/rose\` gives a \`404\`.
- \`POST /plants\` with \`{"name": "mint", "days": 3}\` gives a \`201\`. After that, \`GET /plants/mint\` works.
- \`POST /plants\` with \`{"name": "mint", "days": 0}\` gives a \`422\`.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request

app = Flask(__name__)

plants = {"basil": 2, "cactus": 21}


def find_problem(data):
    """Return a message about the first problem, or None when the data is fine."""
    # 1. Write the rules of the class NewPlant here.
    return None


# 2. GET /plants/<name>: one plant, or 404.


# 3. POST /plants: check the data, save the plant, answer 201.


if __name__ == "__main__":
    app.run(debug=True)
`,
      requests: [{ method: 'GET', path: '/plants/basil' }, { method: 'POST', path: '/plants', json: { name: 'mint', days: 3 } }]
    },
    hints: [
      'Answers for the reading part: (1) `GET /plants/{name}` and `POST /plants`. (2) Status `404` and the text "Unknown plant." (3) `ge=1, le=60` means from 1 to 60: `le` is "**l**ess than or **e**qual to". (4) `422`.',
      'The table "One idea, three spellings" is your dictionary. `{name}` becomes `<name>`, `raise HTTPException(status_code=404, ...)` becomes `return {...}, 404`, and `status_code=201` moves behind the `return`.',
      'The class `NewPlant` has no partner in Flask. Its rules become `if` lines in `find_problem()`. Look at `find_problem()` in the reading list, and change the names and the limits. Python can check a range in one go: `1 <= days <= 60`.',
      'In the `POST` function: read the JSON with `request.get_json(silent=True)`, call `find_problem()`, return the problem with `422` if there is one, and only then save the plant with `plants[data["name"]] = data["days"]`.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request

app = Flask(__name__)

plants = {"basil": 2, "cactus": 21}


def find_problem(data):
    """Return a message about the first problem, or None when the data is fine."""
    if not isinstance(data, dict):
        return "Send a JSON object with a name and a number of days."
    name = data.get("name")
    if not isinstance(name, str) or not name:
        return "The name must be text that is not empty."
    days = data.get("days")
    if type(days) is not int or not 1 <= days <= 60:
        return "The days must be a whole number from 1 to 60."
    return None


@app.route("/plants/<name>")
def show_plant(name):
    if name not in plants:
        return {"error": "Unknown plant."}, 404
    return {"name": name, "days": plants[name]}


@app.route("/plants", methods=["POST"])
def add_plant():
    data = request.get_json(silent=True)
    problem = find_problem(data)
    if problem:
        return {"error": problem}, 422
    plants[data["name"]] = data["days"]
    return {"name": data["name"], "days": data["days"]}, 201


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/plants/basil', expect: { status: 200, json: { name: 'basil', days: 2 } } },
        { method: 'GET', path: '/plants/rose', expect: { status: 404, json: { error: 'Unknown plant.' } } },
        {
          method: 'POST',
          path: '/plants',
          json: { name: 'mint', days: 3 },
          expect: { status: 201, json: { name: 'mint', days: 3 } }
        },
        { method: 'GET', path: '/plants/mint', expect: { status: 200, json: { name: 'mint', days: 3 } } },
        { method: 'POST', path: '/plants', json: { name: 'mint', days: 0 }, expect: { status: 422 } },
        { method: 'POST', path: '/plants', json: { name: '', days: 3 }, expect: { status: 422 } },
        { method: 'POST', path: '/plants', json: { name: 'mint', days: 61 }, expect: { status: 422 } },
        { method: 'POST', path: '/plants', body: '{"name": ', expect: { status: 422 } }
      ]
    },
    solutionMd: `Compare the two versions. The two routes are almost the same, word for word. The big difference is \`find_problem()\`: two lines in the class \`NewPlant\` became about ten lines of your own.

That is the honest trade. With FastAPI you write less, you get a report of all problems at once, and you get the \`/docs\` page. With Flask you write more, but you decide every message and every detail, and nothing happens that you cannot see.

One small difference stays: FastAPI would also accept the text \`"3"\` for \`days\` and convert it. Your version refuses it. Neither is wrong, but the people who use your API should know.`
  },
  quiz: [
    {
      q: 'A FastAPI app answers `422` with `"loc": ["body", "pages"]`. What happened?',
      answer: 2,
      options: [
        [
          'The server crashed while it was working with `pages`.',
          'No. A crash gives a status that begins with 5. A 4 at the front means that the caller must change something.'
        ],
        [
          'The address `/body/pages` does not exist.',
          'No. That would be a `404`. `loc` is not an address. It says where in the request the problem is.'
        ],
        [
          'The JSON body arrived, but the value of `pages` does not fit the type hint or the rule.',
          'Yes. FastAPI compared the body with the Pydantic model and refused it. Your function did not run.'
        ],
        ['The book was saved, but with a warning.', 'No. Nothing was saved. The check comes before your function.']
      ]
    },
    {
      q: 'You add a column `author` to the model in a Django project. What do you do next?',
      answer: 0,
      options: [
        [
          'Run `makemigrations`, then `migrate`.',
          'Yes. The first command writes the plan for the change, and the second one carries it out. The rows you already have stay.'
        ],
        [
          'Nothing. Django changes the table when you save the file.',
          'No. The development server restarts, but the database stays as it was until you run the migrations.'
        ],
        [
          'Delete `db.sqlite3` and start again.',
          'That would throw away your data. Migrations exist so that you never have to do this.'
        ],
        ['Run `startapp` again.', 'No. `startapp` creates a new part of the website. It does not change a table.']
      ]
    },
    {
      q: 'A museum wants a website. Twelve volunteers, who do not write code, will log in and edit articles and events. Which reason is the best one?',
      answer: 3,
      options: [
        [
          'FastAPI, because it wins speed tests.',
          'Speed is not the problem here. The museum needs accounts and pages for editing, and FastAPI has neither in the box.'
        ],
        [
          'Flask, because it has the fewest files.',
          'Few files at the start, yes. But then you must build the accounts, the permissions, and all editing pages yourself.'
        ],
        [
          'Django, because professionals always use Django.',
          'The choice is good, but the reason is not true. Professionals use all three.'
        ],
        [
          'Django, because accounts and admin pages are in the box, and the volunteers need exactly those.',
          'Yes. The reason names a need of the project and a strength of the tool. That is what a good reason looks like.'
        ]
      ]
    },
    {
      q: 'Which sentence about `def` and `async def` in FastAPI is true?',
      answer: 1,
      options: [
        ['FastAPI works only with `async def`.', 'No. Every function in this lesson uses plain `def`.'],
        [
          'Plain `def` works. `async def` helps when your code waits for something, and it does not make calculations faster.',
          'Yes. And when you do not know which one you need, FastAPI\'s documentation recommends plain `def`.'
        ],
        [
          '`async def` makes every function faster.',
          'No. It helps with waiting. Slow ordinary code inside it even makes the other visitors wait.'
        ],
        ['`async def` checks the incoming data.', 'No. The type hints and the Pydantic model do that.']
      ]
    },
    {
      q: 'Your Flask blog works well. A friend says: "FastAPI is faster. You should rewrite it." What is the best answer?',
      answer: 1,
      options: [
        [
          '"You are right. A faster framework is always better."',
          'Speed tests with tiny programs say little about your blog. And a rewrite costs weeks and brings new bugs.'
        ],
        [
          '"What exactly is slow? I will measure first, and I need a reason before I rewrite."',
          'Yes. Start from a real problem. If there is none, spend the time on your readers.'
        ],
        ['"FastAPI cannot show HTML pages."', 'That is not true. You showed a Jinja template with FastAPI in this lesson.'],
        ['"Flask is better than FastAPI."', 'That is the same mistake in the other direction. They have different aims.']
      ]
    }
  ],
  recap: [
    'Requests, responses, routes, templates, models, and status codes exist in **every** web framework. What you learned with Flask moves with you. The rest is new spelling.',
    '**FastAPI** reads your [[type hints|type hint]]. From one line such as `pages: int` it checks the data, converts it, and describes it on the `/docs` page. Bad data gets a `422` before your function runs.',
    '**Django** creates the project for you and brings a database layer, user accounts, and admin pages. The price is more files and a fixed floor plan. After every change of a model: `makemigrations`, then `migrate`.',
    '**Flask** gives you a small core and leaves the decisions to you. That is a strength when you know what you want to add.',
    'Choose by the project: an existing team first, then the visitors (people or programs), then what you need on day one. If nothing decides it, take the one you know. This is a judgment, and good developers disagree.',
    'Before an app goes public, the rules are the same everywhere: secret key from the environment, debug mode off, a production server, and checks for all incoming data.',
    'Next, lesson [8.2](#/lesson/m8-2) is about what to build now, and where to keep learning.'
  ]
};
