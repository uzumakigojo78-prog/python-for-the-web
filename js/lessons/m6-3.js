/* Module 6, lesson 3: a REST API and a page that uses it (Flask, Flask-SQLAlchemy, JSON, fetch). */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m6-3'] = {
  id: 'm6-3',
  minutes: 135,
  goal: [
    'explain what an [[API|api]] is and what [[REST]] means in practice: [[resources|resource]] as nouns in the address, methods as verbs, JSON in and out, and status codes for the result',
    'plan an API with tables before coding: the fields of the resource, and each endpoint with its method, address, success status and failure status',
    'build Flask endpoints that return JSON (`to_dict()`, a returned dictionary or list), and answer errors in JSON with the right status: `201`, `204`, `400`, `404`',
    'read and check a JSON request with `request.get_json(silent=True)`, and change data with `PATCH` and `DELETE`',
    'write a page that uses the API with [[fetch]], `async` and `await`, `JSON.stringify` and [[response.ok|response.ok]], and updates the list without reloading',
    'show text with `textContent` and explain why `innerHTML` with visitor text is dangerous ([[XSS|xss]])',
    'try the API outside the browser with PowerShell, `curl`, and a short Python script'
  ],
  analogy: {
    icon: '🍽️',
    md: `Think of a busy restaurant kitchen with **one serving hatch** in the wall.

- The waiter from the dining room hands an **order slip** through the hatch. The slip follows a fixed form: a dish name, a table number, boxes to tick. A plate comes back.
- The **take-away counter** uses the same hatch and the same slip.
- A **delivery app** on a rider's phone sends the same slip too. The kitchen does not care who is asking.
- If the slip is filled in wrongly, the kitchen sends it back with a note: "No dish with that name." The note tells you what went wrong, and you can fix the slip and try again.

The kitchen is your **Flask app and its database**. The hatch and the fixed form of the order slip are the **API**. The dining room is only **one** customer of the hatch: it is the web page you will build. A phone app, or a Python script on another computer, can be another customer, with no change to the kitchen.

That is the big idea of this lesson. You do not build "a page that shows books". You build a **hatch for books**, and then you build one page that happens to use it.`
  },
  explain: `In lessons [5.4](#/lesson/m5-4) and [5.5](#/lesson/m5-5), Flask built finished pages: it read the database, filled in a template, and sent HTML. In this lesson Flask sends something different. It sends **data**, as [[JSON|json]] (lesson [3.5](#/lesson/m3-5)), and a page uses a little [[JavaScript|javascript]] (lesson [3.4](#/lesson/m3-4)) to ask for that data and show it.

You will plan first, then build in four small steps. After every step you have a complete app that runs. Take your time. Errors are clues, not failures.

### What an API is

An **[[API|api]]** is a way for one program to ask another program for things. A **web API** does it with ordinary HTTP requests: a program sends a request to an address, and the server answers with data (usually JSON) instead of a web page.

You have already met the two halves of this idea:

- Lesson 3.5 showed what an [[API response|api response]] looks like.
- Lesson 3.4 showed [[fetch]], the JavaScript function that sends the request from a page.

Today you build the server half yourself, and then the page half.

### What REST means in practice

**[[REST]]** is a style for designing web APIs. It is a set of habits that many APIs share. It is not a law, and real APIs bend the rules in small ways. This lesson follows the habits you will meet most often:

| Habit | What it looks like in this lesson |
|---|---|
| **Things are nouns in the address.** Each kind of thing is a **[[resource]]**. | \`/api/books\` is all the books. \`/api/books/3\` is book number 3. There is no address such as \`/api/deleteBook\`. |
| **The HTTP method is the verb.** | \`GET\` reads, \`POST\` creates, \`PATCH\` changes part of something, \`DELETE\` removes it (lesson [3.1](#/lesson/m3-1)). |
| **Data goes in and out as JSON.** | You send \`{"title": "Dune", "author": "Frank Herbert"}\`. You get a JSON book back. |
| **The status code tells you the result.** | \`201\` created, \`404\` not found, \`400\` your data had a problem. A program reads the number first. |
| **Every request stands alone.** | The server does not need to remember your earlier requests to answer this one. |

So the question "which address and which method?" becomes a sentence: *"DELETE the book with id 3"* is \`DELETE /api/books/3\`.

### Why one API can serve many clients

Because the API only speaks HTTP and JSON, **anything** that can send a request can use it:

- a web page in a browser (with \`fetch()\`), which you build in step 4
- a phone app written in another language
- another Python program (you will write a small one)
- a test that checks your app (lesson [7.2](#/lesson/m7-2))

The kitchen stays the same. Only the customers change. That is the reason many real websites have an API even when you only see their pages.

:::note A word about the word "endpoint"
In lesson 4.3 an *endpoint* was the Flask name of a route, the name you give to \`url_for()\`. Many people use the same word for something else: **one method plus one address** of an API, such as \`GET /api/books/3\`. This lesson calls that an [[API endpoint|api endpoint]]. The context always tells you which meaning is used.
:::`,
  diagram: 'http-methods',
  sections: [
    {
      h: 'Plan first: the resource, the endpoints, the folders',
      md: `Good builders plan before they type. You will build a **reading list**: a list of books, with a switch for "I have read it". (Lesson 6.1 builds a to-do list, so this one uses books to stay different.)

### The resource: what one book looks like

A **book** has four fields. This table is the contract between the API and everybody who uses it:

| Field | Type in JSON | Rules | Example |
|---|---|---|---|
| \`id\` | number | chosen by the database, never sent by the client | \`3\` |
| \`title\` | text | required, not empty, at most 120 characters | \`"Dune"\` |
| \`author\` | text | required, not empty, at most 80 characters | \`"Frank Herbert"\` |
| \`read\` | true or false | optional, starts as \`false\` | \`false\` |

One book, as JSON, looks like this:

\`\`\`json
{"id": 3, "title": "Dune", "author": "Frank Herbert", "read": false}
\`\`\`

### The endpoints: which method, which address

Every row below is one [[API endpoint|api endpoint]]. Plan the **success** status and the **failure** status for each one now. It is much easier than deciding while you code.

| Method | Address | What it does | Success | Failure |
|---|---|---|---|---|
| \`GET\` | \`/api/books\` | lists all books | \`200\` and a list | none |
| \`GET\` | \`/api/books/<id>\` | shows one book | \`200\` and the book | \`404\` no such book |
| \`POST\` | \`/api/books\` | creates a book | \`201\` and the new book | \`400\` bad data |
| \`PATCH\` | \`/api/books/<id>\` | changes some fields of a book | \`200\` and the changed book | \`400\` bad data, \`404\` no such book |
| \`DELETE\` | \`/api/books/<id>\` | removes a book | \`204\` and an empty body | \`404\` no such book |
| \`GET\` | \`/\` | the web page | \`200\` and HTML | none |

The status codes come from lesson 3.1. Two of them are new in practice:

- **\`201 Created\`** means "I made a new thing". It is the polite answer to a good \`POST\`.
- **\`204 No Content\`** means "done, and there is nothing to send back". A deleted book has nothing left to show.

### Rules for every answer

Decide these once and use them everywhere:

1. **Addresses for the API start with \`/api/\`.** The page lives at \`/\`. Flask can tell them apart by the start of the address.
2. **Good answers are JSON.** A book is an object. A list of books is an array.
3. **Errors are JSON too**, always in the same shape: \`{"error": "a short message"}\`. A program that gets an HTML error page cannot read it. (Flask's own error pages are HTML, so you will replace them for \`/api/\` addresses.)
4. **\`PATCH\`, not \`PUT\`.** \`PUT\` replaces the whole book. \`PATCH\` changes only the fields you send. Marking a book as read should not need you to send the title again.

### The folder you will end with

\`\`\`text
reading-list/
├── app.py                  <- the model, the checks, and every endpoint
├── templates/
│   └── index.html          <- the page (an almost empty frame)
├── static/
│   ├── app.js              <- the JavaScript that talks to the API
│   └── style.css
└── instance/
    └── books.db            <- created automatically
\`\`\`

Steps 1 to 3 need only \`app.py\`. Step 4 adds the other three files.`
    },
    {
      h: 'Step 1: the model and the two GET endpoints',
      md: `**Goal of this step:** a running app with a \`Book\` model and the two \`GET\` endpoints. By the end, the address \`/api/books\` answers with JSON, and a missing book answers with a JSON \`404\`.

The complete \`app.py\` for this step is the code below. Most of it is lessons 5.4 and 5.5 again: the \`Book\` model, \`db.create_all()\`, and \`db.select(...)\`. Here is what is **new**.

### A model object cannot travel: \`to_dict()\`

A \`Book\` object lives inside Python. JSON is **text**, so a book has to be turned into plain Python data first. The model gets a method for that:

\`\`\`python
def to_dict(self):
    return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}
\`\`\`

A dictionary holds only numbers, text, booleans, lists and other dictionaries, and all of those have a JSON partner (the table in lesson 3.5). You write this conversion **once** in the model, and every endpoint reuses it.

### A view that returns a dictionary or a list sends JSON

In Module 4 your views returned a string or a rendered template. If a view returns a **dictionary or a list**, Flask turns it into JSON for you. It does this by calling [[jsonify()|jsonify]], and it adds the header \`Content-Type: application/json\`, so the client knows what it received:

\`\`\`python
return book.to_dict()                          # one book
return [book.to_dict() for book in books]      # a list of books
\`\`\`

Writing \`return jsonify(book.to_dict())\` gives exactly the same answer. This lesson leaves \`jsonify\` out because Flask does it already.

The second line uses a Python tool that the course has not shown yet, a [[list comprehension|list comprehension]]. It is a one-line loop that builds a new list:

\`\`\`python
[book.to_dict() for book in books]
\`\`\`

It means the same as these four lines:

\`\`\`python
result = []
for book in books:
    result.append(book.to_dict())
\`\`\`

Read it as "for every \`book\` in \`books\`, give me \`book.to_dict()\`, and collect the answers in a list".

Two details about what you will see:

- Flask writes the keys of each object in **alphabetical order** (\`author\` before \`id\`). The order of keys in a JSON object has no meaning, so this is fine.
- In debug mode (\`flask --app app run --debug\`) Flask **indents** the JSON to make it easy to read. Without debug mode it writes everything on one line. The practice area uses the one-line form. The data is identical.

### Errors in JSON: one handler for \`/api/\`

Flask's own error pages (404, 405 and so on) are **HTML**. A program that asked for JSON cannot read an HTML page. So the app has one [[error handler|error handler]] (lesson 4.7) for **every** HTTP error:

\`\`\`python
@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error
\`\`\`

- \`HTTPException\` is the parent of all the HTTP errors (\`404\`, \`405\`, \`400\`, ...), so one handler catches them all. You import it from \`werkzeug.exceptions\`, the toolkit under Flask.
- \`error.name\` is the standard name, such as \`"Not Found"\`, and \`error.code\` is the number, such as \`404\`.
- \`request.path.startswith("/api/")\` asks "is this an API address?". For the **page** addresses, \`return error\` hands back Flask's normal HTML error page, so the visitor still sees a page.
- The \`, error.code\` after the dictionary sets the status, as in lesson 4.7. The status code in the response must tell the truth.

This one handler also answers \`405 Method Not Allowed\` in JSON. In this step there is no \`POST\` endpoint yet, so a \`POST\` to \`/api/books\` is a good way to see it.

:::note Test data
The app adds two sample books when the table is empty (the \`if ... is None\` block). It is there only so that this step has something to show. On your own computer it runs once. If you ever delete every book and restart, the two samples come back. Delete that block when you want to start with an empty list.
:::

### Check that it works

Press **Run app** in the practice area below. It opens \`/api/books\`. Then try each of these in the address bar of the practice browser:

| Method and address | What you should see |
|---|---|
| \`GET /api/books\` | the two sample books, as a JSON list, with status \`200 OK\` |
| \`GET /api/books/2\` | \`{"author":"J. R. R. Tolkien","id":2,"read":true,"title":"The Hobbit"}\` |
| \`GET /api/books/99\` | \`{"error":"Not Found"}\` with status \`404 NOT FOUND\` |
| \`GET /api/books/abc\` | the same \`404\`: \`<int:book_id>\` does not match text, so no route matches |
| \`GET /nothing\` | Flask's normal HTML "Not Found" page, not JSON |
| \`POST /api/books\` | \`{"error":"Method Not Allowed"}\` with status \`405 METHOD NOT ALLOWED\` |

Look at the **raw HTTP response** panel for each one. Find the \`Content-Type\` line: it says \`application/json\` for the API and \`text/html\` for the page.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///books.db"

db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
        ])
        db.session.commit()


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/api/books")
def list_books():
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()


if __name__ == "__main__":
    app.run(debug=True)`,
        requests: [
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
              ]
            }
          },
          {
            method: 'GET',
            path: '/api/books/2',
            expect: { status: 200, json: { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true } }
          },
          { method: 'GET', path: '/api/books/99', expect: { status: 404, json: { error: 'Not Found' } } },
          { method: 'GET', path: '/api/books/abc', expect: { status: 404, json: { error: 'Not Found' } } },
          { method: 'GET', path: '/nothing', expect: { status: 404, contains: ['<title>404 Not Found</title>'] } },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', author: 'Frank Herbert' },
            expect: { status: 405, json: { error: 'Method Not Allowed' } }
          }
        ],
        notes: {
          1: [
            'Imports `Flask` to make the app and `request` to look at what a client sent.',
            '`request.path` is used by the error handler now. `request.get_json()` comes in step 2.'
          ],
          2: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object (lesson 5.4).'],
          3: [
            'Imports `HTTPException`, the parent class of every HTTP error: 404, 405, 400 and the others.',
            'One handler for this class catches them all. Werkzeug is the toolkit under Flask.'
          ],
          5: ['Creates the app.', 'Everything attaches to it.'],
          6: [
            'Points the database at `books.db` in the instance folder.',
            'The setting has to exist before `SQLAlchemy(app)`.'
          ],
          8: ['Creates the `db` object.', 'Models, queries and the session hang off it.'],
          11: [
            'Declares the model `Book`, in the table `book`.',
            'One object of this class is one row. Books are the **resource** of this API.'
          ],
          12: [
            'The primary key.',
            'The database numbers the books 1, 2, 3, and the number goes into the address `/api/books/<id>`.'
          ],
          13: [
            'The title: up to 120 characters, required.',
            '`nullable=False` is the last line of defense. The API checks first (step 2).'
          ],
          14: ['The author: up to 80 characters, required.', 'Same idea as the title.'],
          15: [
            'The "I have read it" switch: true or false, starting at false.',
            'JSON has `true` and `false` too, so this field travels without any change.'
          ],
          17: [
            'A method that turns one book into a plain dictionary.',
            'JSON is text. A dictionary can become JSON, but a `Book` object cannot.'
          ],
          18: [
            'Builds the dictionary with the four fields of the plan.',
            'Every endpoint reuses it, so a book looks the same everywhere. Change it here and every endpoint changes.'
          ],
          21: [
            'Opens an application context for start-up code.',
            'Code outside a request needs one to use the database (lesson 5.4).'
          ],
          22: ['Creates the `book` table if it is missing.', 'It runs on every start and never touches existing rows.'],
          23: ['Only when the table is empty...', '`.first()` gives one row, or `None` for an empty table.'],
          24: [
            '...adds two sample books in one go.',
            'They give the first steps something to show. Delete this block when you want to start with an empty list.'
          ],
          25: ['A book that is not read yet.', '`read` is left out, so it is `False`, the default of the column.'],
          26: ['A book that is already read.', '`read=True` sets the switch.'],
          27: ['Ends the list and the `add_all()` call.', 'The books are only in the session until the commit.'],
          28: ['Saves the sample books.', 'Without the commit they would be thrown away.'],
          31: [
            'Registers one handler for every HTTP error.',
            '`HTTPException` is the parent of `404`, `405`, `400` and the rest, so this single handler covers them all.'
          ],
          32: [
            'Defines the handler. Flask passes in the error object.',
            'The argument is required, even if you only use parts of it (lesson 4.7).'
          ],
          33: ['Is the address an API address?', 'The page keeps Flask\'s HTML error pages. Only the API gets JSON.'],
          34: [
            'Answers with JSON such as `{"error": "Not Found"}` and the real status code.',
            '`error.name` is the standard name and `error.code` the number. The status must tell the truth, so a program can read it.'
          ],
          35: [
            'For every other address, hands back the normal HTML error page.',
            'A caught `HTTPException` is itself a valid response.'
          ],
          38: [
            'Registers `GET /api/books`, the list.',
            'With no `methods=[...]`, a route answers `GET`. A method that no route on this address accepts gets `405`, in JSON.'
          ],
          39: ['Defines the view function `list_books()`.', 'Its name is the endpoint name.'],
          40: ['Builds the question: all books, lowest id first.', 'A fixed order makes the answer predictable.'],
          41: ['Runs it and collects the `Book` objects in a list.', 'The same three calls as in lesson 5.4.'],
          42: [
            'Turns every book into a dictionary and returns the **list**.',
            'A returned list becomes a JSON array with status `200`. The brackets are a list comprehension.'
          ],
          45: [
            'Registers `GET /api/books/<id>`, one book.',
            '`<int:book_id>` matches whole numbers only, so `/api/books/abc` is a `404`.'
          ],
          46: ['Defines the view function `get_book(book_id)`.', 'The number in the address arrives as `book_id`.'],
          47: ['Finds the book, or stops with a 404.', 'The error handler turns that 404 into `{"error": "Not Found"}`.'],
          48: ['Returns one book as a JSON object.', 'A returned dictionary becomes JSON with status `200`.'],
          51: ['Runs only when you start the file with `python app.py`.', 'The usual guard (lesson 4.2).'],
          52: [
            'Starts the development server with debug mode on.',
            'For your own computer only. The practice area skips this line.'
          ]
        }
      }
    },
    {
      h: 'Step 2: creating a book with POST',
      md: `**Goal of this step:** \`POST /api/books\` creates a book. It answers \`201\` with the new book, or \`400\` with a JSON error when the data is wrong.

Step 1 had only reading. Now the client **sends** data. That data arrives as JSON in the [[request body|request body]], and your code has to read it, check it, and save it.

### Reading JSON from the request

\`\`\`python
data = request.get_json(silent=True)
\`\`\`

\`request.get_json()\` reads the body of the request and [[parse|parse]]s the JSON text into Python data (the same job as \`json.loads()\` in lesson 3.5). A JSON object becomes a dictionary.

The part to understand is \`silent=True\`. Without it, \`get_json()\` is strict:

- if the request does **not** carry the header \`Content-Type: application/json\`, Flask answers \`415 Unsupported Media Type\`
- if the body is **not valid JSON**, Flask answers \`400 Bad Request\`

In this app the JSON error handler would turn them into \`{"error":"Unsupported Media Type"}\` and \`{"error":"Bad Request"}\`. Those words only **name** the problem. With \`silent=True\`, \`get_json()\` returns **\`None\`** for both problems, and **your** code decides what to say. That lets the API give a message that tells the client what to fix. You will see the strict version, without the handler, in the mistakes section.

### One function checks the data

All the rules from the plan live in one function, \`check_book(data, partial=False)\`. It returns a short message for the **first** problem, or \`None\` when everything is fine:

- \`data\` is \`None\`: the client sent no usable JSON.
- \`data\` is not a dictionary (for example a list): the shape is wrong.
- \`title\` and \`author\` must be present, must be text, must not be empty after \`.strip()\`, and must fit their length limit.
- \`read\`, if present, must be \`true\` or \`false\`.

Two details of the code are new Python:

- **\`isinstance(data, dict)\`** asks "is this value a dictionary?" and gives \`True\` or \`False\` (see [[isinstance()|isinstance]]). \`isinstance(value, str)\` asks "is this text?", and \`isinstance(data["read"], bool)\` asks "is this true or false?". The checks are needed because JSON can hold any type: a client might send \`{"title": 5}\`.
- The \`for name, limit in (("title", 120), ("author", 80))\` loop goes through two pairs, and each pair is unpacked into \`name\` and \`limit\`. It is one loop instead of two copies of the same rules.

The \`partial\` argument is for step 3. A \`PATCH\` is allowed to leave out \`title\` and \`author\`. You write the rules once, and both endpoints use them.

:::why Why check on the server when the page could check too?
The page you build in step 4 could check the form before sending. But the API cannot know who is calling it. A phone app, a script, or a person with a terminal can send **anything**. The server is the last place where the data can be checked, so it must always check. (The same idea as validation in lesson 4.6.)
:::

### Creating the book and answering \`201\`

After the check passes, the endpoint works like the create route of lesson 5.5, with a different ending:

\`\`\`python
book = Book(title=data["title"].strip(), author=data["author"].strip(), read=data.get("read", False))
db.session.add(book)
db.session.commit()
return book.to_dict(), 201
\`\`\`

- \`data.get("read", False)\` uses \`False\` when the client did not send \`read\`.
- After \`commit()\` the database has given the book its \`id\`. The answer includes the whole book, so the client learns the id.
- There is **no redirect**. A redirect is for a person with a browser. A program wants the new book and the status \`201\`.

The error answer has the same shape as in step 1: \`return {"error": message}, 400\`.

### Check that it works

Press **Run app**. Then use the practice browser:

1. Choose the method \`POST\`, type the address \`/api/books\`, and write this in the JSON box:

   \`\`\`json
   {"title": "Dune", "author": "Frank Herbert"}
   \`\`\`

   You should see status \`201 CREATED\` and the book with \`"id":3\`.
2. Choose \`GET\` and open \`/api/books\`. Dune is in the list.
3. Send a \`POST\` with \`{}\` in the JSON box. You should see \`400\` and \`{"error":"The field 'title' is required."}\`.
4. Send a \`POST\` with \`{"title": "Dune", "author": "Frank Herbert", "read": "yes"}\`. You should see \`400\` and \`{"error":"The field 'read' must be true or false."}\`.
5. Send a \`POST\` with \`{"title": "", "author": "x"}\`. The title is present but empty, so you get \`The field 'title' must be text that is not empty.\`

Remember that the practice area starts with an empty database each time you press **Run app**, so the Dune book disappears then.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///books.db"

db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
        ])
        db.session.commit()


def check_book(data, partial=False):
    """Return a message about the first problem, or None when the data is fine."""
    if data is None:
        return "Send valid JSON with the header Content-Type: application/json."
    if not isinstance(data, dict):
        return 'The JSON must be an object, such as {"title": "Dune", "author": "Frank Herbert"}.'
    for name, limit in (("title", 120), ("author", 80)):
        if name not in data:
            if not partial:
                return f"The field '{name}' is required."
            continue
        value = data[name]
        if not isinstance(value, str) or not value.strip():
            return f"The field '{name}' must be text that is not empty."
        if len(value.strip()) > limit:
            return f"The field '{name}' can have at most {limit} characters."
    if "read" in data and not isinstance(data["read"], bool):
        return "The field 'read' must be true or false."
    return None


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/api/books")
def list_books():
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True)
    message = check_book(data)
    if message:
        return {"error": message}, 400

    book = Book(title=data["title"].strip(), author=data["author"].strip(), read=data.get("read", False))
    db.session.add(book)
    db.session.commit()
    return book.to_dict(), 201


if __name__ == "__main__":
    app.run(debug=True)`,
        requests: [
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
              ]
            }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', author: 'Frank Herbert' },
            expect: { status: 201, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: false } }
          },
          {
            method: 'GET',
            path: '/api/books/3',
            expect: { status: 200, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: false } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: {},
            expect: { status: 400, json: { error: 'The field \'title\' is required.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune' },
            expect: { status: 400, json: { error: 'The field \'author\' is required.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: '', author: 'x' },
            expect: { status: 400, json: { error: 'The field \'title\' must be text that is not empty.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', author: 'x', read: 'yes' },
            expect: { status: 400, json: { error: 'The field \'read\' must be true or false.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: [1, 2],
            expect: {
              status: 400,
              json: { error: 'The JSON must be an object, such as {"title": "Dune", "author": "Frank Herbert"}.' }
            }
          },
          {
            method: 'POST',
            path: '/api/books',
            body: '{"title": ',
            expect: { status: 400, json: { error: 'Send valid JSON with the header Content-Type: application/json.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            body: '{"title": "Dune", "author": "Frank Herbert"}',
            type: 'text/plain',
            expect: { status: 400, json: { error: 'Send valid JSON with the header Content-Type: application/json.' } }
          },
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true },
                { id: 3, title: 'Dune', author: 'Frank Herbert', read: false }
              ]
            }
          }
        ],
        notes: {
          31: [
            'A helper that checks what a client sent. It returns a message for the first problem, or `None` when all is well.',
            '`partial=True` is for `PATCH` in step 3, where missing fields are allowed. The rules live in one place.'
          ],
          32: [
            'A docstring: a one-line description of the function.',
            'Python does not run it. It tells the reader what comes back.'
          ],
          33: [
            'No usable JSON arrived.',
            '`get_json(silent=True)` gives `None` when the header is missing or the JSON is broken.'
          ],
          34: [
            'The message says what to fix.',
            'A good error tells the client what to do, not only that something is wrong.'
          ],
          35: [
            'The JSON is valid, but it is not an object.',
            '`isinstance` asks "is this a dictionary?". A list such as `[1, 2]` fails here, and so would a bare number.'
          ],
          36: [
            'Shows a correct example in the message.',
            'Single quotes outside let the example keep its double quotes.'
          ],
          37: [
            'Goes through the two text fields, each with its length limit.',
            'One loop instead of two copies of the same rules. Each pair is unpacked into `name` and `limit`.'
          ],
          38: ['The client did not send this field.', '`in` on a dictionary tests its keys.'],
          39: ['For a create, a missing field is a problem.', 'For a `PATCH` (`partial=True`) it is allowed.'],
          40: ['Says which field is missing.', 'An f-string puts the field name in the message.'],
          41: ['Skips the other checks for this field.', 'There is no value to check.'],
          42: ['Gets the value the client sent.', 'It is safe to look it up now: the field is present.'],
          43: [
            'The value must be text, and it must not be empty after the spaces are removed.',
            '`"   "` counts as empty. A number such as `5` is not text, so `{"title": 5}` is refused.'
          ],
          44: ['Names the field and the rule.', 'The client can fix it without guessing.'],
          45: [
            'Is the text too long?',
            'SQLite would not refuse long text in a `String(120)` column, so the API enforces the limit.'
          ],
          46: ['Names the field and the limit.', 'The limit comes from the loop.'],
          47: [
            'If `read` is present, it must be `true` or `false`.',
            'JSON `true` arrives as Python `True`, a `bool`. The text `"yes"` is a string and is refused.'
          ],
          48: ['Says what is allowed.', 'Short and exact.'],
          49: ['No problem was found.', '`None` means "all good". The callers test `if message:`.'],
          72: [
            'Registers `POST /api/books`, create a book.',
            'The same address as the list. The **method** is the verb, so the same noun can be read or created.'
          ],
          73: ['Defines the view function `create_book()`.', 'Flask picks it only for a `POST`.'],
          74: [
            'Reads the JSON in the request body and turns it into Python data.',
            '`silent=True` gives `None` instead of an HTML error when the header is missing or the JSON is broken.'
          ],
          75: ['Checks the data. `message` is `None` or the first problem.', 'The same rules will serve `PATCH`.'],
          76: ['If there is a problem...', 'A non-empty text counts as true.'],
          77: [
            '...answers `400 Bad Request` with the message in JSON.',
            'Nothing is saved. The client reads `error` to learn what to fix.'
          ],
          79: [
            'Makes the book from the checked data.',
            '`.strip()` removes spaces at the ends. `data.get("read", False)` uses `False` when the client sent no `read`.'
          ],
          80: ['Puts the book in the session.', 'Still nothing in the database.'],
          81: [
            'Commits: the `INSERT` runs and the book gets its `id`.',
            'Without it the book is thrown away at the end of the request.'
          ],
          82: [
            'Answers `201 Created` and the new book.',
            'The answer holds the new `id`, which the client needs. There is no redirect: a program wants the data, not another page.'
          ]
        }
      }
    },
    {
      h: 'Step 3: PATCH and DELETE',
      md: `**Goal of this step:** \`PATCH /api/books/<id>\` changes some fields of a book, and \`DELETE /api/books/<id>\` removes it. This completes the API: every endpoint in the plan exists.

### PATCH: change only what the client sends

Imagine marking a book as read. The client should send \`{"read": true}\` and nothing else. The endpoint changes only the fields that are **present**:

\`\`\`python
if "title" in data:
    book.title = data["title"].strip()
if "author" in data:
    book.author = data["author"].strip()
if "read" in data:
    book.read = data["read"]
db.session.commit()
return book.to_dict()
\`\`\`

This is the update pattern of lesson 5.5: change the attributes of the loaded object, then \`commit()\`. You do not call \`db.session.add()\`. The answer is \`200\` (the default status) and the **changed** book, so the client sees the result.

The order of the first lines matters:

1. \`db.get_or_404(Book, book_id)\` comes **first**. If the book does not exist, the answer is \`404\` whatever the body says. A missing thing is a more basic problem than bad data.
2. Then \`request.get_json(silent=True)\` and \`check_book(data, partial=True)\`. With \`partial=True\`, a missing \`title\` or \`author\` is allowed, but a field that **is** present must still be valid. \`{"title": ""}\` is refused with \`400\`.

### DELETE: nothing to say back

\`\`\`python
db.session.delete(book)
db.session.commit()
return "", 204
\`\`\`

\`204 No Content\` means "it worked, and there is no body". \`return "", 204\` sends an empty body with that status. (A client must not try to read JSON from a \`204\`. The page you build next has a line for exactly that.)

As in lesson 5.5, a second \`DELETE\` of the same book finds nothing, and \`db.get_or_404\` answers \`404\`. That is correct and harmless.

### Check that it works

Press **Run app**. The practice browser now offers \`PATCH\` and \`DELETE\` in its method list, and the JSON box appears for the methods that can carry a body.

1. \`PATCH /api/books/1\` with \`{"read": true}\` answers \`200\` and shows Frankenstein with \`"read":true\`.
2. \`PATCH /api/books/1\` with \`{"title": "Frankenstein; or, The Modern Prometheus"}\` changes only the title. The author and the \`read\` value stay.
3. \`PATCH /api/books/1\` with \`{"read": "yes"}\` answers \`400\`, and the book does not change.
4. \`PATCH /api/books/99\` with \`{"read": true}\` answers \`404\`.
5. \`DELETE /api/books/2\` answers \`204\`. The **raw HTTP response** panel shows the status line and no body. Then \`GET /api/books\` shows one book.
6. \`DELETE /api/books/2\` again answers \`404\`.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///books.db"

db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
        ])
        db.session.commit()


def check_book(data, partial=False):
    """Return a message about the first problem, or None when the data is fine."""
    if data is None:
        return "Send valid JSON with the header Content-Type: application/json."
    if not isinstance(data, dict):
        return 'The JSON must be an object, such as {"title": "Dune", "author": "Frank Herbert"}.'
    for name, limit in (("title", 120), ("author", 80)):
        if name not in data:
            if not partial:
                return f"The field '{name}' is required."
            continue
        value = data[name]
        if not isinstance(value, str) or not value.strip():
            return f"The field '{name}' must be text that is not empty."
        if len(value.strip()) > limit:
            return f"The field '{name}' can have at most {limit} characters."
    if "read" in data and not isinstance(data["read"], bool):
        return "The field 'read' must be true or false."
    return None


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/api/books")
def list_books():
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True)
    message = check_book(data)
    if message:
        return {"error": message}, 400

    book = Book(title=data["title"].strip(), author=data["author"].strip(), read=data.get("read", False))
    db.session.add(book)
    db.session.commit()
    return book.to_dict(), 201


@app.route("/api/books/<int:book_id>", methods=["PATCH"])
def update_book(book_id):
    book = db.get_or_404(Book, book_id)
    data = request.get_json(silent=True)
    message = check_book(data, partial=True)
    if message:
        return {"error": message}, 400

    if "title" in data:
        book.title = data["title"].strip()
    if "author" in data:
        book.author = data["author"].strip()
    if "read" in data:
        book.read = data["read"]
    db.session.commit()
    return book.to_dict()


@app.route("/api/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    book = db.get_or_404(Book, book_id)
    db.session.delete(book)
    db.session.commit()
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)`,
        requests: [
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
              ]
            }
          },
          {
            method: 'PATCH',
            path: '/api/books/1',
            json: { read: true },
            expect: { status: 200, json: { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: true } }
          },
          {
            method: 'PATCH',
            path: '/api/books/1',
            json: { title: 'Frankenstein; or, The Modern Prometheus' },
            expect: {
              status: 200,
              json: { id: 1, title: 'Frankenstein; or, The Modern Prometheus', author: 'Mary Shelley', read: true }
            }
          },
          {
            method: 'PATCH',
            path: '/api/books/1',
            json: { read: 'yes' },
            expect: { status: 400, json: { error: 'The field \'read\' must be true or false.' } }
          },
          {
            method: 'PATCH',
            path: '/api/books/1',
            json: { title: '' },
            expect: { status: 400, json: { error: 'The field \'title\' must be text that is not empty.' } }
          },
          {
            method: 'PATCH',
            path: '/api/books/99',
            json: { read: true },
            expect: { status: 404, json: { error: 'Not Found' } }
          },
          { method: 'DELETE', path: '/api/books/2', expect: { status: 204 } },
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [{ id: 1, title: 'Frankenstein; or, The Modern Prometheus', author: 'Mary Shelley', read: true }]
            }
          },
          { method: 'DELETE', path: '/api/books/2', expect: { status: 404, json: { error: 'Not Found' } } }
        ],
        notes: {
          85: [
            'Registers `PATCH /api/books/<id>`, change some fields.',
            '`PATCH` changes part of a book. `PUT` would replace the whole book.'
          ],
          86: ['Defines the view function `update_book(book_id)`.', 'The id comes from the address.'],
          87: [
            'Finds the book first, or stops with a 404.',
            'A missing book is a more basic problem than bad data, so it is checked first.'
          ],
          88: ['Reads the JSON body.', 'The same call as in `create_book()`.'],
          89: [
            'Checks the data, but lets `title` and `author` be missing.',
            '`partial=True`: only the fields that are present must be valid.'
          ],
          90: ['If there is a problem...', 'The same pattern as in `create_book()`.'],
          91: [
            '...answers `400` and leaves the book unchanged.',
            'Nothing was changed yet, so there is nothing to undo.'
          ],
          93: ['Only if the client sent a title...', 'A `PATCH` changes only the fields that are present.'],
          94: [
            '...changes it.',
            'The session notices the change. No `add()` is needed for a book that was loaded (lesson 5.5).'
          ],
          95: ['The same for the author...', 'Each field is independent.'],
          96: ['...and changes it.', 'Same idea.'],
          97: ['And for the `read` switch.', 'The page marks a book as read by sending only `{"read": true}`.'],
          98: ['Sets the switch to what the client sent.', '`check_book` already made sure it is `true` or `false`.'],
          99: ['Commits: one `UPDATE` runs.', 'Without it the change is lost.'],
          100: ['Answers `200` and the changed book.', 'The client sees the result of its request.'],
          103: [
            'Registers `DELETE /api/books/<id>`, remove a book.',
            'The method says what to do, so the address needs no verb in it.'
          ],
          104: ['Defines the view function `delete_book(book_id)`.', 'The id comes from the address.'],
          105: ['Finds the book, or stops with a 404.', 'A second `DELETE` of the same book ends here with `404`.'],
          106: ['Marks the book for removal.', 'It stays until the commit.'],
          107: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
          108: [
            'Answers `204 No Content`: an empty body.',
            'Nothing is left to show. A client must not try to read JSON from this answer.'
          ]
        }
      }
    },
    {
      h: 'Step 4: a page that uses the API',
      md: `**Goal of this step:** a web page that shows the books and lets you add one, mark one as read, and delete one, **without reloading the page**. The API does not change. Only a page is added, and the page is one more customer of the hatch.

### What changes in \`app.py\`

Only two small things (the complete file is the code below):

- the import is now \`from flask import Flask, render_template, request\`
- a new route, so that the address \`/\` sends the page:

\`\`\`python
@app.route("/")
def index():
    return render_template("index.html")
\`\`\`

Compare it with lesson 5.5. There, \`index()\` read the database and gave the books to the template, and Jinja2 built the list. Here the template gets **no books at all**. The page arrives almost empty, and then JavaScript asks the API for the books and builds the list in the browser. Both designs are used in real projects. The second one is the way to go when the same data is also needed by something that is not a web page.

### The new files

**\`templates/index.html\`**: the page frame. It has a form, a hidden message for an empty list, and an **empty** \`<ul>\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My reading list</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <main>
    <h1>My reading list</h1>

    <p id="message" role="status"></p>

    <form id="add-form">
      <label for="title">Title</label>
      <input type="text" id="title" name="title">

      <label for="author">Author</label>
      <input type="text" id="author" name="author">

      <button type="submit">Add book</button>
    </form>

    <p id="empty" hidden>No books yet. Add the first one above.</p>
    <ul id="book-list"></ul>
  </main>
</body>
</html>
\`\`\`

Points to notice:

- The script is linked with \`defer\` (lesson 3.4), so it runs after the page is ready, and its address comes from \`url_for('static', ...)\` as in lesson 4.5.
- The form has **no \`action\` and no \`method\`**. JavaScript will take over the submit, so the browser never sends the form itself.
- The inputs have **no \`required\` attribute, on purpose**. The browser would stop an empty form before it reached the server. In this lesson you want to see the **server's** error message appear on the page.
- \`<p id="message" role="status">\` is where the page will show "Added..." and error messages. \`<ul id="book-list">\` is where the books go.

**\`static/app.js\`**: the JavaScript. The next section explains it line by line:

\`\`\`javascript
// app.js: the reading list page. It talks to the API with fetch().
const bookList = document.querySelector('#book-list');
const emptyNote = document.querySelector('#empty');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const titleInput = document.querySelector('#title');
const authorInput = document.querySelector('#author');

function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

function makeButton(label, onClick, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (extraClass) {
    button.classList.add(extraClass);
  }
  button.addEventListener('click', onClick);
  return button;
}

function makeItem(book) {
  const item = document.createElement('li');
  item.classList.toggle('read', book.read);

  const text = document.createElement('span');
  text.textContent = \`\${book.title} by \${book.author}\`;

  const toggle = makeButton(book.read ? 'Mark as unread' : 'Mark as read', () => toggleRead(book));
  const remove = makeButton('Delete', () => deleteBook(book), 'danger');

  item.append(text, toggle, remove);
  return item;
}

async function loadBooks() {
  const result = await send('GET', '/api/books');
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }

  bookList.textContent = '';
  for (const book of result.data) {
    bookList.append(makeItem(book));
  }
  emptyNote.hidden = result.data.length > 0;
}

async function toggleRead(book) {
  const result = await send('PATCH', \`/api/books/\${book.id}\`, { read: !book.read });
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Updated "\${result.data.title}".\`, false);
  await loadBooks();
}

async function deleteBook(book) {
  const result = await send('DELETE', \`/api/books/\${book.id}\`);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Deleted "\${book.title}".\`, false);
  await loadBooks();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newBook = { title: titleInput.value, author: authorInput.value };
  const result = await send('POST', '/api/books', newBook);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  form.reset();
  showMessage(\`Added "\${result.data.title}".\`, false);
  await loadBooks();
});

loadBooks();
\`\`\`

**\`static/style.css\`**: the look. It has nothing new, so read it once:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 38rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #22262e;
  background: #fbf8f3;
}

h1 {
  color: #8a3b12;
}

label {
  display: block;
  margin-top: 0.7rem;
  font-weight: 600;
}

input[type="text"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin-top: 0.8rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.95rem;
  background: #b4531f;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

button.danger {
  background: #a3261e;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.2rem;
  border-bottom: 1px solid #e3d8c9;
}

li span {
  flex: 1 1 14rem;
}

li button {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.85rem;
}

li.read span {
  color: #6a6f78;
  text-decoration: line-through;
}

#message {
  min-height: 1.4rem;
  font-weight: 600;
  color: #1f6b41;
}

#message.error {
  color: #a3261e;
}
\`\`\`

### Check that it works

Press **Run app**. The practice browser opens the page at \`/\`. (If you want to see the raw data, change the address to \`/api/books\` and press Go. The API still works.)

1. The two sample books appear. The Hobbit has a line through it, because it is marked as read.
2. Type a title and an author and press **Add book**. The book appears at the bottom, a message says \`Added "..."\`, and the boxes are cleared. Look at the **server log** under the practice browser: you will see a \`POST /api/books\` line and then a \`GET /api/books\` line. Those are the requests from \`fetch()\`.
3. Press **Mark as read** on a book. The line goes through the title, and the button changes to **Mark as unread**.
4. Press **Delete**. The book disappears.
5. Press **Add book** with the boxes empty. A red message appears: the text comes from the **server**, from your \`check_book()\` function.

The page itself never reloads. Only the list changes.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///books.db"

db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
        ])
        db.session.commit()


def check_book(data, partial=False):
    """Return a message about the first problem, or None when the data is fine."""
    if data is None:
        return "Send valid JSON with the header Content-Type: application/json."
    if not isinstance(data, dict):
        return 'The JSON must be an object, such as {"title": "Dune", "author": "Frank Herbert"}.'
    for name, limit in (("title", 120), ("author", 80)):
        if name not in data:
            if not partial:
                return f"The field '{name}' is required."
            continue
        value = data[name]
        if not isinstance(value, str) or not value.strip():
            return f"The field '{name}' must be text that is not empty."
        if len(value.strip()) > limit:
            return f"The field '{name}' can have at most {limit} characters."
    if "read" in data and not isinstance(data["read"], bool):
        return "The field 'read' must be true or false."
    return None


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/books")
def list_books():
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True)
    message = check_book(data)
    if message:
        return {"error": message}, 400

    book = Book(title=data["title"].strip(), author=data["author"].strip(), read=data.get("read", False))
    db.session.add(book)
    db.session.commit()
    return book.to_dict(), 201


@app.route("/api/books/<int:book_id>", methods=["PATCH"])
def update_book(book_id):
    book = db.get_or_404(Book, book_id)
    data = request.get_json(silent=True)
    message = check_book(data, partial=True)
    if message:
        return {"error": message}, 400

    if "title" in data:
        book.title = data["title"].strip()
    if "author" in data:
        book.author = data["author"].strip()
    if "read" in data:
        book.read = data["read"]
    db.session.commit()
    return book.to_dict()


@app.route("/api/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    book = db.get_or_404(Book, book_id)
    db.session.delete(book)
    db.session.commit()
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My reading list</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <main>
    <h1>My reading list</h1>

    <p id="message" role="status"></p>

    <form id="add-form">
      <label for="title">Title</label>
      <input type="text" id="title" name="title">

      <label for="author">Author</label>
      <input type="text" id="author" name="author">

      <button type="submit">Add book</button>
    </form>

    <p id="empty" hidden>No books yet. Add the first one above.</p>
    <ul id="book-list"></ul>
  </main>
</body>
</html>
`,
          'static/app.js': `// app.js: the reading list page. It talks to the API with fetch().
const bookList = document.querySelector('#book-list');
const emptyNote = document.querySelector('#empty');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const titleInput = document.querySelector('#title');
const authorInput = document.querySelector('#author');

function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

function makeButton(label, onClick, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (extraClass) {
    button.classList.add(extraClass);
  }
  button.addEventListener('click', onClick);
  return button;
}

function makeItem(book) {
  const item = document.createElement('li');
  item.classList.toggle('read', book.read);

  const text = document.createElement('span');
  text.textContent = \`\${book.title} by \${book.author}\`;

  const toggle = makeButton(book.read ? 'Mark as unread' : 'Mark as read', () => toggleRead(book));
  const remove = makeButton('Delete', () => deleteBook(book), 'danger');

  item.append(text, toggle, remove);
  return item;
}

async function loadBooks() {
  const result = await send('GET', '/api/books');
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }

  bookList.textContent = '';
  for (const book of result.data) {
    bookList.append(makeItem(book));
  }
  emptyNote.hidden = result.data.length > 0;
}

async function toggleRead(book) {
  const result = await send('PATCH', \`/api/books/\${book.id}\`, { read: !book.read });
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Updated "\${result.data.title}".\`, false);
  await loadBooks();
}

async function deleteBook(book) {
  const result = await send('DELETE', \`/api/books/\${book.id}\`);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Deleted "\${book.title}".\`, false);
  await loadBooks();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newBook = { title: titleInput.value, author: authorInput.value };
  const result = await send('POST', '/api/books', newBook);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  form.reset();
  showMessage(\`Added "\${result.data.title}".\`, false);
  await loadBooks();
});

loadBooks();
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 38rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #22262e;
  background: #fbf8f3;
}

h1 {
  color: #8a3b12;
}

label {
  display: block;
  margin-top: 0.7rem;
  font-weight: 600;
}

input[type="text"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin-top: 0.8rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.95rem;
  background: #b4531f;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

button.danger {
  background: #a3261e;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.2rem;
  border-bottom: 1px solid #e3d8c9;
}

li span {
  flex: 1 1 14rem;
}

li button {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.85rem;
}

li.read span {
  color: #6a6f78;
  text-decoration: line-through;
}

#message {
  min-height: 1.4rem;
  font-weight: 600;
  color: #1f6b41;
}

#message.error {
  color: #a3261e;
}
`
        },
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['My reading list', 'id="book-list"', 'id="add-form"', '/static/app.js'] }
          },
          {
            method: 'GET',
            path: '/static/app.js',
            expect: { status: 200, contains: ['async function send', 'JSON.stringify'] }
          },
          { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: ['li.read span'] } },
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
              ]
            }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune', author: 'Frank Herbert' },
            expect: { status: 201, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: false } }
          },
          {
            method: 'PATCH',
            path: '/api/books/3',
            json: { read: true },
            expect: { status: 200, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: true } }
          },
          {
            method: 'PATCH',
            path: '/api/books/3',
            json: { read: 'yes' },
            expect: { status: 400, json: { error: 'The field \'read\' must be true or false.' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: '', author: '' },
            expect: { status: 400, json: { error: 'The field \'title\' must be text that is not empty.' } }
          },
          { method: 'DELETE', path: '/api/books/3', expect: { status: 204 } },
          {
            method: 'GET',
            path: '/api/books',
            expect: {
              status: 200,
              json: [
                { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
                { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
              ]
            }
          },
          { method: 'DELETE', path: '/api/books/3', expect: { status: 404, json: { error: 'Not Found' } } },
          { method: 'GET', path: '/nothing', expect: { status: 404, contains: ['<title>404 Not Found</title>'] } }
        ],
        notes: {
          1: [
            'Adds `render_template` to the imports.',
            'The new page route needs it (lesson 4.4). This is the only import that changes in step 4.'
          ],
          2: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object (lesson 5.4).'],
          3: [
            'Imports `HTTPException`, the parent class of every HTTP error: 404, 405, 400 and the others.',
            'One handler for this class catches them all. Werkzeug is the toolkit under Flask.'
          ],
          5: ['Creates the app.', 'Everything attaches to it.'],
          6: [
            'Points the database at `books.db` in the instance folder.',
            'The setting has to exist before `SQLAlchemy(app)`.'
          ],
          8: ['Creates the `db` object.', 'Models, queries and the session hang off it.'],
          11: [
            'Declares the model `Book`, in the table `book`.',
            'One object of this class is one row. Books are the **resource** of this API.'
          ],
          12: [
            'The primary key.',
            'The database numbers the books 1, 2, 3, and the number goes into the address `/api/books/<id>`.'
          ],
          13: [
            'The title: up to 120 characters, required.',
            '`nullable=False` is the last line of defense. The API checks first (step 2).'
          ],
          14: ['The author: up to 80 characters, required.', 'Same idea as the title.'],
          15: [
            'The "I have read it" switch: true or false, starting at false.',
            'JSON has `true` and `false` too, so this field travels without any change.'
          ],
          17: [
            'A method that turns one book into a plain dictionary.',
            'JSON is text. A dictionary can become JSON, but a `Book` object cannot.'
          ],
          18: [
            'Builds the dictionary with the four fields of the plan.',
            'Every endpoint reuses it, so a book looks the same everywhere. Change it here and every endpoint changes.'
          ],
          21: [
            'Opens an application context for start-up code.',
            'Code outside a request needs one to use the database (lesson 5.4).'
          ],
          22: ['Creates the `book` table if it is missing.', 'It runs on every start and never touches existing rows.'],
          23: ['Only when the table is empty...', '`.first()` gives one row, or `None` for an empty table.'],
          24: [
            '...adds two sample books in one go.',
            'They give the first steps something to show. Delete this block when you want to start with an empty list.'
          ],
          25: ['A book that is not read yet.', '`read` is left out, so it is `False`, the default of the column.'],
          26: ['A book that is already read.', '`read=True` sets the switch.'],
          27: ['Ends the list and the `add_all()` call.', 'The books are only in the session until the commit.'],
          28: ['Saves the sample books.', 'Without the commit they would be thrown away.'],
          31: [
            'A helper that checks what a client sent. It returns a message for the first problem, or `None` when all is well.',
            '`partial=True` is for `PATCH` in step 3, where missing fields are allowed. The rules live in one place.'
          ],
          32: [
            'A docstring: a one-line description of the function.',
            'Python does not run it. It tells the reader what comes back.'
          ],
          33: [
            'No usable JSON arrived.',
            '`get_json(silent=True)` gives `None` when the header is missing or the JSON is broken.'
          ],
          34: [
            'The message says what to fix.',
            'A good error tells the client what to do, not only that something is wrong.'
          ],
          35: [
            'The JSON is valid, but it is not an object.',
            '`isinstance` asks "is this a dictionary?". A list such as `[1, 2]` fails here, and so would a bare number.'
          ],
          36: [
            'Shows a correct example in the message.',
            'Single quotes outside let the example keep its double quotes.'
          ],
          37: [
            'Goes through the two text fields, each with its length limit.',
            'One loop instead of two copies of the same rules. Each pair is unpacked into `name` and `limit`.'
          ],
          38: ['The client did not send this field.', '`in` on a dictionary tests its keys.'],
          39: ['For a create, a missing field is a problem.', 'For a `PATCH` (`partial=True`) it is allowed.'],
          40: ['Says which field is missing.', 'An f-string puts the field name in the message.'],
          41: ['Skips the other checks for this field.', 'There is no value to check.'],
          42: ['Gets the value the client sent.', 'It is safe to look it up now: the field is present.'],
          43: [
            'The value must be text, and it must not be empty after the spaces are removed.',
            '`"   "` counts as empty. A number such as `5` is not text, so `{"title": 5}` is refused.'
          ],
          44: ['Names the field and the rule.', 'The client can fix it without guessing.'],
          45: [
            'Is the text too long?',
            'SQLite would not refuse long text in a `String(120)` column, so the API enforces the limit.'
          ],
          46: ['Names the field and the limit.', 'The limit comes from the loop.'],
          47: [
            'If `read` is present, it must be `true` or `false`.',
            'JSON `true` arrives as Python `True`, a `bool`. The text `"yes"` is a string and is refused.'
          ],
          48: ['Says what is allowed.', 'Short and exact.'],
          49: ['No problem was found.', '`None` means "all good". The callers test `if message:`.'],
          52: [
            'Registers one handler for every HTTP error.',
            '`HTTPException` is the parent of `404`, `405`, `400` and the rest, so this single handler covers them all.'
          ],
          53: [
            'Defines the handler. Flask passes in the error object.',
            'The argument is required, even if you only use parts of it (lesson 4.7).'
          ],
          54: ['Is the address an API address?', 'The page keeps Flask\'s HTML error pages. Only the API gets JSON.'],
          55: [
            'Answers with JSON such as `{"error": "Not Found"}` and the real status code.',
            '`error.name` is the standard name and `error.code` the number. The status must tell the truth, so a program can read it.'
          ],
          56: [
            'For every other address, hands back the normal HTML error page.',
            'A caught `HTTPException` is itself a valid response.'
          ],
          59: ['Registers the page, for GET only.', 'The page is the one HTML file of this app.'],
          60: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
          61: [
            'Sends the page frame. No books are passed in.',
            'JavaScript fetches the books from the API once the page has loaded. Compare lesson 5.5, where Jinja2 built the list.'
          ],
          64: [
            'Registers `GET /api/books`, the list.',
            'With no `methods=[...]`, a route answers `GET`. A method that no route on this address accepts gets `405`, in JSON.'
          ],
          65: ['Defines the view function `list_books()`.', 'Its name is the endpoint name.'],
          66: ['Builds the question: all books, lowest id first.', 'A fixed order makes the answer predictable.'],
          67: ['Runs it and collects the `Book` objects in a list.', 'The same three calls as in lesson 5.4.'],
          68: [
            'Turns every book into a dictionary and returns the **list**.',
            'A returned list becomes a JSON array with status `200`. The brackets are a list comprehension.'
          ],
          71: [
            'Registers `GET /api/books/<id>`, one book.',
            '`<int:book_id>` matches whole numbers only, so `/api/books/abc` is a `404`.'
          ],
          72: ['Defines the view function `get_book(book_id)`.', 'The number in the address arrives as `book_id`.'],
          73: ['Finds the book, or stops with a 404.', 'The error handler turns that 404 into `{"error": "Not Found"}`.'],
          74: ['Returns one book as a JSON object.', 'A returned dictionary becomes JSON with status `200`.'],
          77: [
            'Registers `POST /api/books`, create a book.',
            'The same address as the list. The **method** is the verb, so the same noun can be read or created.'
          ],
          78: ['Defines the view function `create_book()`.', 'Flask picks it only for a `POST`.'],
          79: [
            'Reads the JSON in the request body and turns it into Python data.',
            '`silent=True` gives `None` instead of an HTML error when the header is missing or the JSON is broken.'
          ],
          80: ['Checks the data. `message` is `None` or the first problem.', 'The same rules will serve `PATCH`.'],
          81: ['If there is a problem...', 'A non-empty text counts as true.'],
          82: [
            '...answers `400 Bad Request` with the message in JSON.',
            'Nothing is saved. The client reads `error` to learn what to fix.'
          ],
          84: [
            'Makes the book from the checked data.',
            '`.strip()` removes spaces at the ends. `data.get("read", False)` uses `False` when the client sent no `read`.'
          ],
          85: ['Puts the book in the session.', 'Still nothing in the database.'],
          86: [
            'Commits: the `INSERT` runs and the book gets its `id`.',
            'Without it the book is thrown away at the end of the request.'
          ],
          87: [
            'Answers `201 Created` and the new book.',
            'The answer holds the new `id`, which the client needs. There is no redirect: a program wants the data, not another page.'
          ],
          90: [
            'Registers `PATCH /api/books/<id>`, change some fields.',
            '`PATCH` changes part of a book. `PUT` would replace the whole book.'
          ],
          91: ['Defines the view function `update_book(book_id)`.', 'The id comes from the address.'],
          92: [
            'Finds the book first, or stops with a 404.',
            'A missing book is a more basic problem than bad data, so it is checked first.'
          ],
          93: ['Reads the JSON body.', 'The same call as in `create_book()`.'],
          94: [
            'Checks the data, but lets `title` and `author` be missing.',
            '`partial=True`: only the fields that are present must be valid.'
          ],
          95: ['If there is a problem...', 'The same pattern as in `create_book()`.'],
          96: [
            '...answers `400` and leaves the book unchanged.',
            'Nothing was changed yet, so there is nothing to undo.'
          ],
          98: ['Only if the client sent a title...', 'A `PATCH` changes only the fields that are present.'],
          99: [
            '...changes it.',
            'The session notices the change. No `add()` is needed for a book that was loaded (lesson 5.5).'
          ],
          100: ['The same for the author...', 'Each field is independent.'],
          101: ['...and changes it.', 'Same idea.'],
          102: ['And for the `read` switch.', 'The page marks a book as read by sending only `{"read": true}`.'],
          103: ['Sets the switch to what the client sent.', '`check_book` already made sure it is `true` or `false`.'],
          104: ['Commits: one `UPDATE` runs.', 'Without it the change is lost.'],
          105: ['Answers `200` and the changed book.', 'The client sees the result of its request.'],
          108: [
            'Registers `DELETE /api/books/<id>`, remove a book.',
            'The method says what to do, so the address needs no verb in it.'
          ],
          109: ['Defines the view function `delete_book(book_id)`.', 'The id comes from the address.'],
          110: ['Finds the book, or stops with a 404.', 'A second `DELETE` of the same book ends here with `404`.'],
          111: ['Marks the book for removal.', 'It stays until the commit.'],
          112: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
          113: [
            'Answers `204 No Content`: an empty body.',
            'Nothing is left to show. A client must not try to read JSON from this answer.'
          ],
          116: ['Runs only when you start the file with `python app.py`.', 'The usual guard (lesson 4.2).'],
          117: [
            'Starts the development server with debug mode on.',
            'For your own computer only. The practice area skips this line.'
          ]
        }
      }
    },
    {
      h: 'static/app.js, line by line',
      md: `\`static/app.js\` is about 100 lines, and it uses a few JavaScript ideas that lesson 3.4 only touched. Here they are, **slowly**, before the line-by-line table. Python is your first language, so each idea is compared with Python.

### Sending data: \`fetch()\` with options

In lesson 3.4, \`fetch('/api/special')\` asked for data with a \`GET\`. To send data, you give \`fetch()\` a **second argument**: a bundle of options.

\`\`\`javascript
const response = await fetch('/api/books', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Dune', author: 'Frank Herbert' })
});
\`\`\`

- \`method\` is the HTTP method.
- \`headers\` is a bundle of header names and values. \`Content-Type: application/json\` tells Flask "the body is JSON". Without it, \`fetch\` sends a text string as \`text/plain\`, and Flask will not read it as JSON.
- \`body\` is the text to send. [[JSON.stringify()|json.stringify]] turns a JavaScript value into JSON text. It is the partner of \`response.json()\` and does the job of \`json.dumps()\` in Python.

The curly-brace bundles are **[[object literals|object literal]]**: JavaScript objects written directly in the code. They look like JSON objects, but the names do not need quotes.

### \`await\` needs \`async\`, and \`await\` is not optional

\`fetch()\` returns a [[promise|promise]]: a placeholder for an answer that has not arrived yet. \`await\` waits for the real answer. You can use \`await\` only inside a function marked \`async\` (lesson 3.4). **If you forget \`await\`, you do not get an error at that line. You get the placeholder instead of the answer**, and the mistake appears one line later. The mistakes section shows it.

### \`fetch()\` only fails when the network fails

This surprises many people. If the server answers \`404\` or \`500\`, \`fetch()\` still counts that as a successful trip: the server did answer. The promise finishes normally, and your code carries on. To find out whether the **request** worked, check [[response.ok|response.ok]]. It is \`true\` for the status codes \`200\` to \`299\`, and \`false\` for the others. \`response.status\` holds the number itself.

\`fetch()\` only **fails** (throws an error) when no answer arrives at all, for example when the server is not running. For that case JavaScript has [[try / catch|try/catch]], which works like Python's \`try\` / \`except\` (lesson 2.10):

\`\`\`javascript
try {
  // code that may fail
} catch (error) {
  // runs when the code above threw an error
}
\`\`\`

### Building a list with \`createElement\`

The page starts with an empty \`<ul>\`. For each book, the script builds the pieces and puts them in:

\`\`\`javascript
const item = document.createElement('li');   // a new <li>, not on the page yet
item.textContent = 'Dune';                   // its text
list.append(item);                           // now it is on the page
\`\`\`

\`document.createElement('li')\` makes a new element in memory. \`list.append(item)\` puts it inside another element, and only then does it appear. This is the [[DOM|dom]] of lesson 3.4, with one new function.

### Three small pieces of syntax

| JavaScript | Python | Meaning |
|---|---|---|
| \`for (const book of books) { ... }\` | \`for book in books:\` | do something for each item ([[for...of loop|for...of loop]]) |
| \`!book.read\` | \`not book.read\` | the opposite of true or false |
| \`a ? b : c\` | \`b if a else c\` | pick one of two values ([[ternary operator|ternary operator]]) |

### The whole file, line by line

Hover over, click, or tab to a line in the code below to see its note. To read every note from top to bottom, open **Show all the notes as a list** under the code.

The lines that hold only a closing \`}\` or \`});\` are not listed: each one ends the block that was started above it.`,
      code: {
        lang: 'javascript',
        file: 'static/app.js',
        src: `// app.js: the reading list page. It talks to the API with fetch().
const bookList = document.querySelector('#book-list');
const emptyNote = document.querySelector('#empty');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const titleInput = document.querySelector('#title');
const authorInput = document.querySelector('#author');

function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

function makeButton(label, onClick, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (extraClass) {
    button.classList.add(extraClass);
  }
  button.addEventListener('click', onClick);
  return button;
}

function makeItem(book) {
  const item = document.createElement('li');
  item.classList.toggle('read', book.read);

  const text = document.createElement('span');
  text.textContent = \`\${book.title} by \${book.author}\`;

  const toggle = makeButton(book.read ? 'Mark as unread' : 'Mark as read', () => toggleRead(book));
  const remove = makeButton('Delete', () => deleteBook(book), 'danger');

  item.append(text, toggle, remove);
  return item;
}

async function loadBooks() {
  const result = await send('GET', '/api/books');
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }

  bookList.textContent = '';
  for (const book of result.data) {
    bookList.append(makeItem(book));
  }
  emptyNote.hidden = result.data.length > 0;
}

async function toggleRead(book) {
  const result = await send('PATCH', \`/api/books/\${book.id}\`, { read: !book.read });
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Updated "\${result.data.title}".\`, false);
  await loadBooks();
}

async function deleteBook(book) {
  const result = await send('DELETE', \`/api/books/\${book.id}\`);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Deleted "\${book.title}".\`, false);
  await loadBooks();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newBook = { title: titleInput.value, author: authorInput.value };
  const result = await send('POST', '/api/books', newBook);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  form.reset();
  showMessage(\`Added "\${result.data.title}".\`, false);
  await loadBooks();
});

loadBooks();`,
        notes: {
          1: ['A comment that names the file and its job.', 'Browsers ignore comments.'],
          2: [
            'Finds the `<ul id="book-list">` and keeps it in `bookList`.',
            'Looked up once, here at the top, instead of on every update.'
          ],
          3: ['Finds the "No books yet" paragraph.', 'It starts hidden. The script shows it when the list is empty.'],
          4: ['Finds the paragraph for messages.', 'Success and error messages go here.'],
          5: ['Finds the form.', 'The script listens for its `submit` event.'],
          6: ['Finds the title box.', 'Its `.value` is what the visitor typed.'],
          7: ['Finds the author box.', 'Same idea.'],
          9: [
            'Defines a helper that shows a message. `isError` says if it is a problem.',
            'Several functions need it, so it is written once.'
          ],
          10: [
            'Puts the text in the message paragraph.',
            '`textContent`, not `innerHTML`: the text may come from the server or a visitor.'
          ],
          11: [
            'Turns the CSS class `error` on when `isError` is true, and off when it is false.',
            'The red color lives in `style.css`. The script only flips the class (lesson 3.4).'
          ],
          14: [
            'Defines the one function that talks to the API. It is `async`, so it can use `await`.',
            'Every request goes through it: it adds the header, converts the body, and reports the result in one shape.'
          ],
          15: [
            'Makes the options for `fetch()`: the method, and an empty bundle of headers.',
            'This is an object literal. `method: method` means "the property `method` gets the value of the parameter `method`".'
          ],
          16: [
            'Only if a body was given...',
            'A `GET` and a `DELETE` pass no third argument, so `body` is `undefined`. `!==` is "is not equal" (lesson 3.4).'
          ],
          17: [
            '...adds the header `Content-Type: application/json`.',
            'Without it, Flask would not read the body as JSON (see the mistakes).'
          ],
          18: [
            '...and sets the body to the JSON text.',
            '`JSON.stringify` turns the JavaScript object into JSON text, like `json.dumps()`.'
          ],
          21: [
            'Starts a `try` block: code that might fail.',
            'Like `try:` in Python. If something inside throws an error, the `catch` block runs.'
          ],
          22: [
            'Sends the request and waits for the answer.',
            '`await` is needed: without it you get a promise, not an answer. `fetch` does not fail for `404` or `500`.'
          ],
          23: [
            'Reads the JSON body, unless the status is `204`.',
            'A `204` has no body, and `response.json()` would fail on an empty one. `a ? b : c` is JavaScript\'s one-line choice.'
          ],
          24: [
            'Returns one small object: did it work (`ok`), and what came back (`data`).',
            '`response.ok` is true for `200` to `299`. Callers check `ok` instead of looking at status numbers.'
          ],
          25: [
            'Runs only if the `try` block threw an error.',
            'It happens when there is no answer at all, such as the server not running.'
          ],
          26: [
            'Returns the same shape, with a message made up here.',
            'Callers handle a network failure like any other error, with no extra code.'
          ],
          30: [
            'Defines a helper that makes one button.',
            'Two buttons per book are needed, so the work is written once.'
          ],
          31: [
            'Makes a new `<button>` element in memory.',
            '`createElement` makes an element that is not on the page yet.'
          ],
          32: ['Sets the button type to `button`.', 'It is not a submit button, so it never sends a form.'],
          33: ['Sets the label.', 'Plain text again.'],
          34: ['If a class name was given...', 'A missing argument is `undefined`, which counts as false.'],
          35: ['...adds it to the button.', 'The Delete button gets `danger`, which the CSS makes red.'],
          37: [
            'Runs `onClick` when the button is clicked.',
            'The function itself is passed, with no `()` after it (lesson 3.4).'
          ],
          38: ['Hands the finished button back.', 'The caller puts it in the list item.'],
          41: ['Defines a helper that builds the `<li>` for one book.', 'It gets the whole book object from the API.'],
          42: ['Makes a new `<li>`.', 'Not on the page yet.'],
          43: [
            'Adds the class `read` when `book.read` is true, and removes it when false.',
            'The CSS draws a line through the text of a book with this class.'
          ],
          45: ['Makes a `<span>` for the text.', 'A separate element lets the CSS style it.'],
          46: [
            'Sets its text to the title and the author.',
            'This is the safe line: `textContent` shows `<` and `>` as plain characters. A template literal builds the string.'
          ],
          48: [
            'Makes the first button. Its label depends on `book.read`.',
            '`book.read ? a : b` picks `a` for a read book. The arrow function `() => toggleRead(book)` is run later, on click.'
          ],
          49: [
            'Makes the Delete button, with the extra class `danger`.',
            'Each arrow function remembers its own `book`, so each button acts on its own book.'
          ],
          51: ['Puts the three pieces into the `<li>`.', '`append` accepts several elements at once.'],
          52: ['Hands the finished `<li>` back.', '`loadBooks()` puts it in the list.'],
          55: ['Defines the function that fills the list.', 'The page calls it at start, and after every change.'],
          56: ['Asks the API for the list.', '`send` takes the method and the address. There is no body for a `GET`.'],
          57: ['If the request failed...', '`!` means "not" (Python: `not`).'],
          58: [
            '...shows the server\'s message in red.',
            'The text is the `error` field of the JSON. It could be yours or Flask\'s.'
          ],
          59: ['Leaves the function.', 'The rest only makes sense when the list arrived.'],
          62: [
            'Empties the list.',
            'Setting `textContent` to an empty string removes all the children. The list is built again from scratch.'
          ],
          63: ['Goes through the books, one at a time.', '`for ... of` is JavaScript\'s `for book in books:`.'],
          64: ['Builds an `<li>` and adds it to the `<ul>`.', 'Only now does the book appear on the page.'],
          66: [
            'Shows the "No books yet" note only when the list has no books.',
            '`hidden` is true or false. The result of `>` is a true or false value.'
          ],
          69: ['Defines the function for the Mark as read button.', 'It gets the book that the button belongs to.'],
          70: [
            'Sends `PATCH` to this book\'s address, with only the field that changes.',
            '`!book.read` is the opposite of the current value. The address is a template literal with `${book.id}`.'
          ],
          71: ['If the server said no...', 'The same pattern as in `loadBooks()`.'],
          72: ['...shows its message in red.', 'The server decides what to say.'],
          73: ['Stops here.', 'There is no point in reloading.'],
          75: ['Shows a success message in the normal color.', '`false` means "not an error".'],
          76: [
            'Loads the list again.',
            'The page then shows what the server holds. `await` makes the function wait for it.'
          ],
          79: ['Defines the function for the Delete button.', 'Same pattern again.'],
          80: [
            'Sends `DELETE` to this book\'s address.',
            'There is no third argument, so no body and no header are sent.'
          ],
          81: ['If the server said no...', 'For example `404`, when the book was already deleted in another tab.'],
          82: ['...shows its message.', 'The server\'s `{"error": "Not Found"}` becomes "Not Found".'],
          83: ['Stops here.', 'Nothing else to do.'],
          85: [
            'Shows which book was deleted.',
            'The title comes from the `book` object this button remembers, because a `204` brings no data.'
          ],
          86: ['Loads the list again.', 'The deleted book is gone from the answer.'],
          89: [
            'Runs a function when the form is submitted. It is `async`, so it can `await`.',
            'An arrow function can be `async` too. `event` is the submit event.'
          ],
          90: [
            'Stops the browser from sending the form and reloading the page.',
            'JavaScript sends the data itself, with `fetch` (lesson 3.4).'
          ],
          91: [
            'Builds the object to send from the two boxes.',
            'The names `title` and `author` are the field names of the API.'
          ],
          92: ['Sends `POST` with the object.', '`send` turns it into JSON and sets the header.'],
          93: ['If the server refused it...', 'For example `400` for an empty title.'],
          94: [
            '...shows the **server\'s** message in red.',
            'It comes from `check_book()` on the server. The page needs no rules of its own.'
          ],
          95: ['Stops here.', 'The boxes keep what the visitor typed, so they can fix it.'],
          97: ['Clears the boxes.', 'Only after success.'],
          98: [
            'Shows a success message with the saved title.',
            '`result.data` is the new book that the server returned.'
          ],
          99: ['Loads the list again.', 'The new book appears.'],
          102: [
            'Loads the list once when the page starts.',
            'This is the first `fetch()`. Until it is answered, the list is empty.'
          ]
        }
      }
    },
    {
      h: 'Why textContent and not innerHTML',
      md: `Look again at how \`app.js\` puts a book's text on the page:

\`\`\`javascript
text.textContent = \`\${book.title} by \${book.author}\`;
\`\`\`

It uses \`.textContent\`, and that is a safety decision. There is a second way to put text into an element, [[innerHTML|innerHTML]], and it is **dangerous** when the text came from a visitor.

### The difference

- \`.textContent = "..."\` treats everything as **plain text**. The characters \`<\` and \`>\` are shown as they are.
- \`.innerHTML = "..."\` treats the text as **HTML**. Tags in it become real elements.

Suppose someone adds a book with this title:

\`\`\`text
<img src="x" onerror="alert('hello from the title')">
\`\`\`

With \`textContent\`, the page shows those characters as an ordinary line of text. With \`innerHTML\`, the browser builds an \`<img>\` element. The picture address \`x\` does not exist, so the picture fails to load, and the \`onerror\` attribute **runs the code in it**. Here the code only shows an alert. A real attacker would write code that steals data or acts as the visitor.

The title is stored in the database, and **every visitor** who opens the list gets it. One person's typing becomes code in everybody else's browser. This attack has a name: **[[cross-site scripting|xss]]**, or XSS.

This is not only theory. It was tested with the reading list page in a real browser. A book was added with the title \`<img src=x onerror="document.title='HACKED'">\`. With \`textContent\`, the tab title stayed "My reading list", and the book showed that text as an ordinary line. After one line of the script was changed to use \`innerHTML\`, the browser built an \`<img>\` element, and the tab title became \`HACKED\`. (Do not try this on a page that other people use.)

### The same protection you already have

In Module 4 you did not have to think about this, because Jinja2 **escapes** text automatically (lesson 4.4): \`{{ book.title }}\` turns \`<\` into \`&lt;\`. JavaScript does not do that for you. In a page that builds its list with JavaScript, **you** have to choose the safe way every time:

- \`.textContent\` for any text that a person typed
- \`createElement\` for new elements, as \`app.js\` does

Using \`innerHTML\` is fine for HTML that you wrote yourself and that holds no outside text. When in doubt, use \`textContent\`. Lesson [7.4](#/lesson/m7-4) comes back to this in the security basics.`
    },
    {
      h: 'Running it on your own computer',
      md: `Everything above ran in the practice area. Now run the same app on **your own computer**, because the next two sections need a real address to talk to.

### Make the folder and the files

Make a project folder with the structure from the plan (the practice area shows every file as a tab, so you can copy each one). From your **projects** folder, with your terminal open, make a virtual environment and install the two packages (lessons 1.5 and 1.6 explain each command):

\`\`\`terminal
$ mkdir reading-list
$ cd reading-list
$ python -m venv .venv
\`\`\`

Activate it. On **Windows PowerShell** the command is \`.venv\\Scripts\\Activate.ps1\`. On **macOS and Linux** it is \`source .venv/bin/activate\`. Your prompt then starts with \`(.venv)\`. Install the packages:

\`\`\`terminal
(.venv) $ python -m pip install flask flask-sqlalchemy
\`\`\`

Save \`app.py\`, \`templates/index.html\`, \`static/app.js\` and \`static/style.css\` from the finished app. Then start the server:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
\`\`\`

- \`flask\` is the command that comes with Flask.
- \`--app app\` says "the app is in the file \`app.py\`".
- \`run\` starts the development server.
- \`--debug\` turns on debug mode: the server restarts when you save a file, and errors show a helpful page (lesson 4.2).

Open \`http://127.0.0.1:5000\` in your browser. Leave this terminal running. **Open a second terminal window** for the next sections.

### What the server log shows

Open the page, add a book called Dune, mark it as read, delete it, and press **Add book** once with empty boxes. This is the real log from that sequence (the dates and times will differ on your computer):

\`\`\`text
127.0.0.1 - - [21/Dec/2026 17:06:22] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:22] "GET /static/style.css HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:22] "GET /static/app.js HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:22] "GET /api/books HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:22] "GET /favicon.ico HTTP/1.1" 404 -
127.0.0.1 - - [21/Dec/2026 17:06:24] "POST /api/books HTTP/1.1" 201 -
127.0.0.1 - - [21/Dec/2026 17:06:24] "GET /api/books HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:25] "PATCH /api/books/3 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:25] "GET /api/books HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:26] "DELETE /api/books/3 HTTP/1.1" 204 -
127.0.0.1 - - [21/Dec/2026 17:06:26] "GET /api/books HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:06:26] "POST /api/books HTTP/1.1" 400 -
\`\`\`

Read it from the top:

- The first **three** lines are the browser loading the page, its stylesheet and its script (lessons 4.5 and 3.4).
- The fourth line, \`GET /api/books\`, is **\`fetch()\`** asking for the list. The page was empty until this answer arrived.
- \`GET /favicon.ico\` is the browser asking for a tab icon, all by itself. The app has none, so it gets a \`404\`. This is harmless.
- Each change is a pair: the change (\`POST\`, \`PATCH\` or \`DELETE\`) and then a \`GET /api/books\` that reloads the list. The status codes are the ones from the plan: \`201\`, \`200\`, \`204\`.
- The last line is the empty form: \`400\`. Nothing was saved.

Stop the server any time with **Ctrl+C**. The books are kept in \`instance/books.db\`, so they are still there when you start it again.`
    },
    {
      h: 'Trying the API outside the browser',
      md: `The page is only one customer of your API. To prove it, talk to the API **without any page and without a browser**. If the API works from the terminal, it works for any program.

Keep the server from the last section running in the first terminal. Open a **second terminal** (with the same folder is fine; you do not need the virtual environment for these commands) and choose your system below. Every command uses the address \`http://127.0.0.1:5000\`, the one the server prints when it starts.

Start from a fresh database if you can, so your output matches: stop the server, delete the \`instance\` folder, and start the server again. The two sample books are then book 1 and book 2.`,
      tabs: [
        {
          label: 'Windows PowerShell',
          md: `Windows has **two** ways. Start with the first, which has fewer traps.

### Way 1: \`Invoke-RestMethod\`

[[Invoke-RestMethod|invoke-restmethod]] is a PowerShell command made for APIs. It sends the request and turns the JSON answer into PowerShell objects.

\`\`\`powershell
Invoke-RestMethod -Uri http://127.0.0.1:5000/api/books
\`\`\`

\`\`\`text
author           id  read title
------           --  ---- -----
Mary Shelley      1 False Frankenstein
J. R. R. Tolkien  2  True The Hobbit
\`\`\`

PowerShell shows the list as a table. To see the JSON text itself, pass the answer to \`ConvertTo-Json\`:

\`\`\`powershell
Invoke-RestMethod -Uri http://127.0.0.1:5000/api/books/1 | ConvertTo-Json
\`\`\`

Create a book. Put the JSON in **single quotes**, so PowerShell leaves the double quotes inside alone:

\`\`\`powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/api/books -ContentType "application/json" -Body '{"title": "Dune", "author": "Frank Herbert"}'
\`\`\`

\`\`\`text
author        id  read title
------        --  ---- -----
Frank Herbert  3 False Dune
\`\`\`

Mark it as read, and then delete it:

\`\`\`powershell
Invoke-RestMethod -Method Patch -Uri http://127.0.0.1:5000/api/books/3 -ContentType "application/json" -Body '{"read": true}'
Invoke-RestMethod -Method Delete -Uri http://127.0.0.1:5000/api/books/3
\`\`\`

\`\`\`text
author        id read title
------        -- ---- -----
Frank Herbert  3 True Dune
\`\`\`

The \`Delete\` prints no data, because the answer is \`204 No Content\`.

What each part means:

- \`-Method\` is the HTTP method. The default is \`Get\`.
- \`-Uri\` is the address.
- \`-ContentType "application/json"\` sets the \`Content-Type\` header. Without it, PowerShell does not label the body as JSON (it labels a \`Post\` as a web form), and your API answers \`400\` with "Send valid JSON with the header Content-Type: application/json."
- \`-Body\` is the text to send.

When the server answers \`404\` or \`400\`, \`Invoke-RestMethod\` shows a red error: \`The remote server returned an error: (404) Not Found.\` That hides the JSON message. Way 2 shows the whole answer.

### Way 2: \`curl.exe\`, and why plain \`curl\` is different

[[curl]] is a small program that sends HTTP requests. Windows PowerShell has a command named \`curl\`, but **it is not curl**. In Windows PowerShell it is a shortcut (an alias) for \`Invoke-WebRequest\`, a different command with different options. (You can see this with \`Get-Command curl\`: it says \`Alias\` and \`Invoke-WebRequest\`.) The real program is called **\`curl.exe\`**. Always type the \`.exe\`. It is included in current versions of Windows 10 and 11.

\`\`\`powershell
curl.exe -i http://127.0.0.1:5000/api/books/99
\`\`\`

\`\`\`text
HTTP/1.1 404 NOT FOUND
Server: Werkzeug/3.1.9 Python/3.15.2
Date: Mon, 21 Dec 2026 22:00:54 GMT
Content-Type: application/json
Content-Length: 27
Connection: close

{
  "error": "Not Found"
}
\`\`\`

- \`-i\` prints the **status line and the headers** before the body. Without it, you only see the body.
- The \`Server\` and \`Date\` lines will differ on your computer.

To send an empty JSON object, so the API complains about the missing title:

\`\`\`powershell
curl.exe -i -X POST -H "Content-Type: application/json" -d "{}" http://127.0.0.1:5000/api/books
\`\`\`

\`\`\`text
HTTP/1.1 400 BAD REQUEST
Server: Werkzeug/3.1.9 Python/3.15.2
Date: Mon, 21 Dec 2026 22:00:54 GMT
Content-Type: application/json
Content-Length: 48
Connection: close

{
  "error": "The field 'title' is required."
}
\`\`\`

- \`-X POST\` sets the method.
- \`-H "Content-Type: application/json"\` adds a header.
- \`-d "{}"\` is the body.

:::warn A quoting trap in Windows PowerShell
In Windows PowerShell 5.1 (the one that comes with Windows 11), double quotes **inside** an argument for \`curl.exe\` are removed before curl sees them. So \`-d '{"title": "Dune"}'\` arrives as broken JSON. Each inner quote needs a backslash: \`-d '{\\"title\\": \\"Dune\\", \\"author\\": \\"Frank Herbert\\"}'\`. That works, and it is ugly. Newer versions of PowerShell may treat quotes differently. This is why Way 1 is the better choice for requests that carry JSON.
:::`
        },
        {
          label: 'macOS and Linux',
          md: `On macOS and Linux, the program is called [[curl]]. It comes with macOS and with most Linux systems. Type each command into the second terminal.

Read the list:

\`\`\`bash
curl http://127.0.0.1:5000/api/books
\`\`\`

\`\`\`text
[
  {
    "author": "Mary Shelley",
    "id": 1,
    "read": false,
    "title": "Frankenstein"
  },
  {
    "author": "J. R. R. Tolkien",
    "id": 2,
    "read": true,
    "title": "The Hobbit"
  }
]
\`\`\`

Ask for a book that does not exist, and add \`-i\` to see the **status line and the headers**:

\`\`\`bash
curl -i http://127.0.0.1:5000/api/books/99
\`\`\`

\`\`\`text
HTTP/1.1 404 NOT FOUND
Server: Werkzeug/3.1.9 Python/3.15.2
Date: Mon, 21 Dec 2026 22:00:46 GMT
Content-Type: application/json
Content-Length: 27
Connection: close

{
  "error": "Not Found"
}
\`\`\`

(The \`Server\` and \`Date\` lines will differ on your computer.) Create a book:

\`\`\`bash
curl -i -X POST -H "Content-Type: application/json" -d '{"title": "Dune", "author": "Frank Herbert"}' http://127.0.0.1:5000/api/books
\`\`\`

\`\`\`text
HTTP/1.1 201 CREATED
Server: Werkzeug/3.1.9 Python/3.15.2
Date: Mon, 21 Dec 2026 22:00:46 GMT
Content-Type: application/json
Content-Length: 79
Connection: close

{
  "author": "Frank Herbert",
  "id": 3,
  "read": false,
  "title": "Dune"
}
\`\`\`

Change it and delete it:

\`\`\`bash
curl -i -X PATCH -H "Content-Type: application/json" -d '{"read": true}' http://127.0.0.1:5000/api/books/3
curl -i -X DELETE http://127.0.0.1:5000/api/books/3
\`\`\`

The first answers \`200 OK\` with the changed book. The second answers:

\`\`\`text
HTTP/1.1 204 NO CONTENT
Server: Werkzeug/3.1.9 Python/3.15.2
Date: Mon, 21 Dec 2026 22:00:47 GMT
Content-Type: text/html; charset=utf-8
Connection: close
\`\`\`

and then nothing. There is no body, as the plan said.

What each flag means:

- \`-i\` includes the response headers in the output.
- \`-X POST\` sets the HTTP method. (A plain \`curl url\` is a \`GET\`.)
- \`-H "Content-Type: application/json"\` adds a header. **Do not forget it.** When you give curl a body with \`-d\` and no header, curl labels the body as a web form, and your API answers \`400\` with "Send valid JSON with the header Content-Type: application/json."
- \`-d '...'\` is the body. Single quotes keep the double quotes inside the JSON safe.

The commands and the output in this tab were run and checked in a bash shell. (Windows PowerShell has different quoting rules, which is why it has its own tab.)`
        }
      ]
    },
    {
      h: 'A Python script that calls the API',
      md: `A **program** can be the customer too. Python has a package called [[urllib|urllib]] in its standard library (lesson 2.11), so you need to install nothing. Below, a script called \`client.py\` uses the API the same way the page does: it lists the books, creates one, marks it as read, deletes it, and then asks for it again to see the \`404\`.

Save it **anywhere**, for example next to your project. The server must be running. Start it in the first terminal, and run the script in the second one:

\`\`\`terminal
$ python client.py
200 books: ['Frankenstein', 'The Hobbit']
201 created: {'author': 'Frank Herbert', 'id': 3, 'read': False, 'title': 'Dune'}
200 updated: {'author': 'Frank Herbert', 'id': 3, 'read': True, 'title': 'Dune'}
204 deleted: None
404 now: {'error': 'Not Found'}
\`\`\`

That is the real output of the script on a fresh database. Now read the code. Here is what is new:

- **\`json.dumps(body).encode("utf-8")\`.** \`json.dumps()\` makes JSON **text**. A network request carries **bytes**, so \`.encode("utf-8")\` turns the text into bytes (lesson 2.9 met "encoding" with files).
- **\`urllib.request.Request(url, data=..., headers=..., method=...)\`** builds the request. With \`data=None\` there is no body, and the method is the one you name.
- **\`urlopen(request)\`** sends it and gives you the response. The \`with\` block closes it afterwards (lesson 2.9).
- **\`response.status\`** is the status code, and **\`response.read()\`** is the body as bytes. \`.decode("utf-8")\` turns the bytes into text, and \`json.loads(text)\` turns the text into Python data. A \`204\` has an empty body, so the code checks \`if text\` before parsing.
- **The \`except urllib.error.HTTPError\` branch.** This is a difference from \`fetch()\`. \`fetch()\` treats a \`404\` as a normal answer and **you** check \`response.ok\`. \`urllib\` **raises an error** for every \`4xx\` and \`5xx\` status. \`HTTPError\` still carries the answer: \`error.code\` is the status and \`error.read()\` is the body, which is the JSON message from your API.

If you run the script while the server is **not** running, there is no answer to read, and Python raises a different error. On Windows it ends like this (other systems show a similar message that ends in "refused"):

\`\`\`text
urllib.error.URLError: <urlopen error [WinError 10061] No connection could be made because the target machine actively refused it>
\`\`\`

That message means "start the server first". It is a clue, not a failure.

:::note Why this code is not run in the practice area
The practice area can reach only its own pretend server, and \`client.py\` needs a real one. The script was run for real against a local server, and the output above was copied from that run.
:::`,
      code: {
        lang: 'python',
        file: 'client.py',
        src: `import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:5000/api/books"


def call(method, url, body=None):
    """Send one request. Return the status code and the JSON answer (or None)."""
    data = None
    headers = {}
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"

    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request) as response:
            text = response.read().decode("utf-8")
            return response.status, json.loads(text) if text else None
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read().decode("utf-8"))


status, books = call("GET", BASE)
print(status, "books:", [book["title"] for book in books])

status, book = call("POST", BASE, {"title": "Dune", "author": "Frank Herbert"})
print(status, "created:", book)

book_url = f"{BASE}/{book['id']}"
status, book = call("PATCH", book_url, {"read": True})
print(status, "updated:", book)

status, nothing = call("DELETE", book_url)
print(status, "deleted:", nothing)

status, problem = call("GET", book_url)
print(status, "now:", problem)`,
        notes: {
          1: ['Imports the `json` module.', 'It turns Python data into JSON text and back (lesson 3.5).'],
          2: ['Imports the errors that `urllib` can raise.', 'We need `HTTPError`.'],
          3: [
            'Imports the part of `urllib` that sends requests.',
            'It is in the standard library, so nothing has to be installed.'
          ],
          5: ['The address of the list endpoint.', 'The server must be running on this address.'],
          8: [
            'A helper that sends one request. It returns the status code and the decoded JSON.',
            'The same pattern as `send()` in `app.js`: one function for every request.'
          ],
          9: ['A docstring.', 'Says what the function returns.'],
          10: ['By default there is no body.', 'A `GET` and a `DELETE` need none.'],
          11: ['By default there are no extra headers.', 'The dictionary is filled in below when there is a body.'],
          12: ['If a body was given...', 'Python\'s `is not None` is the test.'],
          13: [
            '...turns it into JSON text, then into bytes.',
            'A request carries bytes, so `.encode("utf-8")` is needed.'
          ],
          14: ['...and sets the header that says "this is JSON".', 'Without it, Flask would not read the body as JSON.'],
          16: [
            'Builds the request: address, body, headers and method.',
            '`method=` lets you send `PATCH` and `DELETE`, not only `GET` and `POST`.'
          ],
          17: ['Starts a `try` block.', 'Some answers will raise an error (see the `except` below).'],
          18: ['Sends the request and gives you the response.', 'The `with` block closes the connection afterwards.'],
          19: ['Reads the body as bytes and turns it into text.', 'For a `204`, the text is empty.'],
          20: [
            'Returns the status code and the parsed JSON, or `None` when the body is empty.',
            '`json.loads(text) if text else None` is Python\'s one-line choice.'
          ],
          21: ['Runs for every `4xx` and `5xx` answer.', '`urllib` raises an error for these. `fetch()` does not.'],
          22: [
            'Returns the status code and the JSON message of the error.',
            'An `HTTPError` still carries the body of the answer.'
          ],
          25: ['Asks for the list.', 'The two results are unpacked into `status` and `books`.'],
          26: ['Prints the status and the titles.', 'A list comprehension picks the titles.'],
          28: ['Creates a book.', 'The third argument is the Python dictionary to send.'],
          29: ['Prints the answer.', 'A `201` and the new book with its `id`.'],
          31: [
            'Builds the address of this book.',
            'An f-string, like the template literal in `app.js`. The double quotes outside let `book[\'id\']` use single quotes.'
          ],
          32: ['Marks it as read.', 'Only the field that changes is sent.'],
          33: ['Prints the changed book.', '`read` is now `True`.'],
          35: ['Deletes it.', 'A `204` has no body, so the answer is `None`.'],
          36: ['Prints the status and `None`.', 'Nothing to show.'],
          38: ['Asks for the deleted book.', 'The server answers `404`, and the helper returns it instead of crashing.'],
          39: ['Prints the `404` and its JSON message.', 'The same `{"error": "Not Found"}` that the page would see.']
        },
        test: false
      }
    },
    {
      h: 'An honest note: no login, and a word about CORS',
      md: `This API has **no login**. Anybody who can reach its address can read, add, change and delete every book. On your own computer, \`127.0.0.1\` can be reached only from your own machine, so that is fine for learning. The moment you put the app on the internet (lesson [7.5](#/lesson/m7-5)), **everybody** could delete your books, and so could a script that tries every number from 1 to 1000.

Real APIs protect their write endpoints: they ask who is calling, and they check that the caller is allowed to do this. That is a bigger topic. Lesson [6.2](#/lesson/m6-2) adds user accounts to a blog, and lesson [7.4](#/lesson/m7-4) covers security basics. Until then, treat this app as a **learning app**, and do not put anything private in it.

### One more thing: CORS, in two sentences

Browsers have a safety rule: a page loaded from one website cannot read the answers of **another** website's API unless that API says it is allowed. That rule is called [[CORS|cors]]. In this lesson the page and the API come from the same Flask app, so the rule never gets in the way. You would meet it when a page on one address tries to use your API on another.

### What you did not see

- **Pagination** (asking for 20 books at a time) matters when a list gets long.
- **PUT** replaces a whole item. This API only offers PATCH.
- **Versions** such as \`/api/v1/books\` let an API change without breaking old customers.
- **Other tools:** FastAPI (lesson [8.1](#/lesson/m8-1)) is designed for building APIs, and it can check incoming data for you.

You do not need any of these for your first API.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, render_template, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///books.db"

db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
        ])
        db.session.commit()


def check_book(data, partial=False):
    """Return a message about the first problem, or None when the data is fine."""
    if data is None:
        return "Send valid JSON with the header Content-Type: application/json."
    if not isinstance(data, dict):
        return 'The JSON must be an object, such as {"title": "Dune", "author": "Frank Herbert"}.'
    for name, limit in (("title", 120), ("author", 80)):
        if name not in data:
            if not partial:
                return f"The field '{name}' is required."
            continue
        value = data[name]
        if not isinstance(value, str) or not value.strip():
            return f"The field '{name}' must be text that is not empty."
        if len(value.strip()) > limit:
            return f"The field '{name}' can have at most {limit} characters."
    if "read" in data and not isinstance(data["read"], bool):
        return "The field 'read' must be true or false."
    return None


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/books")
def list_books():
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True)
    message = check_book(data)
    if message:
        return {"error": message}, 400

    book = Book(title=data["title"].strip(), author=data["author"].strip(), read=data.get("read", False))
    db.session.add(book)
    db.session.commit()
    return book.to_dict(), 201


@app.route("/api/books/<int:book_id>", methods=["PATCH"])
def update_book(book_id):
    book = db.get_or_404(Book, book_id)
    data = request.get_json(silent=True)
    message = check_book(data, partial=True)
    if message:
        return {"error": message}, 400

    if "title" in data:
        book.title = data["title"].strip()
    if "author" in data:
        book.author = data["author"].strip()
    if "read" in data:
        book.read = data["read"]
    db.session.commit()
    return book.to_dict()


@app.route("/api/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    book = db.get_or_404(Book, book_id)
    db.session.delete(book)
    db.session.commit()
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My reading list</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <main>
    <h1>My reading list</h1>

    <p id="message" role="status"></p>

    <form id="add-form">
      <label for="title">Title</label>
      <input type="text" id="title" name="title">

      <label for="author">Author</label>
      <input type="text" id="author" name="author">

      <button type="submit">Add book</button>
    </form>

    <p id="empty" hidden>No books yet. Add the first one above.</p>
    <ul id="book-list"></ul>
  </main>
</body>
</html>
`,
      'static/app.js': `// app.js: the reading list page. It talks to the API with fetch().
const bookList = document.querySelector('#book-list');
const emptyNote = document.querySelector('#empty');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const titleInput = document.querySelector('#title');
const authorInput = document.querySelector('#author');

function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('error', isError);
}

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

function makeButton(label, onClick, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (extraClass) {
    button.classList.add(extraClass);
  }
  button.addEventListener('click', onClick);
  return button;
}

function makeItem(book) {
  const item = document.createElement('li');
  item.classList.toggle('read', book.read);

  const text = document.createElement('span');
  text.textContent = \`\${book.title} by \${book.author}\`;

  const toggle = makeButton(book.read ? 'Mark as unread' : 'Mark as read', () => toggleRead(book));
  const remove = makeButton('Delete', () => deleteBook(book), 'danger');

  item.append(text, toggle, remove);
  return item;
}

async function loadBooks() {
  const result = await send('GET', '/api/books');
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }

  bookList.textContent = '';
  for (const book of result.data) {
    bookList.append(makeItem(book));
  }
  emptyNote.hidden = result.data.length > 0;
}

async function toggleRead(book) {
  const result = await send('PATCH', \`/api/books/\${book.id}\`, { read: !book.read });
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Updated "\${result.data.title}".\`, false);
  await loadBooks();
}

async function deleteBook(book) {
  const result = await send('DELETE', \`/api/books/\${book.id}\`);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  showMessage(\`Deleted "\${book.title}".\`, false);
  await loadBooks();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newBook = { title: titleInput.value, author: authorInput.value };
  const result = await send('POST', '/api/books', newBook);
  if (!result.ok) {
    showMessage(result.data.error, true);
    return;
  }
  form.reset();
  showMessage(\`Added "\${result.data.title}".\`, false);
  await loadBooks();
});

loadBooks();
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 38rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #22262e;
  background: #fbf8f3;
}

h1 {
  color: #8a3b12;
}

label {
  display: block;
  margin-top: 0.7rem;
  font-weight: 600;
}

input[type="text"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin-top: 0.8rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.95rem;
  background: #b4531f;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

button.danger {
  background: #a3261e;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.2rem;
  border-bottom: 1px solid #e3d8c9;
}

li span {
  flex: 1 1 14rem;
}

li button {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.85rem;
}

li.read span {
  color: #6a6f78;
  text-decoration: line-through;
}

#message {
  min-height: 1.4rem;
  font-weight: 600;
  color: #1f6b41;
}

#message.error {
  color: #a3261e;
}
`
    },
    requests: [
      {
        method: 'GET',
        path: '/',
        expect: { status: 200, contains: ['My reading list', 'id="book-list"', 'id="add-form"', '/static/app.js'] }
      },
      {
        method: 'GET',
        path: '/static/app.js',
        expect: { status: 200, contains: ['async function send', 'JSON.stringify'] }
      },
      { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: ['li.read span'] } },
      {
        method: 'GET',
        path: '/api/books',
        expect: {
          status: 200,
          json: [
            { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
            { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
          ]
        }
      },
      {
        method: 'POST',
        path: '/api/books',
        json: { title: 'Dune', author: 'Frank Herbert' },
        expect: { status: 201, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: false } }
      },
      {
        method: 'PATCH',
        path: '/api/books/3',
        json: { read: true },
        expect: { status: 200, json: { id: 3, title: 'Dune', author: 'Frank Herbert', read: true } }
      },
      {
        method: 'PATCH',
        path: '/api/books/3',
        json: { read: 'yes' },
        expect: { status: 400, json: { error: 'The field \'read\' must be true or false.' } }
      },
      {
        method: 'POST',
        path: '/api/books',
        json: { title: '', author: '' },
        expect: { status: 400, json: { error: 'The field \'title\' must be text that is not empty.' } }
      },
      { method: 'DELETE', path: '/api/books/3', expect: { status: 204 } },
      {
        method: 'GET',
        path: '/api/books',
        expect: {
          status: 200,
          json: [
            { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
            { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true }
          ]
        }
      },
      { method: 'DELETE', path: '/api/books/3', expect: { status: 404, json: { error: 'Not Found' } } },
      { method: 'GET', path: '/nothing', expect: { status: 404, contains: ['<title>404 Not Found</title>'] } }
    ],
    notes: {
      1: [
        'Adds `render_template` to the imports.',
        'The new page route needs it (lesson 4.4). This is the only import that changes in step 4.'
      ],
      2: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object (lesson 5.4).'],
      3: [
        'Imports `HTTPException`, the parent class of every HTTP error: 404, 405, 400 and the others.',
        'One handler for this class catches them all. Werkzeug is the toolkit under Flask.'
      ],
      5: ['Creates the app.', 'Everything attaches to it.'],
      6: [
        'Points the database at `books.db` in the instance folder.',
        'The setting has to exist before `SQLAlchemy(app)`.'
      ],
      8: ['Creates the `db` object.', 'Models, queries and the session hang off it.'],
      11: [
        'Declares the model `Book`, in the table `book`.',
        'One object of this class is one row. Books are the **resource** of this API.'
      ],
      12: [
        'The primary key.',
        'The database numbers the books 1, 2, 3, and the number goes into the address `/api/books/<id>`.'
      ],
      13: [
        'The title: up to 120 characters, required.',
        '`nullable=False` is the last line of defense. The API checks first (step 2).'
      ],
      14: ['The author: up to 80 characters, required.', 'Same idea as the title.'],
      15: [
        'The "I have read it" switch: true or false, starting at false.',
        'JSON has `true` and `false` too, so this field travels without any change.'
      ],
      17: [
        'A method that turns one book into a plain dictionary.',
        'JSON is text. A dictionary can become JSON, but a `Book` object cannot.'
      ],
      18: [
        'Builds the dictionary with the four fields of the plan.',
        'Every endpoint reuses it, so a book looks the same everywhere. Change it here and every endpoint changes.'
      ],
      21: [
        'Opens an application context for start-up code.',
        'Code outside a request needs one to use the database (lesson 5.4).'
      ],
      22: ['Creates the `book` table if it is missing.', 'It runs on every start and never touches existing rows.'],
      23: ['Only when the table is empty...', '`.first()` gives one row, or `None` for an empty table.'],
      24: [
        '...adds two sample books in one go.',
        'They give the first steps something to show. Delete this block when you want to start with an empty list.'
      ],
      25: ['A book that is not read yet.', '`read` is left out, so it is `False`, the default of the column.'],
      26: ['A book that is already read.', '`read=True` sets the switch.'],
      27: ['Ends the list and the `add_all()` call.', 'The books are only in the session until the commit.'],
      28: ['Saves the sample books.', 'Without the commit they would be thrown away.'],
      31: [
        'A helper that checks what a client sent. It returns a message for the first problem, or `None` when all is well.',
        '`partial=True` is for `PATCH` in step 3, where missing fields are allowed. The rules live in one place.'
      ],
      32: [
        'A docstring: a one-line description of the function.',
        'Python does not run it. It tells the reader what comes back.'
      ],
      33: [
        'No usable JSON arrived.',
        '`get_json(silent=True)` gives `None` when the header is missing or the JSON is broken.'
      ],
      34: [
        'The message says what to fix.',
        'A good error tells the client what to do, not only that something is wrong.'
      ],
      35: [
        'The JSON is valid, but it is not an object.',
        '`isinstance` asks "is this a dictionary?". A list such as `[1, 2]` fails here, and so would a bare number.'
      ],
      36: ['Shows a correct example in the message.', 'Single quotes outside let the example keep its double quotes.'],
      37: [
        'Goes through the two text fields, each with its length limit.',
        'One loop instead of two copies of the same rules. Each pair is unpacked into `name` and `limit`.'
      ],
      38: ['The client did not send this field.', '`in` on a dictionary tests its keys.'],
      39: ['For a create, a missing field is a problem.', 'For a `PATCH` (`partial=True`) it is allowed.'],
      40: ['Says which field is missing.', 'An f-string puts the field name in the message.'],
      41: ['Skips the other checks for this field.', 'There is no value to check.'],
      42: ['Gets the value the client sent.', 'It is safe to look it up now: the field is present.'],
      43: [
        'The value must be text, and it must not be empty after the spaces are removed.',
        '`"   "` counts as empty. A number such as `5` is not text, so `{"title": 5}` is refused.'
      ],
      44: ['Names the field and the rule.', 'The client can fix it without guessing.'],
      45: [
        'Is the text too long?',
        'SQLite would not refuse long text in a `String(120)` column, so the API enforces the limit.'
      ],
      46: ['Names the field and the limit.', 'The limit comes from the loop.'],
      47: [
        'If `read` is present, it must be `true` or `false`.',
        'JSON `true` arrives as Python `True`, a `bool`. The text `"yes"` is a string and is refused.'
      ],
      48: ['Says what is allowed.', 'Short and exact.'],
      49: ['No problem was found.', '`None` means "all good". The callers test `if message:`.'],
      52: [
        'Registers one handler for every HTTP error.',
        '`HTTPException` is the parent of `404`, `405`, `400` and the rest, so this single handler covers them all.'
      ],
      53: [
        'Defines the handler. Flask passes in the error object.',
        'The argument is required, even if you only use parts of it (lesson 4.7).'
      ],
      54: ['Is the address an API address?', 'The page keeps Flask\'s HTML error pages. Only the API gets JSON.'],
      55: [
        'Answers with JSON such as `{"error": "Not Found"}` and the real status code.',
        '`error.name` is the standard name and `error.code` the number. The status must tell the truth, so a program can read it.'
      ],
      56: [
        'For every other address, hands back the normal HTML error page.',
        'A caught `HTTPException` is itself a valid response.'
      ],
      59: ['Registers the page, for GET only.', 'The page is the one HTML file of this app.'],
      60: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
      61: [
        'Sends the page frame. No books are passed in.',
        'JavaScript fetches the books from the API once the page has loaded. Compare lesson 5.5, where Jinja2 built the list.'
      ],
      64: ['Registers `GET /api/books`, the list.', 'With no `methods=[...]`, a route answers `GET`. A method that no route on this address accepts gets `405`, in JSON.'],
      65: ['Defines the view function `list_books()`.', 'Its name is the endpoint name.'],
      66: ['Builds the question: all books, lowest id first.', 'A fixed order makes the answer predictable.'],
      67: ['Runs it and collects the `Book` objects in a list.', 'The same three calls as in lesson 5.4.'],
      68: [
        'Turns every book into a dictionary and returns the **list**.',
        'A returned list becomes a JSON array with status `200`. The brackets are a list comprehension.'
      ],
      71: [
        'Registers `GET /api/books/<id>`, one book.',
        '`<int:book_id>` matches whole numbers only, so `/api/books/abc` is a `404`.'
      ],
      72: ['Defines the view function `get_book(book_id)`.', 'The number in the address arrives as `book_id`.'],
      73: ['Finds the book, or stops with a 404.', 'The error handler turns that 404 into `{"error": "Not Found"}`.'],
      74: ['Returns one book as a JSON object.', 'A returned dictionary becomes JSON with status `200`.'],
      77: [
        'Registers `POST /api/books`, create a book.',
        'The same address as the list. The **method** is the verb, so the same noun can be read or created.'
      ],
      78: ['Defines the view function `create_book()`.', 'Flask picks it only for a `POST`.'],
      79: [
        'Reads the JSON in the request body and turns it into Python data.',
        '`silent=True` gives `None` instead of an HTML error when the header is missing or the JSON is broken.'
      ],
      80: ['Checks the data. `message` is `None` or the first problem.', 'The same rules will serve `PATCH`.'],
      81: ['If there is a problem...', 'A non-empty text counts as true.'],
      82: [
        '...answers `400 Bad Request` with the message in JSON.',
        'Nothing is saved. The client reads `error` to learn what to fix.'
      ],
      84: [
        'Makes the book from the checked data.',
        '`.strip()` removes spaces at the ends. `data.get("read", False)` uses `False` when the client sent no `read`.'
      ],
      85: ['Puts the book in the session.', 'Still nothing in the database.'],
      86: [
        'Commits: the `INSERT` runs and the book gets its `id`.',
        'Without it the book is thrown away at the end of the request.'
      ],
      87: [
        'Answers `201 Created` and the new book.',
        'The answer holds the new `id`, which the client needs. There is no redirect: a program wants the data, not another page.'
      ],
      90: [
        'Registers `PATCH /api/books/<id>`, change some fields.',
        '`PATCH` changes part of a book. `PUT` would replace the whole book.'
      ],
      91: ['Defines the view function `update_book(book_id)`.', 'The id comes from the address.'],
      92: [
        'Finds the book first, or stops with a 404.',
        'A missing book is a more basic problem than bad data, so it is checked first.'
      ],
      93: ['Reads the JSON body.', 'The same call as in `create_book()`.'],
      94: [
        'Checks the data, but lets `title` and `author` be missing.',
        '`partial=True`: only the fields that are present must be valid.'
      ],
      95: ['If there is a problem...', 'The same pattern as in `create_book()`.'],
      96: ['...answers `400` and leaves the book unchanged.', 'Nothing was changed yet, so there is nothing to undo.'],
      98: ['Only if the client sent a title...', 'A `PATCH` changes only the fields that are present.'],
      99: [
        '...changes it.',
        'The session notices the change. No `add()` is needed for a book that was loaded (lesson 5.5).'
      ],
      100: ['The same for the author...', 'Each field is independent.'],
      101: ['...and changes it.', 'Same idea.'],
      102: ['And for the `read` switch.', 'The page marks a book as read by sending only `{"read": true}`.'],
      103: ['Sets the switch to what the client sent.', '`check_book` already made sure it is `true` or `false`.'],
      104: ['Commits: one `UPDATE` runs.', 'Without it the change is lost.'],
      105: ['Answers `200` and the changed book.', 'The client sees the result of its request.'],
      108: [
        'Registers `DELETE /api/books/<id>`, remove a book.',
        'The method says what to do, so the address needs no verb in it.'
      ],
      109: ['Defines the view function `delete_book(book_id)`.', 'The id comes from the address.'],
      110: ['Finds the book, or stops with a 404.', 'A second `DELETE` of the same book ends here with `404`.'],
      111: ['Marks the book for removal.', 'It stays until the commit.'],
      112: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
      113: [
        'Answers `204 No Content`: an empty body.',
        'Nothing is left to show. A client must not try to read JSON from this answer.'
      ],
      116: ['Runs only when you start the file with `python app.py`.', 'The usual guard (lesson 4.2).'],
      117: [
        'Starts the development server with debug mode on.',
        'For your own computer only. The practice area skips this line.'
      ]
    }
  },
  walkthrough: `Press **Run app** and use the practice browser. This is the full trace of the most important moment: you type a title and an author and press **Add book**, and the new book appears on the page. Read it once, then do it in the practice area and watch the **server log** while you do.

**Before the click (when the page loaded):** the browser asked for \`/\`, then for \`style.css\` and \`app.js\`. When \`app.js\` ran, its last line, \`loadBooks()\`, sent \`GET /api/books\`, and the list was built from the answer.

**After the click:**

1. **The browser (JavaScript).** You press **Add book**. The browser fires a \`submit\` event on the form. The listener in \`app.js\` runs and calls \`event.preventDefault()\`, so the browser does **not** send the form and reload the page.
2. **JavaScript reads the boxes.** It builds the object \`{ title: 'Dune', author: 'Frank Herbert' }\` from the two \`.value\`s, and calls \`send('POST', '/api/books', newBook)\`.
3. **JavaScript prepares the request.** \`send()\` sets the header \`Content-Type: application/json\` and turns the object into JSON text with \`JSON.stringify\`. Then \`await fetch(...)\` sends it and the function **waits**. The page stays alive while it waits.
4. **HTTP.** The request travels to the server: the line \`POST /api/books\`, the header \`Content-Type: application/json\`, an empty line, and the body \`{"title":"Dune","author":"Frank Herbert"}\`.
5. **Flask.** It matches the address and the method \`POST\` to the function \`create_book()\` and calls it.
6. **Python reads and checks.** \`request.get_json(silent=True)\` parses the body into a dictionary. \`check_book(data)\` finds no problem and returns \`None\`, so the \`if message:\` block is skipped.
7. **The database.** A \`Book\` object is made from the stripped text. \`db.session.add(book)\` and \`db.session.commit()\` run an \`INSERT\`, and the database gives the book its \`id\`.
8. **The JSON answer.** \`return book.to_dict(), 201\` makes a response: status \`201 CREATED\`, header \`Content-Type: application/json\`, and the body \`{"author":"Frank Herbert","id":3,"read":false,"title":"Dune"}\`.
9. **Back in JavaScript.** The promise finishes. \`send()\` reads the body with \`await response.json()\` and returns \`{ ok: true, data: {...} }\`.
10. **The page reacts.** The listener sees \`result.ok\`, clears the form with \`form.reset()\`, shows \`Added "Dune".\` in the message line, and calls \`loadBooks()\`.
11. **A second round trip.** \`loadBooks()\` sends \`GET /api/books\`. Flask answers with the list, now with three books. JavaScript empties the \`<ul>\` and builds one \`<li>\` for every book, with \`createElement\` and \`textContent\`. The new book is on the screen. The page never reloaded.

**If the title is empty:** step 6 finds a problem, \`check_book\` returns a message, and Flask answers \`400\` with \`{"error": "..."}\`. In step 9, \`response.ok\` is \`false\`. In step 10 the listener shows the **server's** message in red and stops. Nothing was saved, and the list is not reloaded.

**Mark as read** and **Delete** follow the same path with \`PATCH\` and \`DELETE\`. \`DELETE\` answers \`204\` with no body, so \`send()\` skips \`response.json()\` for it.`,
  output: `Practice browser, in order:

/ : the page "My reading list" with two books. Frankenstein is plain, with the button "Mark as read". The Hobbit has a line through it, and its button says "Mark as unread".
Add "Dune" by "Frank Herbert": a green message  Added "Dune".  and a third book, Dune
Mark as read on Dune: the message  Updated "Dune".  and a line through Dune. Its button now says "Mark as unread"
Delete on Dune: the message  Deleted "Dune".  and the list has two books again
Add with both boxes empty: a red message  The field 'title' must be text that is not empty.  and no new book

Server log (practice area). Every fetch() call is one line, and a change is always followed by a GET that reloads the list:
GET /  →  200 OK
GET /api/books  →  200 OK
POST /api/books  body: {"title":"Dune","author":"Frank Herbert"}  →  201 CREATED
GET /api/books  →  200 OK
PATCH /api/books/3  body: {"read":true}  →  200 OK
GET /api/books  →  200 OK
DELETE /api/books/3  →  204 NO CONTENT
GET /api/books  →  200 OK
POST /api/books  body: {"title":"","author":""}  →  400 BAD REQUEST

The JSON behind those lines (the practice area shows each answer on one line):
GET /api/books  →  200
[{"author":"Mary Shelley","id":1,"read":false,"title":"Frankenstein"},{"author":"J. R. R. Tolkien","id":2,"read":true,"title":"The Hobbit"}]

POST /api/books  →  201
{"author":"Frank Herbert","id":3,"read":false,"title":"Dune"}

PATCH /api/books/3  →  200
{"author":"Frank Herbert","id":3,"read":true,"title":"Dune"}

DELETE /api/books/3  →  204
(no body)

POST /api/books with empty title and author  →  400
{"error":"The field 'title' must be text that is not empty."}

GET /api/books/99  →  404
{"error":"Not Found"}`,
  mistakes: [
    {
      title: 'Returning the model object from a view (TypeError)',
      md: 'The view finds the book and returns it as it is. Flask knows how to send a string, a dictionary, a list, or a response, but a `Book` object is none of those. A model object lives inside Python. It has to be turned into a dictionary first, which is the job of `to_dict()`. The error is raised by Flask **after** your function has finished, so the traceback does not point at your line. Read the **last line**: it names the type (`Book`) that Flask could not send.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shelf.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author}


with app.app_context():
    db.create_all()
    db.session.add(Book(title="Frankenstein", author="Mary Shelley"))
    db.session.commit()


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book`,
        requests: [{ method: 'GET', path: '/api/books/1' }]
      },
      error: `Traceback (most recent call last):
  ...
TypeError: The view function did not return a valid response. The return type must be a string, dict, list, tuple with headers or status, Response instance, or WSGI callable, but it was a Book.`,
      fix: 'Return `book.to_dict()`. Write the conversion once in the model, and use it in every endpoint that sends a book.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shelf.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author}


with app.app_context():
    db.create_all()
    db.session.add(Book(title="Frankenstein", author="Mary Shelley"))
    db.session.commit()


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    book = db.get_or_404(Book, book_id)
    return book.to_dict()`,
        requests: [
          {
            method: 'GET',
            path: '/api/books/1',
            expect: { status: 200, json: { id: 1, title: 'Frankenstein', author: 'Mary Shelley' } }
          }
        ]
      }
    },
    {
      title: 'Sending JSON without the Content-Type header (415 Unsupported Media Type)',
      md: 'The client sends a body that **looks** like JSON, but the request does not say so. `request.get_json()` (without `silent=True`) refuses a body that is not labeled `application/json`. The cause is almost always in the **client**, not in the server: `fetch` with a string body labels it `text/plain`, `curl -d` labels it as a web form, and PowerShell\'s `Invoke-RestMethod` needs `-ContentType`. The request that fails looks like this: `POST /api/books`, with the header `Content-Type: text/plain` and the body `{"title": "Dune"}`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books")
def list_books():
    return BOOKS


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json()
    book = {"id": len(BOOKS) + 1, "title": data["title"]}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          { method: 'GET', path: '/api/books', expect: { status: 200, json: [] } },
          {
            method: 'POST',
            path: '/api/books',
            body: '{"title": "Dune"}',
            type: 'text/plain',
            expect: { status: 415, contains: ['415 Unsupported Media Type', 'Content-Type was not'] }
          }
        ]
      },
      error: `POST /api/books  →  415 UNSUPPORTED MEDIA TYPE

<!doctype html>
<html lang=en>
<title>415 Unsupported Media Type</title>
<h1>Unsupported Media Type</h1>
<p>Did not attempt to load JSON data because the request Content-Type was not &#39;application/json&#39;.</p>`,
      fix: 'Fix the **client**. In `fetch`, add `headers: { \'Content-Type\': \'application/json\' }`. In curl, add `-H "Content-Type: application/json"`. In PowerShell, add `-ContentType "application/json"`. The server code below is unchanged, and now the same request works. (In the reading list, `request.get_json(silent=True)` turns this problem into a friendly `400` that tells the client what to add.)',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books")
