/* Module 7, lesson 2: Basic testing with pytest. */
window.LESSONS = window.LESSONS || {};

(function () {
  // Files and reports that this lesson shows in more than one place.
  const SHIP_BUG = `def shipping_cost(total):
    """Orders of 50 dollars or more ship for free. Smaller orders pay 5 dollars."""
    if total > 50:
        return 0
    return 5
`;
  const SHIP_OK = `def shipping_cost(total):
    """Orders of 50 dollars or more ship for free. Smaller orders pay 5 dollars."""
    if total >= 50:
        return 0
    return 5
`;
  const SHIP_TEST2 = `from shipping import shipping_cost


def test_small_order_pays_for_shipping():
    # Arrange: prepare what the test needs
    total = 20

    # Act: do the one thing you want to check
    cost = shipping_cost(total)

    # Assert: compare the result with what you expect
    assert cost == 5


def test_big_order_ships_for_free():
    assert shipping_cost(80) == 0
`;
  const SHIP_TEST3 = `from shipping import shipping_cost


def test_small_order_pays_for_shipping():
    # Arrange: prepare what the test needs
    total = 20

    # Act: do the one thing you want to check
    cost = shipping_cost(total)

    # Assert: compare the result with what you expect
    assert cost == 5


def test_big_order_ships_for_free():
    assert shipping_cost(80) == 0


def test_order_of_exactly_50_ships_for_free():
    assert shipping_cost(50) == 0
`;
  const QTY = `def read_quantity(text):
    """Turn form text into a whole number from 1 to 10. Raise ValueError for anything else."""
    number = int(text)
    if number < 1 or number > 10:
        raise ValueError("Please choose a number from 1 to 10.")
    return number
`;
  const TEA_APP = `from flask import Flask, jsonify, redirect, request, url_for

app = Flask(__name__)

TEAS = {"green": 3, "black": 2}


@app.route("/")
def home():
    return "<h1>Welcome to the tea shop</h1>"


@app.route("/api/teas")
def api_teas():
    return jsonify(TEAS)


@app.route("/order", methods=["POST"])
def order():
    tea = request.form.get("tea", "").strip()
    if tea not in TEAS:
        return "Sorry, we do not have that tea.", 400
    return redirect(url_for("thanks"))


@app.route("/thanks")
def thanks():
    return "<h1>Thank you for your order!</h1>"


if __name__ == "__main__":
    app.run(debug=True)
`;
  const NOTES_APP = `import os

from flask import Flask, jsonify, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///notes.db")

db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(200), nullable=False)


with app.app_context():
    db.create_all()


def all_notes():
    query = db.select(Note).order_by(Note.id)
    return db.session.execute(query).scalars().all()


@app.route("/")
def index():
    return render_template("index.html", notes=all_notes(), error="")


@app.route("/add", methods=["POST"])
def add():
    text = request.form.get("text", "").strip()
    if not text:
        return render_template("index.html", notes=all_notes(), error="Please write something."), 400
    db.session.add(Note(text=text))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/api/notes")
def api_notes():
    return jsonify([{"id": note.id, "text": note.text} for note in all_notes()])


if __name__ == "__main__":
    app.run(debug=True)
`;
  const NOTES_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My notes</title>
</head>
<body>
  <h1>My notes</h1>

  {% if error %}
  <p>{{ error }}</p>
  {% endif %}

  <form method="post" action="{{ url_for('add') }}">
    <label for="text">New note</label>
    <input id="text" name="text">
    <button>Save</button>
  </form>

  <ul>
    {% for note in notes %}
    <li>{{ note.text }}</li>
    {% else %}
    <li>No notes yet.</li>
    {% endfor %}
  </ul>
</body>
</html>
`;
  const CONFTEST = `import os

os.environ["DATABASE_URL"] = "sqlite:///:memory:"

import pytest

from app import app, db


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.app_context():
        assert db.engine.url.database == ":memory:", "Stop: this is not the test database"
        db.drop_all()
        db.create_all()
    return app.test_client()
`;
  const NOTES_TEST = `from app import Note, app, db


def test_first_visit_shows_an_empty_list(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "No notes yet." in response.text


def test_added_note_appears_on_the_page(client):
    response = client.post("/add", data={"text": "Buy milk"}, follow_redirects=True)
    assert response.status_code == 200
    assert "Buy milk" in response.text
    assert "No notes yet." not in response.text


def test_added_note_is_in_the_database(client):
    client.post("/add", data={"text": "Buy milk"})
    with app.app_context():
        notes = db.session.execute(db.select(Note)).scalars().all()
        assert len(notes) == 1
        assert notes[0].text == "Buy milk"


def test_empty_note_is_refused(client):
    response = client.post("/add", data={"text": "   "})
    assert response.status_code == 400
    assert "Please write something." in response.text
    assert client.get("/api/notes").json == []


def test_api_returns_the_notes(client):
    client.post("/add", data={"text": "Buy milk"})
    client.post("/add", data={"text": "Call grandma"})
    response = client.get("/api/notes")
    assert response.json == [
        {"id": 1, "text": "Buy milk"},
        {"id": 2, "text": "Call grandma"},
    ]
`;
  const TODO_APP = `import os

from flask import Flask, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///todo.db")

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def show_list(error="", status=200):
    tasks = db.session.execute(db.select(Task).order_by(Task.id)).scalars().all()
    left = len([task for task in tasks if not task.done])
    return render_template("index.html", tasks=tasks, left=left, error=error), status


@app.route("/")
def index():
    return show_list()


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    if not title:
        return show_list(error="Please enter a title.", status=400)
    db.session.add(Task(title=title))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = True
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete(task_id):
    task = db.get_or_404(Task, task_id)
    db.session.delete(task)
    db.session.commit()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)
`;
  const TODO_APP_FIXED = `import os

from flask import Flask, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///todo.db")

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def show_list(error="", status=200):
    tasks = db.session.execute(db.select(Task).order_by(Task.id)).scalars().all()
    left = len([task for task in tasks if not task.done])
    return render_template("index.html", tasks=tasks, left=left, error=error), status


@app.route("/")
def index():
    return show_list()


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    if not title:
        return show_list(error="Please enter a title.", status=400)
    db.session.add(Task(title=title))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete(task_id):
    task = db.get_or_404(Task, task_id)
    db.session.delete(task)
    db.session.commit()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)
`;
  const TODO_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>To-do</title>
</head>
<body>
  <h1>My tasks</h1>
  <p>Tasks left: {{ left }}</p>

  {% if error %}
  <p>{{ error }}</p>
  {% endif %}

  <form method="post" action="{{ url_for('add') }}">
    <label for="title">New task</label>
    <input id="title" name="title">
    <button>Add</button>
  </form>

  <ul>
    {% for task in tasks %}
    <li>
      {{ task.title }}
      <form method="post" action="{{ url_for('toggle', task_id=task.id) }}">
        <button>{{ "Undo" if task.done else "Done" }}</button>
      </form>
      <form method="post" action="{{ url_for('delete', task_id=task.id) }}">
        <button>Delete</button>
      </form>
    </li>
    {% else %}
    <li>Nothing to do.</li>
    {% endfor %}
  </ul>
</body>
</html>
`;
  const TODO_TEST = `from app import Task, app, db


def is_done(task_id):
    with app.app_context():
        return db.session.get(Task, task_id).done


def test_new_list_is_empty(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "Nothing to do." in response.text


def test_add_a_task(client):
    response = client.post("/add", data={"title": "Buy milk"}, follow_redirects=True)
    assert "Buy milk" in response.text
    assert "Tasks left: 1" in response.text


def test_empty_title_is_refused(client):
    response = client.post("/add", data={"title": "  "})
    assert response.status_code == 400
    assert "Please enter a title." in response.text


def test_done_button_marks_the_task(client):
    client.post("/add", data={"title": "Buy milk"})
    client.post("/task/1/toggle")
    assert is_done(1) == True


def test_undo_button_opens_the_task_again(client):
    client.post("/add", data={"title": "Buy milk"})
    client.post("/task/1/toggle")
    client.post("/task/1/toggle")
    assert is_done(1) == False


def test_delete_removes_the_task(client):
    client.post("/add", data={"title": "Buy milk"})
    response = client.post("/task/1/delete", follow_redirects=True)
    assert "Buy milk" not in response.text


def test_opening_the_delete_address_deletes_nothing(client):
    client.post("/add", data={"title": "Buy milk"})
    assert client.get("/task/1/delete").status_code == 405
    assert "Buy milk" in client.get("/").text


def test_unknown_task_is_404(client):
    assert client.post("/task/99/toggle").status_code == 404
    assert client.post("/task/99/delete").status_code == 404
`;
  const INIT_BUG = `def initials(name):
    """Turn "Ada Lovelace" into "AL"."""
    result = ""
    for part in name.split(" "):
        result += part[0].upper()
    return result
`;
  const INIT_OK = `def initials(name):
    """Turn "Ada Lovelace" into "AL". Raise ValueError when there is no name."""
    parts = name.split()
    if not parts:
        raise ValueError("Please enter a name.")
    result = ""
    for part in parts:
        result += part[0].upper()
    return result
`;
  const OUT_SHIP_PASS = `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\\Users\\sam\\shop-tests
collected 2 items

test_shipping.py ..                                                      [100%]

============================== 2 passed in 0.04s ==============================`;
  const OUT_SHIP_FAIL = `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\\Users\\sam\\shop-tests
collected 3 items

test_shipping.py ..F                                                     [100%]

================================== FAILURES ===================================
___________________ test_order_of_exactly_50_ships_for_free ___________________

    def test_order_of_exactly_50_ships_for_free():
>       assert shipping_cost(50) == 0
E       assert 5 == 0
E        +  where 5 = shipping_cost(50)

test_shipping.py:20: AssertionError
=========================== short test summary info ===========================
FAILED test_shipping.py::test_order_of_exactly_50_ships_for_free - assert 5 == 0
========================= 1 failed, 2 passed in 0.13s =========================`;
  const CAFE_BUG = `from flask import Flask, render_template, request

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
        total = total * 0.1
    app.logger.info(f"Order: {quantity} x {item} = {total:.2f}")
    return render_template("order.html", item=item, quantity=quantity, total=f"{total:.2f}")


if __name__ == "__main__":
    app.run(debug=True)
`;
  const OUT_CAFE = `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\\Users\\sam\\cafe
collected 2 items

test_app.py F.                                                           [100%]

================================== FAILURES ===================================
____________________ test_six_coffees_get_ten_percent_off _____________________

    def test_six_coffees_get_ten_percent_off():
        client = app.test_client()
        response = client.post("/order", data={"item": "coffee", "quantity": "6"})
>       assert "Total to pay: <strong>18.90</strong>" in response.text
E       assert 'Total to pay: <strong>18.90</strong>' in '<!doctype html>\\n<html lang="en">\\n<head>\\n  <meta charset="utf-8">\\n  <title>Your order</title>\\n</head>\\n<body>\\n  ...fee</p>\\n  <p>Total to pay: <strong>2.10</strong></p>\\n  <p><a href="/">Order something else</a></p>\\n</body>\\n</html>'
E        +  where '<!doctype html>\\n<html lang="en">\\n<head>\\n  <meta charset="utf-8">\\n  <title>Your order</title>\\n</head>\\n<body>\\n  ...fee</p>\\n  <p>Total to pay: <strong>2.10</strong></p>\\n  <p><a href="/">Order something else</a></p>\\n</body>\\n</html>' = <WrapperTestResponse 256 bytes [200 OK]>.text

test_app.py:7: AssertionError
=========================== short test summary info ===========================
FAILED test_app.py::test_six_coffees_get_ten_percent_off - assert 'Total to p...
========================= 1 failed, 1 passed in 0.20s =========================`;

  window.LESSONS['m7-2'] = {
    id: 'm7-2',
    minutes: 100,
    goal: [
      'explain what an [[automated test|automated test]] is, and why clicking through your app by hand is not enough',
      'write test functions with `assert`, run them with `python -m pytest`, and choose tests with `-q`, `-v` and `-k`',
      'read a FAILED report line by line, and find the wrong value in the lines that start with `E`',
      'test [[edge cases|edge case]] and expected errors, with `pytest.raises` and `pytest.mark.parametrize`',
      'test a Flask app without a browser, with the [[test client]] and a [[fixture]]',
      'give your tests their own temporary database, so that your real data is never touched',
      'turn a bug into a [[regression test]], and say what tests cannot prove'
    ],
    analogy: {
      icon: '🚗',
      md: `Picture a **garage** where cars are repaired.

- A mechanic changes the brakes. Did that break anything else? To be sure, somebody walks around the car with a **checklist**: lights, horn, wipers, brakes, seat belts.
- Doing this by hand takes ten minutes. On a busy day, people skip it. ("I only touched the brakes!") That is the day the lights stop working.
- Now imagine a **robot** that runs the whole checklist in one second, after every repair, and never gets bored. It prints a list: "lights OK, horn OK, wipers FAILED: they should move, but they stayed still."

The checklist is your set of **tests**. The robot is **pytest**. One more thing is true for both: the robot checks **only what is on the list**. If nobody wrote "radio" on it, a broken radio goes unnoticed.`
    },
    explain: `### The problem: checking by hand

Think of the to-do app from lesson [6.1](#/lesson/m6-1). After every change, you want to know that it still works. So you open the browser, add a task, try an empty title, press **Done**, press **Undo**, delete a task, and look at the filters. That takes a few minutes. You do it once, maybe twice. After the tenth change, you check only the part you worked on.

This is how old features break without anyone noticing.

### The idea: a program that checks a program

An **[[automated test]]** (from now on: a *test*) is a small piece of code that **runs another piece of code and checks the result**. You write it once. After that, the computer repeats the check in a fraction of a second, as often as you like.

Tests give you three things:

- **Courage to change code.** You run the tests, and seconds later you know whether something you did not think about is broken.
- **A precise report.** Not "something is wrong", but "this function gave 5, and 0 was expected".
- **A description of what the code should do.** The name \`test_empty_title_is_refused\` tells the next reader a rule of your app. The next reader is often you, half a year later.

### What a test looks like

Most tests have the same three steps. In English they all start with an A, which makes them easy to remember:

| Step | Question | Example |
|---|---|---|
| **Arrange** | What do I need first? | an order of 20 dollars |
| **Act** | What is the one thing I want to check? | work out the shipping cost |
| **Assert** | What should have come out? | the cost must be 5 |

The last step uses a Python word that is new in this course: **[[assert]]**. It means "I claim that this is true".

\`\`\`python
assert 2 + 2 == 4     # true: nothing happens, the program goes on
assert 2 + 2 == 5     # false: Python stops here with an AssertionError
\`\`\`

After \`assert\` comes a [[condition]], exactly like the one after \`if\`. When it is true, nothing happens. When it is false, Python raises an \`AssertionError\`. That is the whole trick behind a test: **a test that reaches its end without an error has passed.**

:::note assert is for tests
Do not use \`assert\` to check what visitors type into your app. Python can be started in a mode that skips every \`assert\`. For checks inside the app, use \`if\`, as you did in lesson [4.6](#/lesson/m4-6).
:::

### What pytest does for you

You could write such checks with plain Python. **[[pytest]]** is a [[package]] that takes over the boring parts. It

1. **finds** your tests by their names,
2. **runs** each one, and carries on when one of them fails,
3. **reports** what passed and what failed, and shows the values behind a failed \`assert\`.

pytest finds tests by **name**, so the names are rules, not a matter of taste:

| Thing | Name | Example |
|---|---|---|
| a file with tests | starts with \`test_\` (or ends with \`_test.py\`) | \`test_shipping.py\` |
| a test function | starts with \`test\` (we always write \`test_\`) | \`def test_big_order_ships_for_free():\` |

A file or a function with another name is **skipped without a warning**. Many beginners are surprised by this, so there is a common mistake about it further down.

:::tip Errors are clues, not failures
In this lesson you will see tests fail **on purpose**. A failing test is good news: it found the problem before a visitor did.
:::`,
    sections: [
      {
        h: 'Install pytest',
        md: `You can do this whole lesson in your browser: the practice areas below run real pytest on this page. To use pytest in your own projects, install it on your computer. It is an ordinary package, so it goes into the [[virtual environment]] of your project (lesson [1.5](#/lesson/m1-5)).

Make a new practice folder called \`shop-tests\` and install pytest in it. The first tests need only pytest. The Flask packages in the same command are for the web apps later in this lesson.

Each of those apps gets a folder of its own, with its own environment. To try one on your computer, open a new terminal window and repeat the same steps with the name of that folder.

What the new commands do:

- **\`python -m pip install pytest flask flask-sqlalchemy\`** installs three packages into the active environment. **\`-m pip\`** runs the \`pip\` that belongs to this Python. **\`install\`** is the action, and the names after it are the packages.
- **\`python -m pytest --version\`** checks the install. **\`-m pytest\`** means "run the package pytest as a program". **\`--version\`** means "print your version number and stop". Your number may be higher than the one shown here, because new versions come out several times a year ([list of changes](https://docs.pytest.org/en/stable/changelog.html)).`,
        tabs: [
          {
            label: 'Windows (PowerShell)',
            md: `\`\`\`terminal
$ mkdir shop-tests
$ cd shop-tests
$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
(.venv) $ python -m pip install pytest flask flask-sqlalchemy
(.venv) $ python -m pytest --version
pytest 9.2.0
\`\`\`

\`pip\` prints many lines while it works. They are left out here. If PowerShell says that running scripts is disabled, lesson [1.5](#/lesson/m1-5) has the one-time fix.`
          },
          {
            label: 'macOS and Linux',
            md: `\`\`\`terminal
$ mkdir shop-tests
$ cd shop-tests
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install pytest flask flask-sqlalchemy
(.venv) $ python -m pytest --version
pytest 9.2.0
\`\`\`

\`pip\` prints many lines while it works. They are left out here. Before the environment is active, use \`python3\`. After \`(.venv)\` appears, \`python\` is the one inside the environment.`
          }
        ]
      },
      {
        h: 'Your first two tests',
        md: `A small web shop has a rule: **orders of 50 dollars or more ship for free, and smaller orders pay 5 dollars.** The code is one function. It lives in its own file, and the tests live in a second file next to it:

\`\`\`text
shop-tests/
├── .venv/
├── shipping.py          <- the code
└── test_shipping.py     <- the tests
\`\`\`

Save this as \`shipping.py\`:

\`\`\`python
${SHIP_BUG}\`\`\`

The tests are in the code block below (\`test_shipping.py\`). The first one is written the long way, with the three steps as comments. The second one does the same three steps in a single line. Both styles are fine.

Then run pytest. On your computer, type this in the folder \`shop-tests\`:

\`\`\`terminal
(.venv) $ python -m pytest
${OUT_SHIP_PASS}
\`\`\`

Read it from the top:

- **\`platform ...\`** shows your system and the versions. **\`rootdir\`** is the folder where pytest works. Both lines look different on every computer.
- **\`collected 2 items\`** means that pytest found two tests. Always look at this number. If it is lower than you expect, a name is wrong.
- **\`test_shipping.py ..\`** is one line per file. Each **dot** is a test that passed. \`[100%]\` is the progress.
- **\`2 passed\`** is the result.

You see the same report when you press **Run tests** in the practice area under the code. The version numbers differ there, and its lines can be a little shorter, so that they fit into the box.

:::why Why python -m pytest, and not only pytest?
Both exist. \`python -m pytest\` has two advantages: it always uses the pytest of the active environment, and it lets your tests import files from the folder you are in, even when you later move the tests into a folder of their own.
:::`,
        code: {
          lang: 'python',
          file: 'test_shipping.py',
          src: SHIP_TEST2,
          run: { pytest: true, files: { 'shipping.py': SHIP_BUG } },
          output: OUT_SHIP_PASS,
          notes: {
            1: ['Imports the function we want to test.', 'A test file is an ordinary Python file. `shipping` is the file `shipping.py` next to it (lesson 2.11).'],
            4: ['A test: a function whose name starts with `test_`.', 'pytest finds it by its name and calls it. The rest of the name says which rule is checked. Long names are good here, because they appear in the report.'],
            6: ['Arrange: an order of 20 dollars.', 'A clearly small order, far below the limit.'],
            9: ['Act: calls the function once and keeps the answer.', 'This is the one thing the test is about.'],
            12: ['Assert: claims that the answer is 5.', 'If the function returns anything else, this line raises an `AssertionError`, and the test fails.'],
            15: ['A second test, for the other half of the rule.', 'Each test checks one rule. When it fails, its name already tells you what is broken.'],
            16: ['Arrange, act and assert in one line.', 'For a short check, this is easier to read than three lines.']
          }
        }
      },
      {
        h: 'Reading a FAILED report, line by line',
        md: `Two tests pass. Is the shop correct? Look at the rule again: orders of 50 dollars **or more** ship for free. Nobody has checked an order of **exactly 50** yet. The place where a rule changes from one answer to another is where bugs like to hide. So we add a third test. The complete new \`test_shipping.py\` is in the code block below. Only the last test is new.

This is the report:

\`\`\`terminal
(.venv) $ python -m pytest
${OUT_SHIP_FAIL}
\`\`\`

It looks like a lot. Take it in pieces:

| Line in the report | What it tells you |
|---|---|
| \`test_shipping.py ..F\` | Two dots and an **F**: the first two tests passed, the third one **failed**. |
| \`FAILURES\` | From here on, pytest explains each failed test. |
| \`___ test_order_of_exactly_50_ships_for_free ___\` | The name of the failed test. |
| the line with \`>\` | The line of your test that failed. |
| \`E       assert 5 == 0\` | **The most important line.** \`E\` stands for error. pytest filled in the real value: the left side was \`5\`, and the right side is \`0\`. |
| \`E        +  where 5 = shipping_cost(50)\` | Where the \`5\` came from: the call \`shipping_cost(50)\` returned it. |
| \`test_shipping.py:20: AssertionError\` | File, line number and type of the error. |
| \`short test summary info\` | One line per failed test. With many tests, start reading here. |
| \`1 failed, 2 passed\` | The result. |

So the order of reading is: **the summary at the bottom, then the \`E\` lines, then the \`>\` line.**

Now ask the question that beginners often forget: **who is wrong, the code or the test?** The rule says "50 dollars or more". The test expects \`0\` for 50 dollars. That fits the rule, so the test is right and the code is wrong. The code says \`total > 50\`, which means *more than* 50. It must say \`total >= 50\`. The complete corrected \`shipping.py\`:

\`\`\`python
${SHIP_OK}\`\`\`

:::tip Try it now
In the practice area below, press **Run tests** and find the \`E\` line. Then open the tab \`shipping.py\`, change \`>\` to \`>=\`, and run again. You see \`3 passed\`.
:::

Would you have found this by clicking? Only if you had tried an order of exactly 50 dollars.`,
        code: {
          lang: 'python',
          file: 'test_shipping.py',
          src: SHIP_TEST3,
          run: { pytest: true, files: { 'shipping.py': SHIP_BUG }, fixed: { 'shipping.py': SHIP_OK } },
          output: OUT_SHIP_FAIL,
          notes: {
            1: ['Imports the function we want to test.', 'The same line as before. The test file changed, the import did not.'],
            4: ['The first test, unchanged.', 'Old tests stay when you add new ones. They keep checking the old rules.'],
            6: ['Arrange: an order of 20 dollars.', 'Far below the limit.'],
            9: ['Act: works out the shipping cost.', 'One call, one answer.'],
            12: ['Assert: a small order pays 5 dollars.', 'This test passes: it is the first dot in the report.'],
            15: ['The second test, unchanged.', 'It checks an order far above the limit.'],
            16: ['Claims that shipping for an 80 dollar order costs 0.', 'This test passes, too: it is the second dot. 20 and 80 are both far away from 50, so neither test notices the bug.'],
            19: ['A third test, for the order that sits exactly on the limit.', 'The name says what the rule promises. It passes only when 50 dollars ships for free.'],
            20: ['Claims that shipping for a 50 dollar order costs 0.', 'With the bug in `shipping.py`, the function returns 5, and this is the line marked with `>` in the report.']
          }
        }
      },
      {
        h: 'Three useful options: -q, -v and -k',
        md: `Options go after \`python -m pytest\`. These three are enough for a long time. The reports below come from the corrected shop.

**\`-q\`** (quiet) prints less:

\`\`\`terminal
(.venv) $ python -m pytest -q
...                                                                      [100%]
3 passed in 0.02s
\`\`\`

**\`-v\`** (verbose, which means "with many words") prints one line per test, with its name. Use it when you want to see what was checked:

\`\`\`terminal
(.venv) $ python -m pytest -v
============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0 -- C:\\Users\\sam\\shop-tests\\.venv\\Scripts\\python.exe
cachedir: .pytest_cache
rootdir: C:\\Users\\sam\\shop-tests
collecting ... collected 3 items

test_shipping.py::test_small_order_pays_for_shipping PASSED              [ 33%]
test_shipping.py::test_big_order_ships_for_free PASSED                   [ 66%]
test_shipping.py::test_order_of_exactly_50_ships_for_free PASSED         [100%]

============================== 3 passed in 0.04s ==============================
\`\`\`

**\`-k\`** (keyword) runs only the tests whose name contains the word you give. This is handy when you work on one thing. You can combine options:

\`\`\`terminal
(.venv) $ python -m pytest -v -k free
============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0 -- C:\\Users\\sam\\shop-tests\\.venv\\Scripts\\python.exe
cachedir: .pytest_cache
rootdir: C:\\Users\\sam\\shop-tests
collecting ... collected 3 items / 1 deselected / 2 selected

test_shipping.py::test_big_order_ships_for_free PASSED                   [ 50%]
test_shipping.py::test_order_of_exactly_50_ships_for_free PASSED         [100%]

======================= 2 passed, 1 deselected in 0.03s =======================
\`\`\`

\`2 selected\` and \`1 deselected\` mean: two names contain \`free\`, and one test was left out.

You can also name one file: \`python -m pytest test_shipping.py\`. And if a test never ends, **Ctrl+C** stops pytest, like any program in the terminal.

In the practice areas on this page, type the options into the box above the **Run tests** button.`
      },
      {
        h: 'Edge cases and expected errors',
        md: `An **[[edge case]]** is an unusual but possible input: the smallest and the largest allowed value, the first forbidden one, an empty text, extra spaces. Normal input is what you tried while you wrote the code. Edge cases are what you did not try.

Forms are full of them, because visitors can type anything. This function turns the text from a "how many?" box into a number. Save it as \`quantity.py\`, next to \`shipping.py\`:

\`\`\`python
${QTY}\`\`\`

For bad input, the **right** behaviour of this function is to raise a \`ValueError\` (lesson [2.10](#/lesson/m2-10)). So the test must say: "I expect an error here." pytest has a tool for that:

\`\`\`python
with pytest.raises(ValueError):
    read_quantity("abc")
\`\`\`

The \`with\` block passes **only if** a \`ValueError\` is raised inside it. If no error comes, the test fails with the words \`DID NOT RAISE\`. If a different error comes, the test fails and shows that error. You can also check the message: \`pytest.raises(ValueError, match="from 1 to 10")\` wants that text to be part of it.

### One test, many values: parametrize

Five bad inputs would mean five tests that look almost the same. \`@pytest.mark.parametrize\` is a [[decorator]] that runs **one** test function several times, once for each value in a list:

\`\`\`python
@pytest.mark.parametrize("text", ["0", "-2", "2.5", "abc", ""])
def test_refused(text):
    with pytest.raises(ValueError):
        read_quantity(text)
\`\`\`

The first piece, \`"text"\`, is the name of the [[parameter]]. The list holds the values. pytest counts and reports each value as a separate test. For two parameters, write both names in one string, and give a list of pairs, as in \`test_accepted\` below.

Look at the values that were chosen: \`1\` and \`10\` are the last allowed numbers on both sides, \`0\` and \`11\` are the first forbidden ones, \`" 7 "\` has spaces, \`"2.5"\` is not a whole number, and \`""\` is an empty box.`,
        code: {
          lang: 'python',
          file: 'test_quantity.py',
          src: `import pytest

from quantity import read_quantity


def test_normal_number():
    assert read_quantity("3") == 3


def test_too_many_is_refused():
    with pytest.raises(ValueError, match="from 1 to 10"):
        read_quantity("11")


@pytest.mark.parametrize("text, expected", [("1", 1), ("10", 10), (" 7 ", 7)])
def test_accepted(text, expected):
    assert read_quantity(text) == expected


@pytest.mark.parametrize("text", ["0", "-2", "2.5", "abc", ""])
def test_refused(text):
    with pytest.raises(ValueError):
        read_quantity(text)
`,
          run: { pytest: true, args: '-v', files: { 'quantity.py': QTY } },
          output: `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0 -- C:\\Users\\sam\\shop-tests\\.venv\\Scripts\\python.exe
cachedir: .pytest_cache
rootdir: C:\\Users\\sam\\shop-tests
collecting ... collected 10 items

test_quantity.py::test_normal_number PASSED                              [ 10%]
test_quantity.py::test_too_many_is_refused PASSED                        [ 20%]
test_quantity.py::test_accepted[1-1] PASSED                              [ 30%]
test_quantity.py::test_accepted[10-10] PASSED                            [ 40%]
test_quantity.py::test_accepted[ 7 -7] PASSED                            [ 50%]
test_quantity.py::test_refused[0] PASSED                                 [ 60%]
test_quantity.py::test_refused[-2] PASSED                                [ 70%]
test_quantity.py::test_refused[2.5] PASSED                               [ 80%]
test_quantity.py::test_refused[abc] PASSED                               [ 90%]
test_quantity.py::test_refused[] PASSED                                  [100%]

============================= 10 passed in 0.03s ==============================`,
          notes: {
            1: ['Imports pytest itself.', 'You need it for `pytest.raises` and `pytest.mark.parametrize`. A file with plain `assert` tests does not need this line.'],
            3: ['Imports the function under test.', 'It comes from `quantity.py` in the same folder.'],
            6: ['The normal case.', 'Start with an ordinary value. If this fails, the edge cases do not matter yet.'],
            7: ['The text `"3"` must become the number 3.', 'Forms always send text (lesson 4.6), so the test gives text, too.'],
            10: ['The first forbidden number.', '11 is one step past the limit, so it is an edge case.'],
            11: ['Expects a `ValueError` whose message contains "from 1 to 10".', '`match` makes sure that it is **our** error with the helpful message, and not another `ValueError`.'],
            12: ['The call that must raise the error.', 'Keep only this one call inside the `with` block. Then you know which line raised the error.'],
            15: ['Runs the next function three times, with three pairs.', 'Each pair fills in `text` and `expected`.'],
            16: ['A test with two parameters.', 'The names must be the same as in the decorator line above.'],
            17: ['Compares the result with the expected value of this pair.', 'In the report you see each pair in square brackets, for example `[10-10]`.'],
            20: ['Runs the next function five times, once per bad text.', 'To test another bad input, you add one value to the list.'],
            21: ['A test with one parameter.', 'It receives `"0"`, then `"-2"`, and so on.'],
            22: ['Expects a `ValueError` for every value.', '`int("abc")` raises it by itself. For `"0"`, our own `raise` does it.'],
            23: ['The call that must be refused.', 'If one value is accepted by accident, exactly that line of the report says FAILED.']
          }
        }
      },
      {
        h: 'Testing a Flask app',
        md: `A [[view function]] is a function, too, but you cannot call it like \`shipping_cost(50)\`. It needs a request. You could start the server and click, but Flask brings something better: the **[[test client]]**. It is a pretend browser made of Python code. It hands requests **directly** to your app and gives you the response. There is no server, no network and no window, so it is very fast.

(The practice browser in the Flask labs of this course uses the same test client.)

Here is a tiny tea shop, \`app.py\`:

\`\`\`python
${TEA_APP}\`\`\`

And this is how you talk to it:

\`\`\`python
client = app.test_client()
response = client.get("/")
response = client.post("/order", data={"tea": "green"})
\`\`\`

- \`client.get(path)\` sends a \`GET\` request. \`client.post(path, data={...})\` sends a \`POST\` with [[form]] fields: the keys are the \`name\`s of the \`<input>\` tags.
- For a route that expects JSON (lesson [6.3](#/lesson/m6-3)), use \`json=\` instead of \`data=\`, for example \`client.post("/api/tasks", json={"title": "Buy milk"})\`.

The response has everything you need for an \`assert\`:

| Write | You get | Example |
|---|---|---|
| \`response.status_code\` | the [[status code]] as a number | \`200\` |
| \`response.text\` | the page as text (HTML) | \`"<h1>Welcome..."\` |
| \`response.json\` | the JSON answer, already turned into a dictionary or list | \`{"green": 3, "black": 2}\` |
| \`response.location\` | the address a [[redirect]] points to | \`"/thanks"\` |

### Redirects

The client does **not** follow a redirect by itself. After a good order you get the \`302\` answer, and you can check where it points. If you want to land on the next page, as in a real browser, add \`follow_redirects=True\`. Then \`response\` is the last page. Both ways are useful, and the tests below show one of each.

### A fixture: the same start for every test

Every test needs a client. Instead of repeating that line, write it once as a **[[fixture]]**: a function that prepares something for tests.

\`\`\`python
@pytest.fixture
def client():
    app.config["TESTING"] = True
    return app.test_client()
\`\`\`

A test asks for it by using the **name of the fixture as a parameter**: \`def test_home_page_opens(client):\`. When pytest sees the name \`client\`, it looks for a fixture with that name, runs it, and hands over what it returned. You never call \`client()\` yourself.

pytest runs the fixture **again for every test**. So each test gets a fresh client, with no [[cookies|cookie]] left over from the test before.

:::why What does TESTING do?
Normally, Flask catches an error in a view function and answers with the page "500 Internal Server Error". That is right for visitors. In a test, *you* are the reader, and you want the error itself. With \`app.config["TESTING"] = True\`, the error goes straight into the pytest report, and its last \`E\` line names the real cause.
:::

The folder of this example. Run it with \`python -m pytest -v\`:

\`\`\`text
tea-tests/
├── .venv/
├── app.py
└── test_app.py
\`\`\``,
        code: {
          lang: 'python',
          file: 'test_app.py',
          src: `import pytest

from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    return app.test_client()


def test_home_page_opens(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "Welcome to the tea shop" in response.text


def test_unknown_page_is_404(client):
    response = client.get("/coffee")
    assert response.status_code == 404


def test_api_lists_the_teas(client):
    response = client.get("/api/teas")
    assert response.json == {"green": 3, "black": 2}


def test_good_order_redirects(client):
    response = client.post("/order", data={"tea": "green"})
    assert response.status_code == 302
    assert response.location == "/thanks"


def test_good_order_ends_on_the_thank_you_page(client):
    response = client.post("/order", data={"tea": "green"}, follow_redirects=True)
    assert response.status_code == 200
    assert "Thank you for your order!" in response.text


def test_unknown_tea_is_refused(client):
    response = client.post("/order", data={"tea": "mud"})
    assert response.status_code == 400
    assert "do not have that tea" in response.text
`,
          run: { pytest: true, args: '-v', files: { 'app.py': TEA_APP } },
          output: `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0 -- C:\\Users\\sam\\tea-tests\\.venv\\Scripts\\python.exe
cachedir: .pytest_cache
rootdir: C:\\Users\\sam\\tea-tests
collecting ... collected 6 items

test_app.py::test_home_page_opens PASSED                                 [ 16%]
test_app.py::test_unknown_page_is_404 PASSED                             [ 33%]
test_app.py::test_api_lists_the_teas PASSED                              [ 50%]
test_app.py::test_good_order_redirects PASSED                            [ 66%]
test_app.py::test_good_order_ends_on_the_thank_you_page PASSED           [ 83%]
test_app.py::test_unknown_tea_is_refused PASSED                          [100%]

============================== 6 passed in 0.18s ==============================`,
          notes: {
            1: ['Imports pytest.', 'It is needed for `@pytest.fixture`.'],
            3: ['Imports the Flask object `app` from the file `app.py`.', 'The first `app` is the file, the second one is the object. The server does not start, because `app.run()` sits behind the [[main guard]].'],
            6: ['Turns the next function into a fixture.', `Without this line, pytest says \`fixture 'client' not found\`.`],
            7: ['The fixture. Its name is the name that tests ask for.', '`client` is the usual name for it.'],
            8: ['Switches on testing mode.', 'Errors in a view function then appear in the pytest report instead of a 500 page.'],
            9: ['Makes a new pretend browser and hands it to the test.', 'Every test gets its own one.'],
            12: ['A test that asks for the fixture `client`.', 'pytest sees the parameter name and runs the fixture first.'],
            13: ['Act: visits the home page.', 'This is like typing the address into a browser.'],
            14: ['The page must answer with 200 (OK).', 'Check the status first. If it is wrong, the text does not matter.'],
            15: ['The page must contain this text.', '`in` checks for a piece of text, so the rest of the page may change.'],
            18: ['Checks an address that does not exist.', 'Wrong addresses are normal on the web.'],
            19: ['Visits `/coffee`.', 'The app has no such route.'],
            20: ['The answer must be 404 (Not Found).', 'A 200 or a 500 here would be a bug.'],
            23: ['Checks the JSON route.', 'Programs depend on the exact shape of this answer.'],
            24: ['Asks for the list of teas.', 'The route answers with JSON.'],
            25: ['Compares the whole answer with a dictionary.', '`response.json` has already turned the JSON text into Python data.'],
            28: ['Checks the answer to a good order.', 'It should be a redirect (lesson 4.7).'],
            29: ['Sends the form with the tea `green`.', '`data` plays the role of the filled-in form.'],
            30: ['302 means "go to another address".', 'The client stops here, because we did not ask it to follow.'],
            31: ['The redirect must point to the thank-you page.', 'A redirect to the wrong page is easy to miss when you click quickly.'],
            34: ['The same order, but now we go all the way.', 'This is what the visitor really sees.'],
            35: ['`follow_redirects=True` makes the client visit the next address, too.', '`response` is now the last page, not the 302.'],
            36: ['The last page must open.', '200, not 302, because we followed the redirect.'],
            37: ['And it must be the right page.', 'The text shows which page it is.'],
            40: ['Bad input: a tea that is not on the list.', 'A visitor can send anything, even if your page has only two buttons.'],
            41: ['Orders `mud`.', 'It is not in `TEAS`.'],
            42: [`400 means "Bad Request": the visitor's input is wrong.`, 'The app must refuse politely, and not crash.'],
            43: ['The visitor must get an explanation.', 'A status alone does not help a person.']
          }
        }
      },
      {
        h: 'Turn a bug into a test',
        md: `In lesson [7.1](#/lesson/m7-1) you hunted bugs at the Corner Café. The last one was a [[logic bug]]: six coffees cost 21.00, minus 10% that is **18.90**, but the page said **2.10**. You repaired it and checked the result by hand. Nothing stops the bug from coming back, for example when someone tidies up the code in half a year.

A test can stand guard. The best moment to write it is **before** the repair:

1. **Write a test that shows the bug.** Use the steps you wrote down when you [[reproduced|reproduce]] it: order 6 coffees, expect 18.90.
2. **Run it and watch it fail.** This proves that the test really catches the bug.
3. **Fix the code.**
4. **Run all the tests.** The new one passes, and the old ones show that the repair broke nothing else that you check.
5. **Keep the test.**

This is a **[[regression test]]**. A *regression* is something that worked before and is now broken again.

Here is the café's \`app.py\` at the moment when only the last bug is left. The two templates are the ones from lesson 7.1. They are also in the tabs of the practice area below. If you work in your \`cafe\` folder from lesson 7.1, install pytest there first: \`python -m pip install pytest\`.

\`\`\`text
cafe/
├── .venv/
├── app.py
├── templates/
│   ├── menu.html
│   └── order.html
└── test_app.py          <- new
\`\`\`

\`\`\`python
${CAFE_BUG}\`\`\`

The tests (the code block below) order 6 coffees and, as a neighbour case, 5 coffees, which get no discount. The report:

\`\`\`terminal
(.venv) $ python -m pytest
${OUT_CAFE}
\`\`\`

The \`E\` lines are long this time, because pytest shows the whole page as **one** line of text. (\`\\n\` stands for the end of a line, and \`...\` for a part that was left out.) Do not read all of it. Look for the piece that you know: the test wanted \`18.90\`, and the page says \`<strong>2.10</strong>\`.

Now it is your turn: in the practice area, change \`total * 0.1\` to \`total * 0.9\` in the tab \`app.py\`, and run the tests again. You see \`2 passed\`.`,
        code: {
          lang: 'python',
          file: 'test_app.py',
          src: `from app import app


def test_six_coffees_get_ten_percent_off():
    client = app.test_client()
    response = client.post("/order", data={"item": "coffee", "quantity": "6"})
    assert "Total to pay: <strong>18.90</strong>" in response.text


def test_five_coffees_get_no_discount():
    client = app.test_client()
    response = client.post("/order", data={"item": "coffee", "quantity": "5"})
    assert "Total to pay: <strong>17.50</strong>" in response.text
`,
          run: {
            pytest: true,
            files: {
              'app.py': CAFE_BUG,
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
</html>
`,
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
</html>
`
            },
            fixed: {
              'app.py': `from flask import Flask, render_template, request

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
`
            }
          },
          output: OUT_CAFE,
          notes: {
            1: ['Imports the café app.', 'Its server does not start, because of the main guard.'],
            4: ['The regression test. Its name says which rule was broken.', 'When it fails one day, the name alone tells you what came back.'],
            5: ['Makes the test client right here in the test.', 'For one or two tests this is fine. With more tests, move it into a fixture.'],
            6: ['Repeats the order that showed the bug.', 'These are the same values that you typed by hand in lesson 7.1. Forms send text, so the 6 is written as `"6"`.'],
            7: ['Looks for the total together with the words around it.', '`"18.90"` alone would also work. With the words, the test cannot be fooled by another number on the page.'],
            10: ['The neighbour case: 17.50 is below the limit of 20.', 'It passes before and after the repair. It makes sure that the discount does not reach small orders.'],
            11: ['A new client for this test.', 'The tests do not share anything.'],
            12: ['Orders 5 coffees.', '5 times 3.50 is 17.50.'],
            13: ['The full price must be on the page.', 'No discount.']
          }
        }
      },
      {
        h: 'What to test first, and what tests cannot prove',
        md: `You do not need a test for every line. Start where a mistake hurts most:

1. **The main path.** The one thing your app is for: a note can be added and is shown.
2. **Rules with numbers and limits.** Prices, lengths, dates. Test on the limit and one step past it.
3. **Bad input.** An empty form, a wrong number, an address that does not exist.
4. **Everything that deletes or changes data.**
5. **Every bug you have found.** You did this in the part above.

Leave out what other people already test: you do not have to check that \`int("3")\` is 3. And do not compare whole pages of HTML. Such a test fails every time you change a heading. Check for the one piece of text that matters.

### What tests cannot prove

- **Passing tests prove only what they check.** Our first two shop tests passed while the shop was wrong.
- **A test can be wrong, too.** If you misunderstood the rule, the test and the code can agree on the same mistake. A test can also check nothing at all. So see each new test fail once: change the expected value for a moment, and make sure that the report shows a failure.
- **Flask tests do not open a browser.** They do not see whether a button is hidden behind a picture, and they do not run your JavaScript. Look at your pages with your own eyes from time to time.

So tests do not replace thinking or looking. They replace the **boring repetition**.`
      },
      {
        h: 'A separate database for the tests',
        md: `Now an app with a database. Here lies a real danger. A test for "delete" deletes something. A test for "the list is empty" needs an empty table. If these tests run on the database of your real app, **your real notes are gone**.

So tests need their own database. It should be empty at the start of every test, and nobody should miss it afterwards.

### Where the address is decided

The address of the database is in \`app.config["SQLALCHEMY_DATABASE_URI"]\`. The obvious idea is: import the app, then change this setting in the test. **That does not work.** Flask-SQLAlchemy reads the address **one time**, at the moment the line \`db = SQLAlchemy(app)\` runs. (Some apps use a separate line, \`db.init_app(app)\`. There, it is that line.) Later changes to the setting are ignored. And when a test file says \`from app import app\`, that line has already run.

So the test address must be there **before** \`app.py\` is imported. The app needs one small change: it asks for the address from outside, in an [[environment variable]] (you met them in lesson [4.7](#/lesson/m4-7)):

\`\`\`python
os.environ.get("DATABASE_URL", "sqlite:///notes.db")
\`\`\`

If the variable \`DATABASE_URL\` exists, its text is used. If not, the second value is used: your normal file. So when you start the app in the usual way, nothing changes for you.

### The notes app

The complete \`app.py\`:

\`\`\`python
${NOTES_APP}\`\`\`

The complete \`templates/index.html\`:

\`\`\`html
${NOTES_HTML}\`\`\`

### conftest.py: preparation for all test files

pytest loads a file with the special name **\`conftest.py\`** by itself, **before** it opens the test files next to it. Fixtures in it can be used by every test file in the folder, without an import. That makes it the right place for our preparation. It is the code block below.

\`sqlite:///:memory:\` is a special address. It means: "keep the whole database in the computer's memory, and do not write a file" (you used \`:memory:\` in lesson [5.3](#/lesson/m5-3)). Such an [[in-memory database]] is fast, and it disappears when pytest ends. Your real \`instance/notes.db\` is never opened.

:::warn drop_all() deletes everything
\`db.drop_all()\` deletes the app's tables with everything in them. It has no place in your app. In this fixture it is safe for one reason: the line before it, our **safety lock**. It asks the database itself which address is in use, and stops the test if that is not \`:memory:\`. Keep that line in every project.
:::

The project folder:

\`\`\`text
notes-tests/
├── .venv/
├── app.py
├── conftest.py          <- preparation: the test database and the client
├── templates/
│   └── index.html
└── test_app.py          <- the tests
\`\`\`

The next part of this lesson, **The code**, shows the tests themselves. A little further down you can run the whole project.

:::note Another way: create_app()
In bigger projects you will meet a function called \`create_app()\` that builds and returns the app. Tests call it with their own settings. It solves the same problem: the address is chosen before the database is connected. For a small app with one \`app.py\`, the environment variable is enough.
:::`,
        code: {
          lang: 'python',
          file: 'conftest.py',
          src: CONFTEST,
          notes: {
            1: ['Imports `os`, for the environment variables.', 'It is part of Python.'],
            3: ['Sets the variable `DATABASE_URL` to the in-memory address.', 'It must stand **above** the import of the app, because `app.py` reads the variable while it is being imported. It lasts only for this pytest run.'],
            5: ['Imports pytest.', 'Needed for `@pytest.fixture`.'],
            7: ['Imports the app. At this moment, `db = SQLAlchemy(app)` runs.', 'It finds the test address, because the line above has already set it. Usually all imports go to the top of a file. This is a rare case where the order matters more.'],
            10: ['Marks the next function as a fixture.', 'All test files in this folder can use it.'],
            11: ['The fixture that tests ask for with the parameter `client`.', 'It runs again before each test.'],
            12: ['Testing mode: errors appear in the pytest report.', 'The same line as in the tea shop.'],
            13: ['Opens an [[application context]].', 'Outside of a request, `db` needs it (lesson 5.4).'],
            14: ['The safety lock: the database that is really in use must be the one in memory.', '`db.engine` is the connection that Flask-SQLAlchemy made. After the comma stands the message that the report shows if the claim is false. In that case, the next line is never reached.'],
            15: ['Deletes all tables of the test database.', 'Rows that the previous test added disappear.'],
            16: ['Creates the tables again, empty.', 'Every test starts from the same point, whatever ran before it.'],
            17: ['Hands a fresh client to the test.', 'The database is empty and ready.']
          }
        }
      }
    ],
    code: {
      lang: 'python',
      file: 'test_app.py',
      src: NOTES_TEST,
      run: {
        pytest: true,
        args: '-v',
        files: { 'app.py': NOTES_APP, 'conftest.py': CONFTEST, 'templates/index.html': NOTES_HTML }
      },
      notes: {
        1: ['Imports the model `Note`, the app, and `db` from `app.py`.', 'One test looks into the database itself. The fixture `client` needs no import: pytest finds it in `conftest.py`.'],
        4: ['A new visitor should see an empty list.', 'The parameter `client` makes pytest run the fixture first. So the table is empty.'],
        5: ['Visits the home page.', 'Act.'],
        6: ['The page opens.', 'Status first.'],
        7: ['The page shows the text for an empty list.', 'This text comes from the `else` part of the loop in the template.'],
        10: ['The main path of the app: add a note and see it.', 'If you write only one test for an app, write this kind.'],
        11: ['Sends the form and follows the redirect back to the list.', '`response` is the page that the visitor sees after pressing **Save**.'],
        12: ['The last page opens.', 'Not 302, because the client followed the redirect.'],
        13: ['The new note is on the page.', 'The route saved it, and the template shows it.'],
        14: ['The text for an empty list is gone.', '`not in` checks that something is missing.'],
        17: ['Checks the saved row, not the page.', 'A page can look right while the wrong thing was saved, for example with extra spaces.'],
        18: ['Arrange and act: adds a note through the form.', 'We do not need the response here, so we do not keep it.'],
        19: ['Opens an application context for the query.', 'Your test runs outside of a request, and `db.session` needs a context.'],
        20: ['Reads all rows from the test database.', 'The same kind of query as in lesson 5.4.'],
        21: ['There must be exactly one row.', 'This also shows that the notes from other tests are not here.'],
        22: ['And it holds the right text.', 'Reads the column `text` of the first row.'],
        25: ['Bad input: a note made only of spaces.', 'An edge case that visitors produce all the time.'],
        26: ['Sends three spaces.', 'The app removes them with `strip()`, so nothing is left.'],
        27: ['The app must refuse with 400.', 'That is the status the route gives for bad input.'],
        28: ['The visitor sees what to do.', 'The message is part of the rule.'],
        29: ['And nothing was saved.', 'A refused form must leave the list empty. The API is a quick way to look.'],
        32: ['Checks the JSON list.', 'Other programs rely on its exact shape.'],
        33: ['Adds a first note.', 'Arrange.'],
        34: ['Adds a second note.', 'Two notes let us check the order as well.'],
        35: ['Asks for the JSON list.', 'Act.'],
        36: ['The answer must be exactly this list.', 'The `[` opens a list that goes on over the next lines.'],
        37: ['The first note.', 'It has id 1, because the fixture made a new, empty table.'],
        38: ['The second note.', 'The app sorts by id, so it comes second.'],
        39: ['Closes the list.', 'End of the comparison.']
      }
    },
    walkthrough: `You type \`python -m pytest -v\`, or press **Run tests** below. Then this happens:

1. pytest finds \`conftest.py\` and loads it **first**.
2. \`conftest.py\` sets \`DATABASE_URL\` to \`sqlite:///:memory:\`, and then it imports \`app.py\`.
3. \`app.py\` runs from top to bottom. It reads the variable and connects \`db\` to the database **in memory**. \`db.create_all()\` makes the table there. The server does not start, because of the main guard.
4. pytest opens \`test_app.py\` and collects every function whose name starts with \`test\`: \`collected 5 items\`.
5. The first test has the parameter \`client\`. pytest runs the fixture \`client\`: the safety lock checks the address, the tables are deleted and made again, and a new test client is returned.
6. pytest calls \`test_first_visit_shows_an_empty_list\` and hands it the client. The client sends \`GET /\` directly to Flask. Flask calls \`index()\`, the template is filled in, and the response comes back.
7. Both \`assert\` lines are true. The function reaches its end, so the test has **passed**.
8. For the second test, pytest runs the fixture **again**. The test adds "Buy milk" to an empty table. \`client.post(..., follow_redirects=True)\` sends the form, gets the \`302\`, and then visits \`/\` like a browser.
9. The third test adds "Buy milk" too, and finds exactly **one** row. The note of the second test is gone, because the fixture emptied the database in between. That is why the order of the tests does not matter.
10. After the last test, pytest prints the result and ends. The database in memory disappears with it. Your real notes were never touched.

To see the lock at work, open the tab \`conftest.py\` in the practice area, put a \`#\` in front of the \`os.environ\` line, and run the tests. Every test stops with \`Stop: this is not the test database\`, before anything is deleted.`,
    output: `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0 -- C:\\Users\\sam\\notes-tests\\.venv\\Scripts\\python.exe
cachedir: .pytest_cache
rootdir: C:\\Users\\sam\\notes-tests
collecting ... collected 5 items

test_app.py::test_first_visit_shows_an_empty_list PASSED                 [ 20%]
test_app.py::test_added_note_appears_on_the_page PASSED                  [ 40%]
test_app.py::test_added_note_is_in_the_database PASSED                   [ 60%]
test_app.py::test_empty_note_is_refused PASSED                           [ 80%]
test_app.py::test_api_returns_the_notes PASSED                           [100%]

============================== 5 passed in 0.04s ==============================`,
    mistakes: [
      {
        title: 'pytest is not installed in this environment (No module named pytest)',
        md: 'Python answers in one line. Usually the virtual environment is not active in this terminal window, or pytest was installed into a different one.',
        code: { lang: 'terminal', src: '$ python -m pytest' },
        error: 'C:\\Users\\sam\\AppData\\Local\\Python\\pythoncore-3.15-64\\python.exe: No module named pytest',
        fix: `Look at the start of the message: it names the Python that was used. If the path does not contain \`.venv\`, activate the environment first (lesson [1.5](#/lesson/m1-5)). Then install pytest and try again:

\`\`\`terminal
(.venv) $ python -m pip install pytest
(.venv) $ python -m pytest
\`\`\``
      },
      {
        title: 'A wrong name: "no tests ran"',
        md: 'The test is fine, but the file is called `shipping_tests.py`. pytest looks for files that start with `test_` or end with `_test.py`. This name does neither, so the file is never opened. The same happens to a function called `check_big_order` inside a file with the right name.',
        code: {
          lang: 'python',
          file: 'shipping_tests.py',
          src: `from shipping import shipping_cost


def test_big_order_ships_for_free():
    assert shipping_cost(80) == 0
`,
          run: { pytest: true, files: { 'shipping.py': SHIP_OK } }
        },
        error: `collected 0 items

============================ no tests ran in 0.02s ============================`,
        fix: 'Rename the file to `test_shipping.py`. Make it a habit to read the line `collected ... items`. "No failures" is not good news when no test was run.',
        fixed: {
          lang: 'python',
          file: 'test_shipping.py',
          src: `from shipping import shipping_cost


def test_big_order_ships_for_free():
    assert shipping_cost(80) == 0
`,
          run: { pytest: true, files: { 'shipping.py': SHIP_OK } }
        }
      },
      {
        title: 'One = instead of two (SyntaxError while collecting)',
        md: '`=` gives a name to a value. `==` compares two values. With one `=`, Python cannot even read the file, so **no** test in it runs. pytest calls this an *error during collection*, and it reports `1 error` instead of `1 failed`. The report is long and full of lines from inside pytest. Skip them and read the lines with `E`.',
        code: {
          lang: 'python',
          file: 'test_shipping.py',
          src: `from shipping import shipping_cost


def test_small_order_pays_for_shipping():
    cost = shipping_cost(20)
    assert cost = 5
`,
          run: { pytest: true, files: { 'shipping.py': SHIP_OK } }
        },
        error: `...
E     File "...test_shipping.py", line 6
E       assert cost = 5
E              ^^^^^^^^
E   SyntaxError: cannot assign to name here. Maybe you meant '==' instead of '='?
=========================== short test summary info ===========================
ERROR test_shipping.py
!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!`,
        fix: 'Write `assert cost == 5`. The message even suggests it. (Python 3.12 says only `SyntaxError: invalid syntax` here, with the mark `^` under the `=`.)',
        fixed: {
          lang: 'python',
          file: 'test_shipping.py',
          src: `from shipping import shipping_cost


def test_small_order_pays_for_shipping():
    cost = shipping_cost(20)
    assert cost == 5
`,
          run: { pytest: true, files: { 'shipping.py': SHIP_OK } }
        }
      },
      {
        title: `A misspelled fixture name (fixture 'clinet' not found)`,
        md: 'The fixture is called `client`, but the test asks for `clinet`. pytest matches fixtures by name, letter by letter. The result is an **E** instead of an **F**: the test could not even start.',
        code: {
          lang: 'python',
          file: 'test_app.py',
          src: `import pytest

from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    return app.test_client()


def test_home_page_opens(clinet):
    response = clinet.get("/")
    assert response.status_code == 200
`,
          run: { pytest: true, files: { 'app.py': TEA_APP } }
        },
        error: `test_app.py E                                                            [100%]
...
E       fixture 'clinet' not found
>       available fixtures: cache, capfd, ... client, ...`,
        fix: 'Compare the name in the message with the list of available fixtures: `client` is in it, so this is a typing mistake. If your fixture is **not** in the list, check that the line `@pytest.fixture` stands above it, and that its file is called `conftest.py`, spelled exactly like that.',
        fixed: {
          lang: 'python',
          file: 'test_app.py',
          src: `import pytest

from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    return app.test_client()


def test_home_page_opens(client):
    response = client.get("/")
    assert response.status_code == 200
`,
          run: { pytest: true, files: { 'app.py': TEA_APP } }
        }
      },
      {
        title: 'Changing the database address too late',
        md: 'This `conftest.py` imports the app first and changes the setting afterwards. By then, Flask-SQLAlchemy has already connected to your **real** file. Without the safety lock, the next line would delete your real notes. With the lock, the test stops and shows the address that is really in use (here shortened to `...`).',
        code: {
          lang: 'python',
          file: 'conftest.py',
          src: `import pytest

from app import app, db


@pytest.fixture
def client():
    app.config["TESTING"] = True
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
    with app.app_context():
        assert db.engine.url.database == ":memory:", "Stop: this is not the test database"
        db.drop_all()
        db.create_all()
    return app.test_client()
`,
          run: {
            pytest: true,
            expect: { error: 1 },
            files: {
              'app.py': NOTES_APP,
              'templates/index.html': NOTES_HTML,
              'test_app.py': `def test_first_visit_shows_an_empty_list(client):
    response = client.get("/")
    assert "No notes yet." in response.text
`
            }
          }
        },
        error: `>           assert db.engine.url.database == ":memory:", "Stop: this is not the test database"
E           AssertionError: Stop: this is not the test database
E           assert '...notes.db' == ':memory:'
...
============================== 1 error in 0.12s ===============================`,
        fix: 'Set the environment variable **above** the line `from app import app, db`, and remove the line that changes `app.config`. Then the address is right from the start.',
        fixed: {
          lang: 'python',
          file: 'conftest.py',
          src: CONFTEST,
          run: {
            pytest: true,
            files: {
              'app.py': NOTES_APP,
              'templates/index.html': NOTES_HTML,
              'test_app.py': `def test_first_visit_shows_an_empty_list(client):
    response = client.get("/")
    assert "No notes yet." in response.text
`
            }
          }
        }
      },
      {
        title: 'Comparing decimal numbers with ==',
        md: 'The function `with_tip` returns `bill * 1.1`. On paper, 3 times 1.1 is 3.3. The computer stores most [[floats|float]] with a tiny rounding error, so the two sides are almost equal, but not exactly.',
        code: {
          lang: 'python',
          file: 'test_tip.py',
          src: `from tip import with_tip


def test_ten_percent_tip():
    assert with_tip(3) == 3.3
`,
          run: {
            pytest: true,
            files: {
              'tip.py': `def with_tip(bill):
    return bill * 1.1
`
            }
          }
        },
        error: `>       assert with_tip(3) == 3.3
E       assert 3.3000000000000003 == 3.3
E        +  where 3.3000000000000003 = with_tip(3)`,
        fix: 'Your code is fine. The comparison is too strict. `pytest.approx(3.3)` means "approximately 3.3", so a tiny difference is accepted. (For real money, many programs count whole cents, which are integers.)',
        fixed: {
          lang: 'python',
          file: 'test_tip.py',
          src: `import pytest

from tip import with_tip


def test_ten_percent_tip():
    assert with_tip(3) == pytest.approx(3.3)
`,
          run: {
            pytest: true,
            files: {
              'tip.py': `def with_tip(bill):
    return bill * 1.1
`
            }
          }
        }
      },
      {
        title: 'Forgetting the word assert (the test always passes)',
        md: 'The last line compares two values and then throws the answer away. Nothing is claimed, so nothing can fail. The line even says `200`, which is wrong, and the test still passes.',
        code: {
          lang: 'python',
          file: 'test_app.py',
          src: `from app import app


def test_unknown_page_is_404():
    client = app.test_client()
    response = client.get("/coffee")
    response.status_code == 200
`,
          run: { pytest: true, expect: { passed: 1 }, files: { 'app.py': TEA_APP } }
        },
        error: '(no error: the report says  1 passed, although the comparison is false)',
        fix: 'Write `assert` in front of the comparison. Then this test fails at once, and you notice that the expected number must be `404`. This is why it is good to see every new test fail one time.',
        fixed: {
          lang: 'python',
          file: 'test_app.py',
          src: `from app import app


def test_unknown_page_is_404():
    client = app.test_client()
    response = client.get("/coffee")
    assert response.status_code == 404
`,
          run: { pytest: true, files: { 'app.py': TEA_APP } }
        }
      }
    ],
    project: {
      title: 'Tests for a to-do app, and the bug they find',
      md: `Here is a small, complete to-do app. You can add tasks, mark them as done, undo that, and delete them. It was clicked through once, and everything looked fine. **But it has a bug.** Your tests will find it.

**The rules of the app.** Before you test, write down what the app should do. Each rule becomes one test:

1. A new list shows "Nothing to do."
2. An added task appears on the page, and the number of open tasks goes up.
3. An empty title is refused.
4. The button **Done** marks a task.
5. The button **Undo** opens a done task again.
6. **Delete** removes the task.
7. Opening the delete address with \`GET\` deletes nothing.
8. A task number that does not exist gives a 404.

**The folder.** \`conftest.py\` is **the same file as in the notes app**, because both apps read \`DATABASE_URL\`. That is the nice thing about a good fixture: you write it once.

\`\`\`text
todo-tests/
├── .venv/
├── app.py
├── conftest.py
├── templates/
│   └── index.html
└── test_app.py
\`\`\`

The complete \`app.py\` (with the bug):

\`\`\`python
${TODO_APP}\`\`\`

The complete \`templates/index.html\`:

\`\`\`html
${TODO_HTML}\`\`\`

The complete \`conftest.py\`:

\`\`\`python
${CONFTEST}\`\`\`

The complete \`test_app.py\` is the code block at the end of this section. Under it you see the report, and then the practice area.

### Step 1: run the tests

Run \`python -m pytest\`, or press **Run tests** below. Seven tests pass and one fails: \`test_undo_button_opens_the_task_again\`.

:::tip Stop here for a moment
Read the report on your own first. Find the \`E\` lines. Then find the function in \`app.py\` that must be wrong. The solution comes next.
:::

### Step 2: read the report

- \`E       assert True == False\` means: the task is still done (\`True\`), but it should be open again (\`False\`).
- \`E        +  where True = is_done(1)\` says where the \`True\` comes from. \`is_done\` is a small helper at the top of the test file that reads the task from the database.
- The test pressed the button twice. After the first press the task was done. (\`test_done_button_marks_the_task\` proves that this part works.) So the **second** press did not change it back.

### Step 3: find the cause and fix it

Both presses go to the route \`/task/<id>/toggle\`, so look at the function \`toggle\`:

\`\`\`python
task.done = True
\`\`\`

This line always sets \`True\`. The first press looks perfect, and that is why nobody noticed. It must turn the value around: \`True\` becomes \`False\`, and \`False\` becomes \`True\`. That is what \`not\` does. The complete corrected \`app.py\`:

\`\`\`python
${TODO_APP_FIXED}\`\`\`

### Step 4: run all the tests again

Change the line in the tab \`app.py\` of the practice area, and run again. With the option \`-q\`, the report is short:

\`\`\`text
........                                                                 [100%]
8 passed in 0.05s
\`\`\`

The test stays in the project. If somebody ever writes \`task.done = True\` again, it will say so in less than a second. It is now a regression test.`,
      code: {
        lang: 'python',
        file: 'test_app.py',
        src: TODO_TEST,
        run: {
          pytest: true,
          files: { 'app.py': TODO_APP, 'conftest.py': CONFTEST, 'templates/index.html': TODO_HTML },
          fixed: { 'app.py': TODO_APP_FIXED }
        },
        notes: {
          1: ['Imports the model, the app and `db`.', 'The helper function below reads from the database.'],
          4: ['A helper function. It is not a test, because its name does not start with `test`.', 'Two tests ask the same question, so the answer gets its own function.'],
          5: ['Opens an application context.', 'The query runs outside of a request.'],
          6: ['Loads the task by its id and returns its `done` value.', '`True` or `False`, directly from the database.'],
          9: ['Rule 1: a new list is empty.', 'The fixture gives every test an empty database.'],
          10: ['Visits the list.', 'Act.'],
          11: ['The page opens.', 'Status first.'],
          12: ['The text for an empty list is there.', 'A visitor should not see a blank page.'],
          15: ['Rule 2: adding works.', 'The main path of the app.'],
          16: ['Sends the form and follows the redirect to the list.', '`response` is the page after the redirect.'],
          17: ['The task is on the page.', 'This is the result that the visitor wants.'],
          18: ['The counter says 1.', 'It checks the counting code, too.'],
          21: ['Rule 3: bad input is refused.', 'Two spaces are an empty title.'],
          22: ['Sends a title made of spaces.', 'An edge case.'],
          23: ['The status must be 400.', 'The app must not save this.'],
          24: ['The visitor sees a message.', 'It says what to do.'],
          27: ['Rule 4: **Done** marks the task.', 'This test passes, even with the bug.'],
          28: ['Arrange: adds a task. It gets the id 1.', 'The table is empty before each test, so the first task always has id 1.'],
          29: ['Act: presses the button once.', 'The button sends a `POST` to this address.'],
          30: ['The task must be done now.', '`is_done(1)` asks the database.'],
          33: ['Rule 5: **Undo** opens the task again.', 'This is the test that finds the bug.'],
          34: ['Adds a task.', 'Each test prepares its own data. It never relies on another test.'],
          35: ['First press: the task is done.', 'As in the test above.'],
          36: ['Second press: the task should be open again.', 'This is the step that nobody tried by hand.'],
          37: ['The task must not be done.', 'With the bug, this line fails.'],
          40: ['Rule 6: **Delete** removes the task.', 'Always test what deletes data.'],
          41: ['Adds a task.', 'There must be something to delete.'],
          42: ['Deletes task 1 and follows the redirect.', '`response` is the list after deleting.'],
          43: ['The task is no longer on the page.', '`not in` checks that it is gone.'],
          46: ['Rule 7: visiting the address does nothing.', 'Search engines and browsers open links on their own. A `GET` must never delete (lesson 5.5).'],
          47: ['Adds a task.', 'Arrange.'],
          48: ['A `GET` to the delete address is refused with 405 (Method Not Allowed).', 'The route allows only `POST`.'],
          49: ['The task is still there.', 'This is the part that matters to the visitor.'],
          52: ['Rule 8: an unknown task gives 404.', 'Someone may have deleted the task in another window.'],
          53: ['Toggle for task 99 answers 404.', '`get_or_404` does this.'],
          54: ['Delete for task 99 answers 404, too.', 'A 500 here would mean that the app crashed.']
        }
      },
      output: `============================= test session starts =============================
platform win32 -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: C:\\Users\\sam\\todo-tests
collected 8 items

test_app.py ....F...                                                     [100%]

================================== FAILURES ===================================
____________________ test_undo_button_opens_the_task_again ____________________

client = <FlaskClient <Flask 'app'>>

    def test_undo_button_opens_the_task_again(client):
        client.post("/add", data={"title": "Buy milk"})
        client.post("/task/1/toggle")
        client.post("/task/1/toggle")
>       assert is_done(1) == False
E       assert True == False
E        +  where True = is_done(1)

test_app.py:37: AssertionError
=========================== short test summary info ===========================
FAILED test_app.py::test_undo_button_opens_the_task_again - assert True == False
========================= 1 failed, 7 passed in 0.15s =========================`
    },
    exercise: {
      md: `A web page shows a round badge with the **initials** of each user: "Ada Lovelace" becomes \`AL\`. Today a message arrived:

> When I typed my name, Ada  Lovelace, I got an error page.

This visitor typed **two spaces** between the names by accident. (A web page may show them as one.) The code is in \`badge.py\`, and \`test_badge.py\` has one test, which passes. Your tasks:

1. Write a **regression test** for the message: a call of \`initials\` with Ada, **two spaces**, Lovelace must give \`"AL"\`. Run it and watch it **fail**. Read the \`E\` line.
2. Fix \`initials\` in the tab \`badge.py\`, until all tests pass.
3. Add a parametrized test for these names: \`"ada"\` gives \`"A"\`, \`" Ada Lovelace "\` (with spaces around it) gives \`"AL"\`, and \`"Ada King Lovelace"\` gives \`"AKL"\`.
4. A name made only of spaces should be refused. Write a test that expects a \`ValueError\` with the text "enter a name", and then change the function so that the test passes.`,
      starter: {
        lang: 'python',
        file: 'test_badge.py',
        src: `import pytest

from badge import initials


def test_two_names():
    assert initials("Ada Lovelace") == "AL"


# Step 1: write a regression test for the bug report here
`,
        run: { pytest: true, expect: { passed: 1 }, files: { 'badge.py': INIT_BUG } }
      },
      hints: [
        `The regression test has the same shape as the test that is already there: a new function \`test_two_spaces_between_names\`, and one line with \`assert\`. It must be this, with two spaces in the text:

\`\`\`python
assert initials("Ada  Lovelace") == "AL"
\`\`\``,
        'The error is `IndexError: string index out of range`, and the `>` line in the report shows `part[0]`. `split(" ")` cuts at every single space. With two spaces in a row, the list has an **empty** text in the middle, and an empty text has no first letter.',
        '`name.split()` with **nothing** between the brackets splits at any amount of space, and it ignores spaces at both ends.',
        'For the last task: `parts = name.split()` gives an empty list when there is no name. Check `if not parts:` and raise a `ValueError`. The test uses `with pytest.raises(ValueError, match="enter a name"):`.'
      ],
      solution: {
        lang: 'python',
        file: 'test_badge.py',
        src: `import pytest

from badge import initials


def test_two_names():
    assert initials("Ada Lovelace") == "AL"


def test_two_spaces_between_names():
    assert initials("Ada  Lovelace") == "AL"


@pytest.mark.parametrize("name, expected", [("ada", "A"), (" Ada Lovelace ", "AL"), ("Ada King Lovelace", "AKL")])
def test_other_names(name, expected):
    assert initials(name) == expected


def test_empty_name_is_refused():
    with pytest.raises(ValueError, match="enter a name"):
        initials("   ")
`,
        run: { pytest: true, args: '-q', files: { 'badge.py': INIT_OK } }
      },
      solutionMd: `This is the complete \`test_badge.py\`. The complete corrected \`badge.py\`:

\`\`\`python
${INIT_OK}\`\`\`

\`"Ada  Lovelace".split(" ")\` cuts at **every single space** and gives \`['Ada', '', 'Lovelace']\`. The empty text in the middle has no letter number 0, and that caused the \`IndexError\`. \`split()\` without an argument treats any run of spaces as one gap, so the empty texts never appear.

There are four test functions, but pytest reports **6 passed**, because the parametrized one counts three times.

The function now also has a clear answer for an empty name. In a Flask route you would catch that \`ValueError\` and show its message next to the form.`,
      output: `......                                                                   [100%]
6 passed in 0.02s`
    },
    quiz: [
      {
        q: 'Your report says `collected 0 items` and `no tests ran`. What is the most likely reason?',
        answer: 2,
        options: [
          ['All tests passed', 'No. Then you would see dots and a line such as `3 passed`. Here, not a single test was started.'],
          ['Your code has a bug', 'No. A bug in the code gives `F` and `failed`. pytest must first find a test before it can fail.'],
          ['A file or function name does not follow the rules', 'Yes. Files must be called `test_*.py` or `*_test.py`, and test functions must start with `test`. Other names are skipped without a warning.'],
          ['pytest is not installed', 'No. Then Python would say `No module named pytest`, and there would be no report at all.']
        ]
      },
      {
        q: 'The report shows `E       assert 5 == 0` and below it `E        +  where 5 = shipping_cost(50)`. What do you know now?',
        answer: 0,
        options: [
          ['`shipping_cost(50)` returned 5, and the test expected 0', 'Yes. The `where` line tells you which call gave the value. Next, you compare both with the rule, to decide whether the code or the test is wrong.'],
          ['`shipping_cost(50)` returned 0, and the test expected 5', 'It is the other way round. The value after `where` is what the function really returned.'],
          ['Line 50 of the file has an error', 'No. 50 is the argument of the function. The line number stands further down, in `test_shipping.py:20`.'],
          ['The test file has a typing mistake', 'No. A typing mistake would show a `SyntaxError` or a `NameError`. Here both sides are valid, but they are different.']
        ]
      },
      {
        q: 'What does the test client of Flask do?',
        answer: 1,
        options: [
          ['It opens a hidden browser window and clicks on your buttons', 'No. There is no browser at all, so CSS and JavaScript are not tested.'],
          ['It hands requests directly to your app and gives you the responses, without a server', 'Yes. That is why it is so fast, and why you do not need `flask run` for your tests.'],
          ['It starts the server on port 5000 and visits it', 'No. No server is started, and no port is used.'],
          ['It checks your HTML for mistakes', 'No. It gives you the page as text. What you check in it is up to your `assert` lines.']
        ]
      },
      {
        q: 'Why does `conftest.py` set `DATABASE_URL` **above** the line `from app import app, db`?',
        answer: 3,
        options: [
          ['Because Python wants settings to stand before imports', 'No. Python has no such rule. Usually the imports even come first.'],
          ['Because `drop_all()` would be too slow otherwise', 'No. The order has nothing to do with speed.'],
          ['Because pytest reads only the first lines of `conftest.py`', 'No. pytest runs the whole file, like any Python file.'],
          ['Because Flask-SQLAlchemy reads the address one time, while `app.py` is being imported', 'Yes. After the import it is too late: `db` is already connected to the normal file, and a test could delete your real data.']
        ]
      },
      {
        q: 'You found a bug, and all your tests still pass. What is the best next step?',
        answer: 1,
        options: [
          ['Fix the code quickly. The tests are fine, because they pass', 'Not the best order. Without a test for this bug, nobody will notice if it comes back.'],
          ['Write a test that shows the bug, watch it fail, and then fix the code', 'Yes. The failing test proves that it catches the bug, and afterwards it stands guard as a regression test.'],
          ['Delete the tests, because they did not find the bug', 'No. They still protect everything they check. Passing tests only never promise more than that.'],
          ['Run the tests again with `-v`', 'No. `-v` shows more about the same tests. It does not add a check.']
        ]
      }
    ],
    recap: [
      'A test is a small program that runs your code and checks the result. It repeats the boring checks for you after every change.',
      'pytest finds files called `test_*.py` and functions called `test_*`. Look at `collected ... items` to be sure that it found them all.',
      'Arrange, act, assert. A test passes when it reaches its end without an error.',
      'Read a failed report from the bottom: the summary, then the `E` lines with the real values, then the line marked with `>`.',
      'Test the edges: the last allowed value, the first forbidden one, and empty input. Use `pytest.raises` when an error is the right answer.',
      '`app.test_client()` is a browser without a window. Check `status_code`, `text`, `json` and `location`.',
      'Tests get their own database. Choose its address before the app is imported, and keep the safety lock in front of `drop_all()`.',
      'Before you fix a bug, write a test that shows it. After that, the bug cannot come back unnoticed.',
      'Passing tests prove only what they check. Next, in lesson [7.3](#/lesson/m7-3), you keep the history of your code with Git. Running the tests before each save is a very good habit.'
    ]
  };
})();