def list_books():
    return BOOKS


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json()
    book = {"id": len(BOOKS) + 1, "title": data["title"]}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          { method: 'GET', path: '/api/books', expect: { status: 200, json: [] } },
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune' },
            expect: { status: 201, json: { id: 1, title: 'Dune' } }
          },
          { method: 'GET', path: '/api/books', expect: { status: 200, json: [{ id: 1, title: 'Dune' }] } }
        ]
      }
    },
    {
      title: 'Sending broken JSON (400 Bad Request)',
      md: 'The header is right, but the text is not valid JSON. The most common causes are the ones from lesson 3.5: **single quotes** instead of double quotes, a **trailing comma**, or a missing brace. Here the body is `{\'title\': \'Dune\'}`, with single quotes, as a Python dictionary is written. The header says `application/json`, but the text is not JSON. Without `silent=True`, Flask answers with a bare `400` page that does not say what is wrong.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books")
def list_books():
    return BOOKS


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json()
    book = {"id": len(BOOKS) + 1, "title": data["title"]}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          { method: 'GET', path: '/api/books', expect: { status: 200, json: [] } },
          {
            method: 'POST',
            path: '/api/books',
            body: '{\'title\': \'Dune\'}',
            expect: { status: 400, contains: ['400 Bad Request'] }
          }
        ]
      },
      error: `POST /api/books  →  400 BAD REQUEST

<!doctype html>
<html lang=en>
<title>400 Bad Request</title>
<h1>Bad Request</h1>
<p>The browser (or proxy) sent a request that this server could not understand.</p>`,
      fix: 'Send valid JSON: double quotes around every name and every text. Then make the server kinder: call `request.get_json(silent=True)`, and when the result is `None` or has the wrong shape, answer `400` with a message that tells the client what to send. The fixed code below does that, and so does the reading list.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books")
def list_books():
    return BOOKS


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not data.get("title"):
        return {"error": "Send JSON such as {\\"title\\": \\"Dune\\"}, with the header Content-Type: application/json."}, 400
    book = {"id": len(BOOKS) + 1, "title": data["title"]}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          { method: 'GET', path: '/api/books', expect: { status: 200, json: [] } },
          {
            method: 'POST',
            path: '/api/books',
            body: '{\'title\': \'Dune\'}',
            expect: {
              status: 400,
              json: { error: 'Send JSON such as {"title": "Dune"}, with the header Content-Type: application/json.' }
            }
          },
          {
            method: 'POST',
            path: '/api/books',
            body: '{"title": "Dune"}',
            expect: { status: 201, json: { id: 1, title: 'Dune' } }
          }
        ]
      }
    },
    {
      title: 'Forgetting await before fetch (the page shows nothing)',
      md: 'In the script of this page (the `<script>` inside `PAGE`, to keep everything in one file), the line `const response = fetch(...)` has no `await`. `fetch()` returns a **promise**, a placeholder for an answer that has not arrived. Without `await`, `response` **is** that placeholder, and a promise has no `.json()` method. The mistake is in one line, and the error appears in the next. Click either button: nothing happens on the page. The error appears only in the browser\'s **console** (lesson 3.4), which you open with the developer tools.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

BOOKS = [{"id": 1, "title": "Frankenstein", "author": "Mary Shelley"}]

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book viewer</title>
</head>
<body>
  <h1>Book viewer</h1>
  <button type="button" id="show-1">Show book 1</button>
  <button type="button" id="show-99">Show book 99</button>
  <p id="result">Press a button.</p>

  <script>
    const result = document.querySelector('#result');

    async function showBook(id) {
      const response = fetch(\`/api/books/\${id}\`);
      const book = await response.json();
      result.textContent = \`\${book.title} by \${book.author}\`;
    }

    document.querySelector('#show-1').addEventListener('click', () => showBook(1));
    document.querySelector('#show-99').addEventListener('click', () => showBook(99));
  </script>
</body>
</html>"""


@app.route("/")
def index():
    return PAGE


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    for book in BOOKS:
        if book["id"] == book_id:
            return book
    return {"error": "Not Found"}, 404`,
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['id="show-1"', 'id="show-99"', 'const response = fetch('] }
          },
          {
            method: 'GET',
            path: '/api/books/1',
            expect: { status: 200, json: { id: 1, title: 'Frankenstein', author: 'Mary Shelley' } }
          }
        ]
      },
      error: 'Uncaught (in promise) TypeError: response.json is not a function',
      fix: 'Put `await` in front of `fetch(...)`. The function is already `async`, so `await` is allowed. A good habit: if a variable holds the result of `fetch()` or `response.json()`, it needs `await`. If you print such a variable with `console.log` and see `Promise {<pending>}`, you have forgotten one.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

BOOKS = [{"id": 1, "title": "Frankenstein", "author": "Mary Shelley"}]

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book viewer</title>
</head>
<body>
  <h1>Book viewer</h1>
  <button type="button" id="show-1">Show book 1</button>
  <button type="button" id="show-99">Show book 99</button>
  <p id="result">Press a button.</p>

  <script>
    const result = document.querySelector('#result');

    async function showBook(id) {
      const response = await fetch(\`/api/books/\${id}\`);
      const book = await response.json();
      result.textContent = \`\${book.title} by \${book.author}\`;
    }

    document.querySelector('#show-1').addEventListener('click', () => showBook(1));
    document.querySelector('#show-99').addEventListener('click', () => showBook(99));
  </script>
</body>
</html>"""


@app.route("/")
def index():
    return PAGE


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    for book in BOOKS:
        if book["id"] == book_id:
            return book
    return {"error": "Not Found"}, 404`,
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['id="show-1"', 'id="show-99"', 'const response = await fetch('] }
          },
          {
            method: 'GET',
            path: '/api/books/1',
            expect: { status: 200, json: { id: 1, title: 'Frankenstein', author: 'Mary Shelley' } }
          }
        ]
      }
    },
    {
      title: 'Not checking response.ok (the page shows "undefined")',
      md: 'The script awaits everything correctly, but it never asks whether the request worked. A `404` is a **normal answer** for `fetch()`: it does not throw an error. The body of this `404` is valid JSON, `{"error": "Not Found"}`, so `response.json()` works, and the script reads `book.title` and `book.author` from an object that has neither. In JavaScript, a missing property is `undefined`, and the page shows it as text. Click **Show book 99** to see it.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

BOOKS = [{"id": 1, "title": "Frankenstein", "author": "Mary Shelley"}]

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book viewer</title>
</head>
<body>
  <h1>Book viewer</h1>
  <button type="button" id="show-1">Show book 1</button>
  <button type="button" id="show-99">Show book 99</button>
  <p id="result">Press a button.</p>

  <script>
    const result = document.querySelector('#result');

    async function showBook(id) {
      const response = await fetch(\`/api/books/\${id}\`);
      const book = await response.json();
      result.textContent = \`\${book.title} by \${book.author}\`;
    }

    document.querySelector('#show-1').addEventListener('click', () => showBook(1));
    document.querySelector('#show-99').addEventListener('click', () => showBook(99));
  </script>
</body>
</html>"""


@app.route("/")
def index():
    return PAGE


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    for book in BOOKS:
        if book["id"] == book_id:
            return book
    return {"error": "Not Found"}, 404`,
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['id="show-99"', 'const book = await response.json();'] }
          },
          { method: 'GET', path: '/api/books/99', expect: { status: 404, json: { error: 'Not Found' } } }
        ]
      },
      error: '(no error: the page shows "undefined by undefined", and the server log shows  GET /api/books/99  →  404 NOT FOUND)',
      fix: 'After `await fetch(...)`, check `response.ok`. When it is `false`, show the server\'s message (`book.error`) and `return`. Treat `response.ok` the way Python code treats a status check: the request can arrive and still say no.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

BOOKS = [{"id": 1, "title": "Frankenstein", "author": "Mary Shelley"}]

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book viewer</title>
</head>
<body>
  <h1>Book viewer</h1>
  <button type="button" id="show-1">Show book 1</button>
  <button type="button" id="show-99">Show book 99</button>
  <p id="result">Press a button.</p>

  <script>
    const result = document.querySelector('#result');

    async function showBook(id) {
      const response = await fetch(\`/api/books/\${id}\`);
      const book = await response.json();
      if (!response.ok) {
        result.textContent = \`Error \${response.status}: \${book.error}\`;
        return;
      }
      result.textContent = \`\${book.title} by \${book.author}\`;
    }

    document.querySelector('#show-1').addEventListener('click', () => showBook(1));
    document.querySelector('#show-99').addEventListener('click', () => showBook(99));
  </script>
</body>
</html>"""


@app.route("/")
def index():
    return PAGE


@app.route("/api/books/<int:book_id>")
def get_book(book_id):
    for book in BOOKS:
        if book["id"] == book_id:
            return book
    return {"error": "Not Found"}, 404`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: ['id="show-99"', 'if (!response.ok)'] } },
          { method: 'GET', path: '/api/books/99', expect: { status: 404, json: { error: 'Not Found' } } }
        ]
      }
    },
    {
      title: 'Answering 200 for an error (the client thinks it worked)',
      md: 'The view finds a problem and returns an error message, but it leaves out the status code. A returned dictionary gets the default status `200 OK`. So the answer says "all good" in the status line and "error" in the body. A program that checks only the status (like `response.ok`) believes the book was saved. The page of this lesson would show "Added" for a request that was refused.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return {"error": "The field 'title' is required."}
    book = {"id": len(BOOKS) + 1, "title": title}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune' },
            expect: { status: 201, json: { id: 1, title: 'Dune' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: {},
            expect: { status: 200, json: { error: 'The field \'title\' is required.' } }
          }
        ]
      },
      error: '(no error: the log shows  POST /api/books  →  200 OK  for a request that was refused)',
      fix: 'Add the status: `return {"error": "..."}, 400`. The status code is the **first** thing a client reads, so it has to tell the truth: `400` when the data is bad, `404` when the thing is missing, `201` when something was created.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)
BOOKS = []


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return {"error": "The field 'title' is required."}, 400
    book = {"id": len(BOOKS) + 1, "title": title}
    BOOKS.append(book)
    return book, 201`,
        requests: [
          {
            method: 'POST',
            path: '/api/books',
            json: { title: 'Dune' },
            expect: { status: 201, json: { id: 1, title: 'Dune' } }
          },
          {
            method: 'POST',
            path: '/api/books',
            json: {},
            expect: { status: 400, json: { error: 'The field \'title\' is required.' } }
          }
        ]
      }
    }
  ],
  project: {
    title: 'A quote machine: a random-quote API and a page',
    md: `Build a **quote machine**: a small API that keeps quotes, and a page that shows a **random** one with a button for another. It uses the same ideas as the reading list, plus one new kind of endpoint: an address that does not name one item or all items, but asks for **a random one**.

**Plan.**

| Method | Address | What it does | Success | Failure |
|---|---|---|---|---|
| \`GET\` | \`/api/quotes\` | lists all quotes | \`200\` and a list | none |
| \`GET\` | \`/api/quotes/random\` | one random quote | \`200\` and a quote | \`404\` when there are no quotes yet |
| \`POST\` | \`/api/quotes\` | adds a quote | \`201\` and the new quote | \`400\` bad data |
| \`DELETE\` | \`/api/quotes/<id>\` | removes a quote | \`204\` and an empty body | \`404\` no such quote |
| \`GET\` | \`/\` | the page | \`200\` and HTML | none |

A quote has \`id\`, \`text\` (up to 280 characters) and \`author\` (up to 80 characters). Both text fields are required.

Things to notice in the code:

- **\`/api/quotes/random\` and \`/api/quotes/<int:quote_id>\` do not collide.** The word \`random\` is not a whole number, so \`<int:quote_id>\` never matches it. Even without \`int:\`, Flask would choose the \`random\` route for this address, because it prefers a fixed address over one with a variable part.
- **The random pick** loads the quotes and calls \`random.choice(...)\` (lesson 2.11). That is fine for a few hundred quotes. A big table would let the database pick instead.
- **An empty list is a 404 for \`/random\`**, with a helpful message, because there is no quote to return. The page shows that message as its text.
- **The submit handler** calls \`event.preventDefault()\`, so the browser does not send the form and reload the page.
- **The page checks \`result.ok\`** after every request and shows the server's message when it is \`false\`, as in the reading list. It has no \`innerHTML\` anywhere.

\`\`\`text
quotes/
├── app.py
├── templates/
│   └── index.html
├── static/
│   ├── app.js
│   └── style.css
└── instance/
    └── quotes.db        <- created automatically
\`\`\`

The complete files are in the tabs below. Here are the page's two other files for reading:

**\`templates/index.html\`**

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quote of the moment</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <main>
    <h1>Quote of the moment</h1>

    <blockquote id="quote">Loading...</blockquote>
    <p id="who"></p>
    <button type="button" id="another">Another quote</button>

    <h2>Add a quote</h2>
    <p id="message" role="status"></p>
    <form id="add-form">
      <label for="text">Quote</label>
      <input type="text" id="text" name="text">

      <label for="author">Author</label>
      <input type="text" id="author" name="author">

      <button type="submit">Save quote</button>
    </form>
  </main>
</body>
</html>
\`\`\`

**\`static/app.js\`**

\`\`\`javascript
// app.js: shows a random quote and lets you add new ones.
const quoteText = document.querySelector('#quote');
const quoteAuthor = document.querySelector('#who');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const textInput = document.querySelector('#text');
const authorInput = document.querySelector('#author');

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

async function showRandomQuote() {
  const result = await send('GET', '/api/quotes/random');
  if (!result.ok) {
    quoteText.textContent = result.data.error;
    quoteAuthor.textContent = '';
    return;
  }
  quoteText.textContent = \`"\${result.data.text}"\`;
  quoteAuthor.textContent = \`by \${result.data.author}\`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newQuote = { text: textInput.value, author: authorInput.value };
  const result = await send('POST', '/api/quotes', newQuote);
  message.classList.toggle('error', !result.ok);
  if (!result.ok) {
    message.textContent = result.data.error;
    return;
  }
  form.reset();
  message.textContent = 'Quote saved.';
  await showRandomQuote();
});

document.querySelector('#another').addEventListener('click', showRandomQuote);

showRandomQuote();
\`\`\`

**Try this.** Press **Run app**. The page says "There are no quotes yet." (the \`404\` message from the server). Add a quote: the form clears and a quote appears. Add two more and press **Another quote** a few times. Press **Save quote** with empty boxes and read the red message. Then change the address to \`GET /api/quotes/1\` and see \`405\`: that address only allows \`DELETE\`.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import random

from flask import Flask, render_template, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///quotes.db"

db = SQLAlchemy(app)


class Quote(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(280), nullable=False)
    author = db.Column(db.String(80), nullable=False)

    def to_dict(self):
        return {"id": self.id, "text": self.text, "author": self.author}


with app.app_context():
    db.create_all()


def check_quote(data):
    """Return a message about the first problem, or None when the data is fine."""
    if not isinstance(data, dict):
        return "Send a JSON object with the header Content-Type: application/json."
    for name, limit in (("text", 280), ("author", 80)):
        value = data.get(name)
        if not isinstance(value, str) or not value.strip():
            return f"The field '{name}' is required and must be text."
        if len(value.strip()) > limit:
            return f"The field '{name}' can have at most {limit} characters."
    return None


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/quotes")
def list_quotes():
    query = db.select(Quote).order_by(Quote.id)
    quotes = db.session.execute(query).scalars().all()
    return [quote.to_dict() for quote in quotes]


@app.route("/api/quotes/random")
def random_quote():
    quotes = db.session.execute(db.select(Quote)).scalars().all()
    if not quotes:
        return {"error": "There are no quotes yet."}, 404
    return random.choice(quotes).to_dict()


@app.route("/api/quotes", methods=["POST"])
def create_quote():
    data = request.get_json(silent=True)
    message = check_quote(data)
    if message:
        return {"error": message}, 400

    quote = Quote(text=data["text"].strip(), author=data["author"].strip())
    db.session.add(quote)
    db.session.commit()
    return quote.to_dict(), 201


@app.route("/api/quotes/<int:quote_id>", methods=["DELETE"])
def delete_quote(quote_id):
    quote = db.get_or_404(Quote, quote_id)
    db.session.delete(quote)
    db.session.commit()
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quote of the moment</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <main>
    <h1>Quote of the moment</h1>

    <blockquote id="quote">Loading...</blockquote>
    <p id="who"></p>
    <button type="button" id="another">Another quote</button>

    <h2>Add a quote</h2>
    <p id="message" role="status"></p>
    <form id="add-form">
      <label for="text">Quote</label>
      <input type="text" id="text" name="text">

      <label for="author">Author</label>
      <input type="text" id="author" name="author">

      <button type="submit">Save quote</button>
    </form>
  </main>
</body>
</html>
`,
        'static/app.js': `// app.js: shows a random quote and lets you add new ones.
const quoteText = document.querySelector('#quote');
const quoteAuthor = document.querySelector('#who');
const message = document.querySelector('#message');
const form = document.querySelector('#add-form');
const textInput = document.querySelector('#text');
const authorInput = document.querySelector('#author');

async function send(method, url, body) {
  const options = { method: method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = response.status === 204 ? null : await response.json();
    return { ok: response.ok, data: data };
  } catch (error) {
    return { ok: false, data: { error: 'Something went wrong while talking to the server.' } };
  }
}

async function showRandomQuote() {
  const result = await send('GET', '/api/quotes/random');
  if (!result.ok) {
    quoteText.textContent = result.data.error;
    quoteAuthor.textContent = '';
    return;
  }
  quoteText.textContent = \`"\${result.data.text}"\`;
  quoteAuthor.textContent = \`by \${result.data.author}\`;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const newQuote = { text: textInput.value, author: authorInput.value };
  const result = await send('POST', '/api/quotes', newQuote);
  message.classList.toggle('error', !result.ok);
  if (!result.ok) {
    message.textContent = result.data.error;
    return;
  }
  form.reset();
  message.textContent = 'Quote saved.';
  await showRandomQuote();
});

document.querySelector('#another').addEventListener('click', showRandomQuote);

showRandomQuote();
`,
        'static/style.css': `body {
  font-family: Georgia, serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2a37;
  background: #f4f7fb;
}

h1,
h2 {
  color: #234e8c;
}

blockquote {
  margin: 1rem 0 0.3rem;
  padding: 0.8rem 1rem;
  font-size: 1.3rem;
  background: white;
  border-left: 5px solid #3b78c9;
}

#who {
  margin: 0 0 0.6rem;
  color: #55606e;
}

label {
  display: block;
  margin-top: 0.7rem;
  font-weight: 700;
}

input[type="text"] {
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  margin-top: 0.8rem;
  padding: 0.4rem 0.9rem;
  font-size: 0.95rem;
  background: #3b78c9;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

#message {
  min-height: 1.4rem;
  font-weight: 700;
  color: #1f6b41;
}

#message.error {
  color: #a3261e;
}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Quote of the moment', 'id="another"'] } },
        {
          method: 'GET',
          path: '/api/quotes/random',
          expect: { status: 404, json: { error: 'There are no quotes yet.' } }
        },
        {
          method: 'POST',
          path: '/api/quotes',
          json: { text: 'Small steps still reach the top.', author: 'Anonymous' },
          expect: { status: 201, json: { id: 1, text: 'Small steps still reach the top.', author: 'Anonymous' } }
        },
        {
          method: 'GET',
          path: '/api/quotes/random',
          expect: { status: 200, json: { id: 1, text: 'Small steps still reach the top.', author: 'Anonymous' } }
        },
        {
          method: 'POST',
          path: '/api/quotes',
          json: {},
          expect: { status: 400, json: { error: 'The field \'text\' is required and must be text.' } }
        },
        {
          method: 'POST',
          path: '/api/quotes',
          json: { text: 'x', author: '  ' },
          expect: { status: 400, json: { error: 'The field \'author\' is required and must be text.' } }
        },
        {
          method: 'POST',
          path: '/api/quotes',
          json: {
            text: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            author: 'Anonymous'
          },
          expect: { status: 400, json: { error: 'The field \'text\' can have at most 280 characters.' } }
        },
        {
          method: 'GET',
          path: '/api/quotes',
          expect: { status: 200, json: [{ id: 1, text: 'Small steps still reach the top.', author: 'Anonymous' }] }
        },
        { method: 'GET', path: '/api/quotes/1', expect: { status: 405, json: { error: 'Method Not Allowed' } } },
        { method: 'DELETE', path: '/api/quotes/1', expect: { status: 204 } },
        { method: 'DELETE', path: '/api/quotes/1', expect: { status: 404, json: { error: 'Not Found' } } },
        {
          method: 'GET',
          path: '/api/quotes/random',
          expect: { status: 404, json: { error: 'There are no quotes yet.' } }
        }
      ],
      notes: {
        1: ['Imports Python\'s `random` module.', '`random.choice()` picks the random quote (lesson 2.11).'],
        3: [
          'Imports the Flask tools this app uses.',
          '`render_template` for the page, `request` for the body and the address.'
        ],
        4: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object.'],
        5: ['Imports `HTTPException`.', 'For the one JSON error handler, as in the reading list.'],
        7: ['Creates the app.', 'Everything attaches to it.'],
        8: ['Points the database at `quotes.db` in the instance folder.', 'A separate file from the reading list.'],
        10: ['Creates the `db` object.', 'Models, queries and the session hang off it.'],
        13: ['The model `Quote`, in the table `quote`.', 'The one resource of this API.'],
        14: ['The primary key.', 'It goes in the delete address.'],
        15: ['The quote: up to 280 characters, required.', 'A `String(280)` column.'],
        16: ['The author: up to 80 characters, required.', 'Both fields are required.'],
        18: ['Turns one quote into a dictionary.', 'The same idea as `Book.to_dict()`.'],
        19: ['Builds the dictionary with the three fields.', 'JSON for a quote looks the same everywhere.'],
        22: ['Opens an application context for start-up code.', 'Needed outside a request.'],
        23: [
          'Creates the `quote` table if it is missing.',
          'There are no sample quotes: the list starts empty, so you can see the empty state.'
        ],
        26: [
          'The helper that checks a new quote and returns a message, or `None`.',
          'There is no `PATCH` here, so no `partial` argument.'
        ],
        27: ['A docstring.', 'Says what comes back.'],
        28: ['The body must be a JSON object.', '`None` (no JSON) and a list both fail this test.'],
        29: ['Says what the client should send.', 'One message covers a missing header, broken JSON, and a wrong shape.'],
        30: ['Checks `text` and then `author`, each with its limit.', 'One loop, two sets of rules.'],
        31: ['Gets the value, or `None` when the field is missing.', '`.get()` never raises an error for a missing key.'],
        32: [
          'The value must be text that is not empty.',
          '`None` (missing) and numbers are not text, so one test covers "missing" and "wrong type".'
        ],
        33: ['Names the field.', 'The client can fix it.'],
        34: ['Is it too long?', 'The limit comes from the loop.'],
        35: ['Names the field and the limit.', 'Same shape as the others.'],
        36: ['No problem was found.', 'The callers test `if message:`.'],
        39: ['Registers one handler for every HTTP error.', 'The same handler as in the reading list.'],
        40: ['Defines the handler.', 'It receives the error object.'],
        41: ['Is it an API address?', 'The page keeps Flask\'s HTML error pages.'],
        42: ['Answers in JSON with the real status code.', 'A program can read the status and the message.'],
        43: [
          'Hands back the normal HTML error page for other addresses.',
          'A caught `HTTPException` is a valid response.'
        ],
        46: ['Registers the page.', 'GET only.'],
        47: ['Defines `index()`.', 'Its name is the endpoint name.'],
        48: ['Sends the page frame.', 'JavaScript asks the API for a quote.'],
        51: ['Registers `GET /api/quotes`.', 'The list of all quotes.'],
        52: ['Defines `list_quotes()`.', 'The endpoint name.'],
        53: ['All quotes, lowest id first.', 'A fixed order.'],
        54: ['Runs it and collects the `Quote` objects.', 'The same three calls as before.'],
        55: ['Returns the list of dictionaries.', 'A list becomes a JSON array.'],
        58: [
          'Registers `GET /api/quotes/random`.',
          'This is **not** a quote id. `<int:quote_id>` below only matches whole numbers, so the two addresses cannot be confused.'
        ],
        59: ['Defines `random_quote()`.', 'The endpoint name.'],
        60: ['Loads all quotes.', 'Fine for a few hundred rows. A big table would let the database choose.'],
        61: ['If the list is empty...', 'An empty list counts as false.'],
        62: ['...answers `404` with a helpful message.', 'There is no quote to give. The page shows this text.'],
        63: [
          'Picks one quote at random and returns it as JSON.',
          '`random.choice(list)` returns one item of the list (lesson 2.11).'
        ],
        66: ['Registers `POST /api/quotes`.', 'Same address as the list, different method.'],
        67: ['Defines `create_quote()`.', 'Flask picks it only for a `POST`.'],
        68: ['Reads the JSON body.', '`silent=True` gives `None` on a missing header or broken JSON.'],
        69: ['Checks it.', '`message` is `None` or the first problem.'],
        70: ['If there is a problem...', 'A non-empty text counts as true.'],
        71: ['...answers `400` and the message.', 'Nothing is saved.'],
        73: ['Makes the quote from the checked data.', '`.strip()` removes spaces at the ends.'],
        74: ['Puts it in the session.', 'Not saved yet.'],
        75: ['Commits: the `INSERT` runs.', 'The quote gets its `id`.'],
        76: ['Answers `201 Created` and the new quote.', 'The client gets the new `id`.'],
        79: ['Registers `DELETE /api/quotes/<id>`.', 'Only `DELETE`. A `GET` to this address gets `405`.'],
        80: ['Defines `delete_quote(quote_id)`.', 'The id comes from the address.'],
        81: ['Finds the quote, or stops with a 404.', 'The handler makes it JSON.'],
        82: ['Marks the quote for removal.', 'It stays until the commit.'],
        83: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
        84: ['Answers `204 No Content`.', 'An empty body.'],
        87: ['Runs only for `python app.py`.', 'The usual guard.'],
        88: ['Starts the development server.', 'Your own computer only.']
      }
    },
    output: `Practice browser:
/ : "Quote of the moment" with the text "There are no quotes yet." (the 404 message from /api/quotes/random) and an empty author line
Add the quote "Small steps still reach the top." by Anonymous: a green message "Quote saved." and the quote on the page: "Small steps still reach the top." by Anonymous
Another quote: with one quote in the database, the same quote again. With several, a random one
Save with both boxes empty: a red message "The field 'text' is required and must be text."
/api/quotes/1 with GET: {"error":"Method Not Allowed"} and status 405

Server log (practice area):
GET /  →  200 OK
GET /api/quotes/random  →  404 NOT FOUND
POST /api/quotes  body: {"text":"Small steps still reach the top.","author":"Anonymous"}  →  201 CREATED
GET /api/quotes/random  →  200 OK
GET /api/quotes/random  →  200 OK
POST /api/quotes  body: {"text":"","author":""}  →  400 BAD REQUEST

JSON:
GET /api/quotes/random  (empty database)  →  404
{"error":"There are no quotes yet."}

POST /api/quotes  →  201
{"author":"Anonymous","id":1,"text":"Small steps still reach the top."}

GET /api/quotes  →  200
[{"author":"Anonymous","id":1,"text":"Small steps still reach the top."}]

DELETE /api/quotes/1  →  204
(no body)

DELETE /api/quotes/1 again  →  404
{"error":"Not Found"}`
  },
  exercise: {
    md: `A small shelf API already lists books at \`GET /api/books\`. Your task is to add a **filter**, using the query string you met in lesson 4.6:

- \`GET /api/books\` gives every book, as before.
- \`GET /api/books?read=true\` gives only the books that are marked as read.
- \`GET /api/books?read=false\` gives only the books that are not.
- Any other value, such as \`?read=maybe\`, answers \`400\` with \`{"error": "The parameter 'read' must be true or false."}\`.

Complete \`list_books()\` in **\`app.py\`** by following the three \`TODO\` comments:

1. **TODO 1.** Read the value with \`request.args.get("read")\`. It is \`None\` when the address has no \`?read=...\` part. Keep it in a variable.
2. **TODO 2.** Start from the query that is already there. If the value is \`"true"\`, add \`.where(Book.read == True)\`. If it is \`"false"\`, add \`.where(Book.read == False)\`. (Lesson 5.4 explains why \`==\` works inside \`where\`.)
3. **TODO 3.** If the value is **not** \`None\` and is neither of those two texts, return the \`400\` error shown above.

Press **Run app** and try \`/api/books\`, \`/api/books?read=true\`, \`/api/books?read=false\` and \`/api/books?read=maybe\`. Look at the status in the log for each.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shelf.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
            Book(title="Dracula", author="Bram Stoker"),
            Book(title="Emma", author="Jane Austen", read=True),
        ])
        db.session.commit()


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/api/books")
def list_books():
    # TODO 1: read the query string value "read" (it may be missing)
    # TODO 2: "true" keeps only read books, "false" keeps only unread books
    # TODO 3: any other value gives a 400 JSON error
    query = db.select(Book).order_by(Book.id)
    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        {
          method: 'GET',
          path: '/api/books',
          expect: {
            status: 200,
            json: [
              { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
              { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true },
              { id: 3, title: 'Dracula', author: 'Bram Stoker', read: false },
              { id: 4, title: 'Emma', author: 'Jane Austen', read: true }
            ]
          }
        }
      ]
    },
    hints: [
      '`request.args.get("read")` gives a string, or `None` when there is no `?read=` in the address. Store it in a variable first.',
      'The query that is already there starts with `db.select(Book).order_by(Book.id)`. Reassign it: `query = query.where(Book.read == True)`. `.where()` returns a new query, and the old one stays the same.',
      'Order the checks: `if read_text == "true"`, then `elif read_text == "false"`, then `elif read_text is not None` for the error. The last one must come after the first two.',
      'The error is a dictionary and a status, as everywhere else: `return {"error": "The parameter \'read\' must be true or false."}, 400`.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from werkzeug.exceptions import HTTPException

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shelf.db"
db = SQLAlchemy(app)


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    author = db.Column(db.String(80), nullable=False)
    read = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "author": self.author, "read": self.read}


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        db.session.add_all([
            Book(title="Frankenstein", author="Mary Shelley"),
            Book(title="The Hobbit", author="J. R. R. Tolkien", read=True),
            Book(title="Dracula", author="Bram Stoker"),
            Book(title="Emma", author="Jane Austen", read=True),
        ])
        db.session.commit()


@app.errorhandler(HTTPException)
def handle_http_error(error):
    if request.path.startswith("/api/"):
        return {"error": error.name}, error.code
    return error


@app.route("/api/books")
def list_books():
    read_text = request.args.get("read")

    query = db.select(Book).order_by(Book.id)
    if read_text == "true":
        query = query.where(Book.read == True)
    elif read_text == "false":
        query = query.where(Book.read == False)
    elif read_text is not None:
        return {"error": "The parameter 'read' must be true or false."}, 400

    books = db.session.execute(query).scalars().all()
    return [book.to_dict() for book in books]


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        {
          method: 'GET',
          path: '/api/books',
          expect: {
            status: 200,
            json: [
              { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
              { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true },
              { id: 3, title: 'Dracula', author: 'Bram Stoker', read: false },
              { id: 4, title: 'Emma', author: 'Jane Austen', read: true }
            ]
          }
        },
        {
          method: 'GET',
          path: '/api/books?read=true',
          expect: {
            status: 200,
            json: [
              { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien', read: true },
              { id: 4, title: 'Emma', author: 'Jane Austen', read: true }
            ]
          }
        },
        {
          method: 'GET',
          path: '/api/books?read=false',
          expect: {
            status: 200,
            json: [
              { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: false },
              { id: 3, title: 'Dracula', author: 'Bram Stoker', read: false }
            ]
          }
        },
        {
          method: 'GET',
          path: '/api/books?read=maybe',
          expect: { status: 400, json: { error: 'The parameter \'read\' must be true or false.' } }
        },
        {
          method: 'GET',
          path: '/api/books?read=',
          expect: { status: 400, json: { error: 'The parameter \'read\' must be true or false.' } }
        }
      ]
    },
    solutionMd: `- \`request.args.get("read")\` gives the text after \`read=\`, or \`None\` when the address has no such part. It never raises an error for a missing key, so a plain \`GET /api/books\` still works.
- \`query\` starts as "all books, sorted by id". Each \`if\` **adds** a \`.where(...)\` to it, and \`elif\` makes sure only one of them applies. \`query = query.where(...)\` is needed because \`.where()\` returns a **new** query and does not change the old one.
- The last \`elif read_text is not None\` catches every other value. It must come **after** the two good cases, or it would catch \`"true"\` and \`"false"\` too. The function returns \`400\` and the JSON error before the database is asked anything.
- The query string is text. The code compares with \`"true"\` and \`"false"\`, written in lowercase, because that is what \`?read=true\` sends.
- The filter is a good example of REST habits: the address still names the resource (\`/api/books\`), and the part after \`?\` only narrows it down.`,
    output: `GET /api/books  →  200 OK, all four books
GET /api/books?read=true  →  200 OK
[{"author":"J. R. R. Tolkien","id":2,"read":true,"title":"The Hobbit"},{"author":"Jane Austen","id":4,"read":true,"title":"Emma"}]

GET /api/books?read=false  →  200 OK
[{"author":"Mary Shelley","id":1,"read":false,"title":"Frankenstein"},{"author":"Bram Stoker","id":3,"read":false,"title":"Dracula"}]

GET /api/books?read=maybe  →  400 BAD REQUEST
{"error":"The parameter 'read' must be true or false."}`
  },
  quiz: [
    {
      q: 'Which address and method follow the habits of a REST API for deleting the book with id 7?',
      answer: 1,
      options: [
        [
          '`GET /api/deleteBook?id=7`',
          'No. A `GET` must only read (lesson 5.5, "safe method"), and a REST address names a thing, not an action. Robots that follow links would delete books.'
        ],
        ['`DELETE /api/books/7`', 'Yes. The address is the noun (book 7), and the method is the verb (delete).'],
        [
          '`POST /api/books/7/remove`',
          'No. It would work, but it puts the verb in the address, and the method `POST` is for creating. REST uses the method for the verb.'
        ],
        ['`PATCH /api/books`', 'No. `PATCH` changes part of one thing, and this address does not say which book.']
      ]
    },
    {
      q: 'A client sends a good `POST` and the new book is saved. Which status code fits best?',
      answer: 2,
      options: [
        [
          '`200 OK`',
          'It is not wrong, but it is less exact. `200` means "here is what you asked for". There is a code for "I made something new".'
        ],
        [
          '`204 No Content`',
          'No. `204` means the answer has no body. The client needs the new book, with its `id`, so the answer has a body.'
        ],
        ['`201 Created`', 'Yes. `201` tells the client that a new thing now exists. The body holds the new book.'],
        ['`302 Found`', 'No. `302` is a redirect for a browser. An API client wants the data, not another address.']
      ]
    },
    {
      q: 'A page calls `await fetch("/api/books/99")` and the server answers `404` with `{"error": "Not Found"}`. What happens?',
      answer: 0,
      options: [
        [
          '`fetch` finishes normally. `response.ok` is `false`, and `response.status` is `404`.',
          'Yes. The server did answer, so `fetch` counts it as a success. Your code has to check `response.ok`.'
        ],
        [
          '`fetch` throws an error, and the code after it never runs.',
          'No. `fetch` only throws when no answer arrives at all, for example when the server is not running.'
        ],
        [
          '`fetch` returns `null`.',
          'No. It returns a response object, even for a `404`. The body is still there to read.'
        ],
        [
          'The browser shows its own "Not Found" page.',
          'No. `fetch` runs in the background. The page stays as it is, and only your code decides what to show.'
        ]
      ]
    },
    {
      q: 'Why does `app.js` put a book title on the page with `textContent` and not with `innerHTML`?',
      answer: 3,
      options: [
        ['`textContent` runs faster.', 'No. Speed is not the reason. Safety is.'],
        [
          '`innerHTML` is not allowed on a `<span>`.',
          'No. It is allowed, and it works. That is the problem: it works on text that should never be treated as HTML.'
        ],
        [
          '`textContent` makes the title bold.',
          'No. `textContent` adds no styling. It shows the characters as they are.'
        ],
        [
          'A title is typed by a visitor, and `innerHTML` would treat tags in it as real HTML, which can run code in other visitors\' browsers.',
          'Yes. That attack is called XSS. `textContent` shows `<` and `>` as plain characters, so the text can never become code.'
        ]
      ]
    },
    {
      q: 'A page sends `fetch("/api/books", { method: "POST", body: JSON.stringify(book) })` and Flask answers `415 Unsupported Media Type`. What is missing?',
      answer: 1,
      options: [
        [
          '`db.session.commit()` on the server.',
          'No. The request is refused at `request.get_json()`, before the code reaches the database.'
        ],
        [
          'The header `Content-Type: application/json` in the `fetch` options.',
          'Yes. Without it, `fetch` labels a string body `text/plain`, and `request.get_json()` refuses a body that is not labeled as JSON.'
        ],
        [
          '`await` before `JSON.stringify`.',
          'No. `JSON.stringify` gives text at once. Only `fetch()` and `response.json()` need `await`.'
        ],
        [
          'The method should be `PATCH`.',
          'No. `POST` is the right method for creating a book. The method is not the problem.'
        ]
      ]
    }
  ],
  recap: [
    'An **API** is a way for programs to talk. A **REST** API follows common habits: **nouns in the address** (`/api/books/3`), **methods as verbs** (`GET`, `POST`, `PATCH`, `DELETE`), **JSON in and out**, and **status codes** that tell the result.',
    'Plan first: a table of the resource\'s fields and a table of endpoints with the method, address, success status and failure status. Decide the shape of errors once: `{"error": "..."}`.',
    'A Flask view that returns a **dictionary or a list** sends JSON. Turn a model into a dictionary with a `to_dict()` method. One `@app.errorhandler(HTTPException)` can answer every error in JSON for `/api/` addresses.',
    'Read JSON with `request.get_json(silent=True)`, which gives `None` for a missing header or broken JSON. Check the data in one function, and answer `400` with a message that says what to fix.',
    'Use the right status code: `200` for a read or a change, `201` for something created, `204` with an empty body for a delete, `400` for bad data, `404` for something missing. The status must tell the truth.',
    '`PATCH` changes only the fields that are sent. `PUT` replaces the whole item. Look the item up first, so a missing item is a `404` before anything else.',
    'In the page, `fetch(url, { method, headers, body })` sends data: set `Content-Type: application/json` and use `JSON.stringify`. Use `await` for `fetch()` and `response.json()`. `fetch` does **not** throw for `404` or `500`: check `response.ok`.',
    'Build elements with `createElement` and show text with `textContent`. `innerHTML` with visitor text allows **XSS**.',
    'Try an API without a browser with `Invoke-RestMethod` or `curl.exe` (PowerShell), `curl` (macOS and Linux), or Python\'s `urllib.request`. This API has **no login**: anyone who can reach it can change the data. Lesson 7.4 covers security.'
  ]
};
