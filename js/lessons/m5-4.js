/* Module 5, lesson 4: Flask-SQLAlchemy: models, relationships, queries. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m5-4'] = {
  id: 'm5-4',
  minutes: 50,
  goal: [
    'explain what an [[ORM]] is, and how [[Flask-SQLAlchemy|flask-sqlalchemy]] sits on top of [[SQLAlchemy|sqlalchemy]] and SQLite',
    'install Flask-SQLAlchemy with pip, set `SQLALCHEMY_DATABASE_URI`, and say where the SQLite file ends up (the [[instance folder]])',
    'define a [[model]]: a class whose attributes are [[columns|column]], with a [[primary key]], `nullable`, `default`, and `unique`',
    'create the tables with `db.create_all()` inside an [[application context]], and save rows with `db.session.add()` and `db.session.commit()`',
    'read data with `db.select(...)`, `.where(...)`, `.order_by(...)`, `db.session.get(...)`, and `db.get_or_404(...)`',
    'connect two models with a [[one-to-many]] [[relationship]] built from a [[foreign key]] and `db.relationship`'
  ],
  analogy: {
    icon: '🛒',
    md: `Picture a huge warehouse that stores everything in labelled boxes. The workers speak one language only, **SQL** (lesson [5.2](#/lesson/m5-2)). You speak Python. So you hire three helpers.

- **A translator** stands between you and the warehouse. You say, in Python, "save a task called Buy milk." The translator turns that into SQL and passes it on. When the warehouse answers, the translator turns the answer back into Python objects. That translator is an **ORM**.
- **A blank order form** for each kind of thing the warehouse stores. The "Task" form has boxes for a title and a done-or-not. Every time you fill one in, you have one **row**. In Python, the blank form is a **class** (a *model*), and each filled-in form is an **object**.
- **A shopping cart**, called the **session**. You drop filled-in forms into the cart with \`add\`. Nothing reaches the warehouse until you go to the checkout and **commit**. If you walk away from the cart without checking out, the cart is emptied and nothing was saved.

One more thing: a Task form has a box "which project?" that holds a project's number. The translator can follow that number for you: "give me the project of this task", or "give me all tasks of this project." That link between two kinds of forms is a **relationship**.`
  },
  explain: `In lesson [5.3](#/lesson/m5-3) you used Python's built-in \`sqlite3\` to talk to a database. It works, and it showed you what really happens. But a web app that writes SQL text in every route gets messy fast: long strings, \`?\` placeholders, and rows that come back as plain tuples where you have to remember that position 2 means "done".

An **[[ORM|orm]]** (Object-Relational Mapper) removes that friction. It **maps** database [[tables|table]] to Python classes and [[rows|row]] to Python objects. You write Python. The ORM writes the SQL.

### Three layers

Three packages work together. You will see all three names in error messages, so it helps to know who is who:

| Layer | What it is | Who uses it |
|---|---|---|
| **sqlite3** | Python's built-in connection to a SQLite file (lesson 5.3). | SQLAlchemy |
| **[[SQLAlchemy|sqlalchemy]]** | The most widely used Python ORM. It builds SQL, runs it, and turns rows into objects. | Flask-SQLAlchemy |
| **[[Flask-SQLAlchemy|flask-sqlalchemy]]** | A thin layer of glue that plugs SQLAlchemy into Flask: one \`db\` object, the right configuration, and a session that is tidied up after every request. | Your app |

In this course you write \`flask_sqlalchemy\` code: Flask-SQLAlchemy **3.1** with SQLAlchemy **2**. Older tutorials show \`Task.query.all()\`. That old style still works, but the style you will learn here, \`db.select(Task)\`, is the current one.

### What Python turns into SQL

Here is the whole idea in one table. You do not have to write the right column. You only write the left one:

| You write (Python) | The ORM sends (SQL) |
|---|---|
| \`db.session.add(Task(title="Buy milk"))\` then \`db.session.commit()\` | \`INSERT INTO task (title, done) VALUES (?, ?)\` |
| \`db.select(Task).where(Task.done == False).order_by(Task.title)\` | \`SELECT ... FROM task WHERE task.done = 0 ORDER BY task.title\` |
| \`task.done = True\` then \`db.session.commit()\` | \`UPDATE task SET done=? WHERE task.id = ?\` |
| \`db.session.delete(task)\` then \`db.session.commit()\` | \`DELETE FROM task WHERE task.id = ?\` |

The \`?\` marks are placeholders: the values travel separately from the SQL text, as in a [[parameterized query|parameterized query]]. That is what keeps [[SQL injection|sql injection]] out, and the ORM does it for you every time. You will see these real lines yourself at the end of the lesson.

:::why Why use an ORM when SQL is not hard?
You still need to understand tables, rows, and keys. The ORM does not replace that knowledge, it saves typing and avoids a whole family of mistakes (a misspelled column inside a long string, a forgotten placeholder). It also lets you write \`task.title\` instead of \`row[1]\`. When something goes wrong, the error messages still mention SQL and table names, so lessons 5.1 to 5.3 keep paying off.
:::

### What you will build

A small app with two kinds of things: **projects**, and **tasks** that belong to a project. It shows each of the tools in this lesson once: models, creating tables, saving, reading with \`select\`, \`get_or_404\`, and a one-to-many relationship.`,
  diagram: 'db-table',
  sections: [
    {
      h: 'Install and configure',
      md: `Flask-SQLAlchemy is an extra package, so it must be installed into your project's [[virtual environment|virtual environment]] (lesson [1.5](#/lesson/m1-5) showed how to make and activate one). With \`(.venv)\` showing in your prompt, run:

\`\`\`terminal
(.venv) $ python -m pip install flask-sqlalchemy
\`\`\`

- \`python -m pip\` runs [[pip|pip]] with the Python of this environment, so the package lands in the right place.
- \`install flask-sqlalchemy\` downloads Flask-SQLAlchemy **and** SQLAlchemy, which it needs. pip prints several lines and ends with a line that starts with \`Successfully installed\`.

To check, ask pip about it. The version number can differ on your computer, as long as it starts with \`3.1\`:

\`\`\`terminal
(.venv) $ python -m pip show flask-sqlalchemy
Name: Flask-SQLAlchemy
Version: 3.1.1
Summary: Add SQLAlchemy support to your Flask application.
...
Requires: flask, sqlalchemy
\`\`\`

If your project has a \`requirements.txt\` (lesson [1.6](#/lesson/m1-6)), run \`python -m pip freeze > requirements.txt\` afterwards, so that anyone who installs your project gets the new package too. In the practice area on this page you install nothing: it fetches Flask-SQLAlchemy by itself the first time your code imports it.

### Tell the app where the database is

Flask-SQLAlchemy reads one setting from your app's configuration, the **database URI**: an address that names the kind of database and where it lives.

\`\`\`python
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"
\`\`\`

Read \`sqlite:///todo.db\` in two parts. \`sqlite://\` says "this is a SQLite database", and the rest, \`/todo.db\`, is the file name. (That is why there are **three** slashes in a row.) Then you create the one \`db\` object that the rest of your code uses:

\`\`\`python
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy(app)
\`\`\`

The name \`SQLAlchemy\` is a *class*, so \`SQLAlchemy(app)\` makes an object and ties it to your app. By habit the object is called \`db\`.

### Where does todo.db go? The instance folder

You did not say which folder \`todo.db\` belongs in, so where does it appear? When the path is **relative** (only a file name, \`todo.db\`), Flask-SQLAlchemy puts the file in your project's **[[instance folder|instance folder]]**, a folder named \`instance\` next to \`app.py\`. Flask-SQLAlchemy creates both the folder and the file for you. After the first run, your project looks like this:

\`\`\`text
todo-lists/
├── app.py
├── templates/
├── static/
└── instance/
    └── todo.db        <- created automatically
\`\`\`

The instance folder exists for data that belongs to **one installation** of your app (a database, secret settings), as opposed to code that you share. Two habits follow from that:

- Add \`instance/\` to your \`.gitignore\` file ([[gitignore|gitignore]]) so you never commit your data.
- If you want to start over with an empty database, stop the app and delete \`instance/todo.db\`. The next start builds a fresh one.

If you give a **full** path instead, the file goes exactly where you say.

:::note The practice area keeps its database in the browser's memory
The in-browser practice area has an instance folder too, but it lives in the browser's memory, not on your disk. Every time you press **Run app**, the practice area starts again with an empty database. On your own computer, \`instance/todo.db\` stays between runs.
:::`
    },
    {
      h: 'A model is a class',
      md: `A **[[model|model]]** is a Python class that describes one table. The class name becomes the table name, each attribute becomes a [[column|column]], and each object you make from the class becomes a [[row|row]].

\`\`\`python
class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, default=False, nullable=False)
\`\`\`

- \`class Task(db.Model):\` creates a model. Inheriting from \`db.Model\` ([[inheritance|inheritance]]) is what turns an ordinary class into a table description. The table is named after the class, in lower case with underscores: \`Task\` becomes \`task\`, and a class called \`TodoItem\` would become \`todo_item\`.
- Each \`db.Column(...)\` describes one column. The first argument is its **type**, and the other arguments are rules.

### Column types

| In Python | Column of the table | Holds |
|---|---|---|
| \`db.Integer\` | \`INTEGER\` | whole numbers |
| \`db.String(100)\` | \`VARCHAR(100)\` | short text, up to 100 characters (SQLite does not enforce the 100, other databases do) |
| \`db.Text\` | \`TEXT\` | text of any length |
| \`db.Boolean\` | \`BOOLEAN\` | \`True\` or \`False\` (SQLite stores it as 1 or 0) |

### Column rules

| Argument | What it means | If you break it |
|---|---|---|
| \`primary_key=True\` | This column identifies each row. The database fills it with 1, 2, 3, ... for you. This is the [[primary key|primary key]] (lesson [5.1](#/lesson/m5-1)). | Every table needs one. |
| \`nullable=False\` | The column **must** have a value. The default is \`True\`, which allows an empty value (\`NULL\`). | \`IntegrityError: NOT NULL constraint failed\` |
| \`unique=True\` | No two rows may have the same value. | \`IntegrityError: UNIQUE constraint failed\` |
| \`default=False\` | The value to use when you do not give one. | Nothing: it is a convenience. |

You will meet both \`IntegrityError\` messages in the mistakes section. They are the database protecting your data, which is the main reason to declare these rules.

:::note The \`default\` is applied when the row is saved
\`Task(title="Buy milk")\` leaves \`done\` empty (\`None\`) until you save the task. At that moment the default \`False\` is filled in. After the commit, \`task.done\` is \`False\`.
:::

### A readable print

An object printed on its own looks like \`<Task 1>\`. If you want to see more, add a method named \`__repr__\`. Python calls it whenever it needs to show the object as text. It is optional, but it helps when you debug:

\`\`\`python
    def __repr__(self):
        return f"<Task {self.id} {self.title!r}>"
\`\`\`

:::note Another way to write columns
Newer tutorials sometimes write \`title: Mapped[str] = mapped_column(String(100))\`. That style works too and gives your editor more information. This course uses \`db.Column\` because it reads closely like the SQL it creates. Both styles make the same tables.
:::`
    },
    {
      h: 'Creating the tables: db.create_all() and the application context',
      md: `Writing the model class does **not** create the table. The table is created when you call \`db.create_all()\`, and this call must happen inside an **[[application context|application context]]**. That sounds heavy, but it only means: "I am working for this particular Flask app right now." Flask-SQLAlchemy needs that, because the same \`db\` object could serve several apps, and it must know which one.

When Flask handles a request, it sets up the application context for you. Outside a request, such as at the bottom of \`app.py\`, you set it up yourself with a \`with\` block ([[context manager|context manager]], lesson [2.9](#/lesson/m2-9)):

\`\`\`python
with app.app_context():
    db.create_all()
\`\`\`

Everything inside the \`with\` block runs "inside" the app. When the block ends, the context is closed.

\`create_all()\` looks at every model and runs \`CREATE TABLE\` for each one whose table **does not exist yet**. This has two consequences you should know:

- It is safe to run on every start. If the tables are already there, it does nothing.
- It **never changes a table that already exists**. If you add a column to a model later, \`create_all()\` does not add it to the existing table, and you get \`no such column\` errors (see the mistakes section). Real projects handle this with **[[migrations|migration]]**: small scripts that change a table step by step while keeping its data. That is a topic for later. While learning, the fix is to delete \`instance/todo.db\` and start over.

The models must be defined **before** \`create_all()\` runs, because the call only knows about classes that already exist. That is why the \`with\` block is written *below* the models in \`app.py\`.`
    },
    {
      h: 'The session: add, then commit',
      md: `Your connection to the database during a request is the **[[db.session|db.session]]**. It is the shopping cart from the analogy. The rule is short: **changes only reach the database when you commit.**

\`\`\`python
task = Task(title="Buy milk")     # 1. fill in a form (nothing saved)
db.session.add(task)              # 2. put it in the cart (still nothing saved)
db.session.commit()               # 3. checkout: INSERT runs, the row exists
\`\`\`

Walk through those three lines:

1. \`Task(title="Buy milk")\` makes an ordinary Python object. The database does not know about it. Its \`id\` is \`None\`.
2. \`db.session.add(task)\` tells the session to remember it. The database still knows nothing.
3. \`db.session.commit()\` sends the saved work to the database in one go. A [[commit|commit]] makes it permanent. The database now picks the \`id\`, and \`task.id\` becomes \`1\`.

To add several at once, use \`db.session.add_all([...])\` with a list. To undo everything in the cart since the last commit, use \`db.session.rollback()\`.

:::warn If you forget the commit, nothing is saved, and nothing complains
At the end of each request, Flask-SQLAlchemy empties the cart. Work that was never committed is thrown away silently: no error, no warning. The next page then shows data that is missing. When "my data disappeared" happens, the first thing to check is \`db.session.commit()\`. The mistakes section shows it.
:::`
    },
    {
      h: 'Reading data: select, where, order_by',
      md: `To read rows, you build a **query** (a question for the database, lesson [5.2](#/lesson/m5-2)) with \`db.select\`, then hand it to the session to run:

\`\`\`python
query = db.select(Task).where(Task.done == False).order_by(Task.title)
tasks = db.session.execute(query).scalars().all()
\`\`\`

Take it apart:

- \`db.select(Task)\` means "choose rows from the \`task\` table." It builds a question. It does **not** run it yet.
- \`.where(Task.done == False)\` keeps only rows whose \`done\` column is false. \`Task.done\` is the **column**, not a value. Writing \`==\` between a column and a value does **not** give \`True\` or \`False\`. SQLAlchemy lets \`==\` build a piece of SQL instead (\`task.done = false\`). Outside a question like this one, \`==\` still gives \`True\` or \`False\`.
- \`.order_by(Task.title)\` sorts by title, A to Z. \`Task.title.desc()\` sorts Z to A.
- \`db.session.execute(query)\` **runs** the question. What comes back is a result made of one-item rows.
- \`.scalars()\` unwraps each row so you get the **Task objects** themselves.
- \`.all()\` collects them into an ordinary Python list.

You can chain more pieces. Each of these returns a new, longer question:

| Add this | What it does |
|---|---|
| \`.where(Task.title.contains("milk"))\` | the title has the text "milk" somewhere in it |
| \`.where(Task.done == False, Task.title.like("B%"))\` | both conditions must be true (\`%\` means "anything"; SQLite ignores capital letters here) |
| \`.order_by(Task.title.desc())\` | sort from Z to A |
| \`.limit(2)\` | only the first two rows |

### One row: first(), get, and get_or_404

Often you want a single row, not a list.

\`\`\`python
first_open = db.session.execute(query).scalars().first()   # an object, or None
task = db.session.get(Task, 1)                              # the row whose primary key is 1, or None
task = db.get_or_404(Task, 1)                               # the same, but a 404 page if it is missing
\`\`\`

- \`.first()\` gives the first object, or \`None\` when the question matched nothing.
- \`db.session.get(Task, 1)\` finds a row **by primary key**. It is the quickest lookup, and it returns \`None\` when there is no such row.
- **[[get_or_404|get_or_404]]** does the same, but when nothing is found it stops the view and answers \`404 NOT FOUND\`, the same as \`abort(404)\` from lesson [4.7](#/lesson/m4-7). It is the right tool for pages such as \`/project/<id>\`, where an unknown number should give your error page and not a crash.

Why is \`None\` a problem? If you carry on with \`task.title\` on a \`None\`, Python raises \`AttributeError\`, and a template may silently print nothing. \`get_or_404\` turns "no such row" into a clean 404 in one line.

### Changing and deleting (a first look)

A row you loaded is a live object. To change it, change its attributes and commit. To remove it, delete it and commit:

\`\`\`python
task = db.get_or_404(Task, 1)
task.done = True                 # the session notices the change by itself
db.session.commit()              # now the UPDATE runs

db.session.delete(task)          # mark the row for removal
db.session.commit()              # now the DELETE runs
\`\`\`

You do not call \`add\` for an object you loaded from the database: the session already knows it. The next lesson builds complete pages around these four moves (create, read, update, delete).`
    },
    {
      h: 'Relationships: one project has many tasks',
      md: `Real data is connected. A task belongs to a project, and a project has many tasks. That shape is called **[[one-to-many|one-to-many]]**: *one* project, *many* tasks. In the database, you build it with a [[foreign key|foreign key]]: a column in the "many" table that holds the primary key of its parent (lesson [5.1](#/lesson/m5-1)). Flask-SQLAlchemy adds a second tool on top, the **[[relationship|relationship]]**, so you do not have to look up the numbers yourself.

\`\`\`python
class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    tasks = db.relationship("Task", back_populates="project")


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey("project.id"), nullable=False)
    project = db.relationship("Project", back_populates="tasks")
\`\`\`

There are **two kinds of attribute** here, and they do different jobs:

1. **\`project_id\`** is a real column. \`db.ForeignKey("project.id")\` says: "this number is meant to be the \`id\` of a row in the \`project\` table." SQLite does not check this by default (lesson 5.3), and Flask-SQLAlchemy does not switch the check on, so a wrong number is saved without an error. Giving the object, \`project=personal\`, avoids wrong numbers. The text is the **table name** (lower case) and the column name, not the class name. It lives in the "many" side, \`Task\`, because each task points to one project.
2. **\`tasks\`** and **\`project\`** are **relationships**. They are *not* columns. They are Python conveniences. \`project.tasks\` gives the list of that project's tasks. \`task.project\` gives the project object of a task.

\`back_populates\` ties the two relationships together. The one on \`Project\` says \`back_populates="project"\` (the name of the matching attribute on \`Task\`) and the one on \`Task\` says \`back_populates="tasks"\`. When you change one side, the other side follows.

### Using it

\`\`\`python
personal = Project(name="Home")
milk = Task(title="Buy milk", project=personal)    # fills project_id for you
db.session.add(milk)                               # personal is added too
db.session.commit()

print(milk.project_id)       # 1, a real column
print(milk.project)          # <Project 1>, the object itself
print(personal.tasks)        # [<Task 1>], a list of objects
\`\`\`

- You give the **object**, \`project=personal\`, and never a number. SQLAlchemy fills \`project_id\` when it saves.
- Adding \`milk\` also adds \`personal\`, because the session follows the relationship.
- \`personal.tasks\` is an ordinary list. You can loop over it, count it with \`len()\`, or add to it with \`personal.tasks.append(...)\`. In a template, \`project.tasks\` works the same way.

:::warn A project that still has tasks cannot be deleted by default
Because \`Task.project_id\` is \`nullable=False\`, deleting a project that still has tasks fails with \`IntegrityError: NOT NULL constraint failed: task.project_id\`. The ORM tries to empty the tasks' \`project_id\`, and the rule says it must not be empty. If you want the tasks to disappear together with their project, say so on the relationship: \`db.relationship("Task", back_populates="project", cascade="all, delete-orphan")\`.
:::`
    },
    {
      h: 'Seeing the SQL (optional)',
      md: `To watch the translator work, switch on **echo**. It prints every SQL statement the ORM sends. Add one line before you create \`db\`:

\`\`\`python
app.config["SQLALCHEMY_ECHO"] = True
\`\`\`

Now every operation is printed in the terminal where the app runs. Here is the real output for a small program that adds one task and reads it back (shortened with \`...\`; the date, the time, and the timings will differ on your computer):

\`\`\`text
2026-12-21 16:27:13,729 INFO sqlalchemy.engine.Engine BEGIN (implicit)
2026-12-21 16:27:13,729 INFO sqlalchemy.engine.Engine INSERT INTO task (title, done) VALUES (?, ?)
2026-12-21 16:27:13,730 INFO sqlalchemy.engine.Engine [generated in 0.00014s] ('Buy milk', 0)
2026-12-21 16:27:13,730 INFO sqlalchemy.engine.Engine COMMIT
...
2026-12-21 16:27:13,738 INFO sqlalchemy.engine.Engine SELECT task.id, task.title, task.done
FROM task
WHERE task.done = 0 ORDER BY task.title
\`\`\`

- \`BEGIN (implicit)\` and \`COMMIT\` mark the start and the end of one unit of work. Your \`db.session.commit()\` is the \`COMMIT\`.
- The \`INSERT\` line shows the placeholders (\`?\`), and the next line shows the values that go into them: \`('Buy milk', 0)\`. The \`0\` is \`done=False\`.
- Turn echo off again when you are done, because it fills the terminal quickly.`
    },
    {
      h: 'The project folder',
      md: `Here is the app you will run in this lesson. It has two models, two seeded projects, and three pages.

\`\`\`text
todo-lists/
├── app.py                  <- models, create_all, sample data, routes
├── templates/
│   ├── base.html           <- the page frame and navigation
│   ├── index.html          <- all projects, with their task counts
│   ├── project.html        <- one project and its tasks (get_or_404)
│   └── open.html           <- every task that is not done (where + order_by)
├── static/
│   └── style.css
└── instance/
    └── todo.db             <- created automatically on the first start
\`\`\`

- **\`/\`** lists the projects, sorted by name.
- **\`/project/<id>\`** shows one project and all of its tasks, or a 404 for an id that does not exist.
- **\`/open\`** lists every unfinished task from all projects, sorted by title, and names the project each one belongs to.

The first time the app starts, it adds three sample tasks. On later starts it sees that the data is already there and adds nothing.`
    },
    {
      h: 'Running it on your own computer',
      md: `Start the app the usual way, from the project folder with \`(.venv)\` showing:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
127.0.0.1 - - [21/Dec/2026 11:02:05] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:12] "GET /project/1 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:20] "GET /open HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:31] "GET /project/99 HTTP/1.1" 404 -
\`\`\`

(The \`GET /static/style.css\` lines are left out here.)

- \`flask --app app run --debug\` starts the app in \`app.py\` with debug mode on (lesson [4.2](#/lesson/m4-2)).
- After the first start, look in your project folder: a new \`instance\` folder holds \`todo.db\`.
- \`GET /project/99\` ends in \`404\`: \`db.get_or_404\` found no project 99.
- The data is saved. Stop the app with Ctrl+C and start it again: the projects and tasks are still there. (The in-browser practice area is different: it starts with an empty database every time you press **Run app**.)`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    tasks = db.relationship("Task", back_populates="project")


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, default=False, nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey("project.id"), nullable=False)
    project = db.relationship("Project", back_populates="tasks")


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Project)).first() is None:
        personal = Project(name="Home")
        job = Project(name="Work")
        db.session.add_all([
            Task(title="Buy milk", project=personal),
            Task(title="Call grandma", project=personal, done=True),
            Task(title="Write report", project=job),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Project).order_by(Project.name)
    projects = db.session.execute(query).scalars().all()
    return render_template("index.html", projects=projects)


@app.route("/project/<int:project_id>")
def show_project(project_id):
    project = db.get_or_404(Project, project_id)
    return render_template("project.html", project=project)


@app.route("/open")
def open_tasks():
    query = db.select(Task).where(Task.done == False).order_by(Task.title)
    tasks = db.session.execute(query).scalars().all()
    return render_template("open.html", tasks=tasks)


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Projects{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Projects</a>
    <a href="{{ url_for('open_tasks') }}">Open tasks</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Projects</h1>

<ul>
  {% for project in projects %}
  <li><a href="{{ url_for('show_project', project_id=project.id) }}">{{ project.name }}</a> (tasks: {{ project.tasks|length }})</li>
  {% endfor %}
</ul>
{% endblock %}
`,
      'templates/project.html': `{% extends "base.html" %}
{% block title %}{{ project.name }}{% endblock %}
{% block content %}
<h1>{{ project.name }}</h1>

<ul>
  {% for task in project.tasks %}
  <li>{{ task.title }} ({{ "done" if task.done else "to do" }})</li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>

<p><a href="{{ url_for('index') }}">Back to all projects</a></p>
{% endblock %}
`,
      'templates/open.html': `{% extends "base.html" %}
{% block title %}Open tasks{% endblock %}
{% block content %}
<h1>Open tasks</h1>

<ul>
  {% for task in tasks %}
  <li>{{ task.title }} <small>in {{ task.project.name }}</small></li>
  {% else %}
  <li>Nothing left to do.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1e2a24;
  background: #f6fbf7;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #2e8b57;
}

nav a {
  margin-right: 1rem;
  color: #1f6b41;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #1f6b41;
}

small {
  color: #5a6b62;
}
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Projects', 'Home</a> (tasks: 2)', 'Work</a> (tasks: 1)'] } },
      { method: 'GET', path: '/project/1', expect: { status: 200, contains: ['Home', 'Buy milk (to do)', 'Call grandma (done)'] } },
      { method: 'GET', path: '/open', expect: { status: 200, contains: ['Open tasks', 'Buy milk', 'in Home', 'Write report', 'in Work'] } },
      { method: 'GET', path: '/project/99', expect: { status: 404 } }
    ],
    notes: {
      1: ['Imports `Flask` and `render_template` (lesson 4.4).', 'This is the only Flask import we need here: the routes only show pages.'],
      2: ['Imports the `SQLAlchemy` class from the `flask_sqlalchemy` package. Note the underscore in the package name.', 'It is the class we turn into the `db` object. Importing it needs Flask-SQLAlchemy to be installed.'],
      4: ['Creates the app.', 'Everything attaches to it, including the database.'],
      5: ['Sets the database URI: SQLite, in a file named `todo.db`.', 'A relative path puts the file in the `instance` folder. The setting must be in place **before** `SQLAlchemy(app)` runs.'],
      7: ['Creates the `db` object and ties it to the app.', 'You use `db` for models (`db.Model`), columns (`db.Column`), queries (`db.select`) and the session (`db.session`).'],
      10: ['Declares a model named `Project`. Inheriting from `db.Model` makes it a table, named `project`.', 'Every attribute that is a `db.Column` becomes a column.'],
      11: ['The primary key column: whole numbers that the database fills in as 1, 2, 3, ...', 'Each row needs one value that identifies it.'],
      12: ['A text column of up to 80 characters. It must have a value, and no two projects may share a name.', '`nullable=False` and `unique=True` are rules that the database enforces.'],
      13: ['Declares a **relationship**: `project.tasks` is the list of tasks of this project.', 'It is not a column. `"Task"` names the model (a string, because `Task` is defined below). `back_populates` names the matching attribute on `Task`.'],
      16: ['Declares the model `Task`, stored in a table named `task`.', 'Same pattern as `Project`.'],
      17: ['The primary key of the task table.', 'Every model has its own, starting at 1.'],
      18: ['The title, up to 100 characters, required.', 'Saving a task without a title fails with `NOT NULL constraint failed`.'],
      19: ['A true-or-false column that starts as `False` and may not be empty.', '`default=False` is used when you do not give a value.'],
      20: ['The **foreign key**: a whole number that holds the `id` of a row in the `project` table.', '`"project.id"` is the table name, a dot, and the column name. It is a real column in the task table.'],
      21: ['The other half of the relationship: `task.project` is the project object this task belongs to.', 'It matches `tasks` on `Project`. You never type a number for it.'],
      24: ['Opens an **application context** for the app.', 'Code outside a request needs one before it can touch the database. Without it you get `Working outside of application context`.'],
      25: ['Creates every table that does not exist yet.', 'The models above must already be defined. Existing tables are left alone.'],
      26: ['Asks for the first project. `.first()` gives a row, or `None` for an empty table.', 'This is how the code knows whether the sample data was added before.'],
      27: ['Makes a `Project` object for "Home".', 'Nothing is saved yet. It is only a Python object.'],
      28: ['Makes a second project, "Work".', 'The variable is called `job`, so it does not hide anything else.'],
      29: ['Adds three objects to the session at once.', '`add_all` takes a list. The projects are added automatically, because the tasks point to them.'],
      30: ['A task for the "Home" project. `project=personal` links them by object, not by number.', '`done` is left out, so the default `False` is used.'],
      31: ['A second task for "Home", marked as done.', 'Giving `done=True` replaces the default.'],
      32: ['A task for "Work".', 'Three tasks in all.'],
      33: ['Closes the list and the call.', 'Nothing is saved yet.'],
      34: ['Commits: sends everything to the database in one go.', 'Without this line, the sample data would be thrown away.'],
      37: ['Registers the home page.', 'GET only, which is the default.'],
      38: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
      39: ['Builds a question: all projects, sorted by name.', 'Nothing runs yet. The `db.select(...)` object only describes the question.'],
      40: ['Runs the question, unwraps the rows into `Project` objects, and makes a list.', 'A real list works in a template for `{% if %}` and `|length`.'],
      41: ['Renders `index.html` with the list.', 'The template loops over `projects`.'],
      44: ['Registers `/project/<int:project_id>`.', 'A whole number in the address arrives as `project_id` (lesson 4.3).'],
      45: ['Defines the view function.', 'The parameter name must match the one in the route.'],
      46: ['Finds the project with that primary key. If there is none, the function stops with a 404.', 'This line is why `/project/99` gives a 404 page and not a crash.'],
      47: ['Renders the page for that project.', 'In the template, `project.tasks` gives its tasks.'],
      50: ['Registers `/open`.', 'The page lists tasks from all projects.'],
      51: ['Defines the view function `open_tasks()`.', 'The name is the endpoint for `url_for("open_tasks")`.'],
      52: ['Builds the question: tasks that are not done, sorted by title.', '`Task.done == False` builds SQL, it does not compare two Python values.'],
      53: ['Runs it and collects the `Task` objects in a list.', 'The same two steps as before: `execute`, then `scalars().all()`.'],
      54: ['Renders `open.html`.', 'The template reads `task.project.name` for each task.'],
      57: ['Runs only when you start the file with `python app.py`.', 'The usual guard.'],
      58: ['Starts the development server with debug mode on.', 'For your own computer only. The practice area skips this line.']
    }
  },
  walkthrough: `Press **Run app**. The page for \`/\` opens, and the **server log** shows the request. Here is what happens, in order.

**At start-up (before any request):**

1. Python runs \`app.py\` from the top. It creates the app and sets \`SQLALCHEMY_DATABASE_URI\`.
2. \`SQLAlchemy(app)\` makes the \`db\` object. Nothing is opened yet.
3. The classes \`Project\` and \`Task\` are defined. They are only descriptions so far. No tables exist.
4. \`with app.app_context():\` opens the application context.
5. \`db.create_all()\` sends \`CREATE TABLE project (...)\` and \`CREATE TABLE task (...)\` to SQLite. The file \`instance/todo.db\` is created if it is not there.
6. The first-project check finds no rows, so the sample data is added: \`add_all\` puts two projects and three tasks in the session, and \`commit()\` sends the \`INSERT\` statements. Now \`project.id\` is 1 and 2, and \`task.id\` is 1 to 3.
7. The context closes, and the app is ready for requests.

**For \`GET /project/1\`:**

1. Flask matches the address to the route \`/project/<int:project_id>\` and calls \`show_project(1)\`.
2. \`db.get_or_404(Project, 1)\` asks the database for the row with primary key 1 and builds a \`Project\` object. (A found row is returned. A missing row would stop the function with a 404.)
3. \`render_template\` starts \`project.html\`. When the template reads \`project.tasks\`, SQLAlchemy sends a **second** query to fetch that project's tasks (those whose \`project_id\` is 1), and builds \`Task\` objects.
4. The template prints each title with "done" or "to do", and Flask answers \`200 OK\`.
5. When the request ends, Flask-SQLAlchemy closes the session. Nothing was changed, so there is nothing to lose.

**For \`GET /project/99\`:** \`get_or_404\` finds no row, so it stops the function, and Flask answers \`404 NOT FOUND\`.

**For \`GET /open\`:** the query asks for tasks where \`done\` is false, sorted by title. Two rows match ("Buy milk" and "Write report"). The template reads \`task.project.name\` for each, which fetches the project of that task.`,
  output: `Practice browser, in order:

/ : "Projects", then a list with "Home (tasks: 2)" and "Work (tasks: 1)"
/project/1 : "Home" with "Buy milk (to do)" and "Call grandma (done)"
/open : "Open tasks" with "Buy milk in Home" and "Write report in Work" ("Call grandma" is missing, because it is done)
/project/99 : the 404 page

Server log (practice area):
GET /  →  200 OK
GET /project/1  →  200 OK
GET /open  →  200 OK
GET /project/99  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'Using the database outside an application context (RuntimeError)',
      md: 'Flask-SQLAlchemy has to know which app it works for. Inside a route that is clear, because Flask has set up the application context. In plain code at the top of the file, it is not. Here `db.create_all()` runs on its own, and the app stops while it starts. After the first line below, Flask adds three more sentences: *"This typically means that you attempted to use functionality that needed the current application. To solve this, set up an application context with app.app_context(). See the documentation for more information."* They tell you the fix.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


db.create_all()`
      },
      error: `Traceback (most recent call last):
  File "app.py", line 14, in <module>
    db.create_all()
  ...
RuntimeError: Working outside of application context.`,
      fix: 'Wrap the call in `with app.app_context():`, as in the lesson. The same applies to any other use of `db.session` that is not inside a route: sample data, a cleanup script, a test.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return "Tables created"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Tables created' } }
        ]
      }
    },
    {
      title: 'Querying a table that was never created (OperationalError: no such table)',
      md: 'The models exist as Python classes, but nobody told the database to create the tables. The app starts, because nothing touches the database yet. The first query fails. SQLAlchemy prints the error, then the SQL statement it tried (`[SQL: SELECT task.id, task.title FROM task]`) and a link to its documentation.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///inbox.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return f"{len(tasks)} tasks"`,
        requests: [
          { method: 'GET', path: '/' }
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 15, in index
    tasks = db.session.execute(db.select(Task)).scalars().all()
  ...
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such table: task`,
      fix: 'Add `with app.app_context(): db.create_all()` **below the models**, so the tables exist before the first request. The word after `no such table:` (here `task`) tells you which table is missing. Also check that the model is defined **above** the `create_all()` call, because the call only knows the classes that exist at that moment.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///inbox.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return f"{len(tasks)} tasks"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '0 tasks' } }
        ]
      }
    },
    {
      title: 'Saving a row with a missing required value (IntegrityError: NOT NULL)',
      md: 'The `title` column says `nullable=False`, so the database refuses a row without one. Here the form field was missing (for example, the `<input>` had no `name`), and `request.form.get("title")` with no default gives `None`. The error appears at `commit()`, not when the task object is made. SQLAlchemy then prints the SQL it tried and the values: `[SQL: INSERT INTO task (title) VALUES (?)]` and `[parameters: (None,)]`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///form.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return "Home"


@app.route("/add", methods=["POST"])
def add():
    task = Task(title=request.form.get("title"))
    db.session.add(task)
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/add', data: {} }
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 26, in add
    db.session.commit()
  ...
sqlalchemy.exc.IntegrityError: (sqlite3.IntegrityError) NOT NULL constraint failed: task.title`,
      fix: 'Read the end of the message: `task.title` is the table and column that must not be empty. Fix it **before** the database sees it: read the field with a default, `request.form.get("title", "").strip()`, and when it is empty, answer with an error (lesson 4.6) instead of saving. The database rule is the last line of defense, not the way to talk to a visitor.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///form.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return "Home"


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    if not title:
        return "Please enter a title.", 400
    db.session.add(Task(title=title))
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/add', data: {}, expect: { status: 400, contains: 'Please enter a title.' } },
          { method: 'POST', path: '/add', data: { title: 'Buy milk' }, expect: { status: 302, location: '/' } }
        ]
      }
    },
    {
      title: 'Saving a duplicate in a unique column (IntegrityError: UNIQUE)',
      md: 'The `name` column says `unique=True`. The first project called "Home" is saved. The second one breaks the rule, and the error again appears at `commit()`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///projects.db"
db = SQLAlchemy(app)


class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return "Home"


@app.route("/add", methods=["POST"])
def add():
    name = request.form.get("name", "").strip()
    db.session.add(Project(name=name))
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/add', data: { name: 'Home' }, expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/add', data: { name: 'Home' } }
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 25, in add
    db.session.commit()
  ...
sqlalchemy.exc.IntegrityError: (sqlite3.IntegrityError) UNIQUE constraint failed: project.name`,
      fix: 'Ask first, and save only when the name is free: build a query with `.where(Project.name == name)` and check whether `.first()` finds anything. (Another way is to catch `IntegrityError` and call `db.session.rollback()`, but asking first gives clearer code for a beginner.) Then tell the visitor, with status 400 or by showing the form again.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///projects.db"
db = SQLAlchemy(app)


class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    return "Home"


@app.route("/add", methods=["POST"])
def add():
    name = request.form.get("name", "").strip()
    query = db.select(Project).where(Project.name == name)
    if db.session.execute(query).first() is not None:
        return "A project with that name already exists.", 400
    db.session.add(Project(name=name))
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/add', data: { name: 'Home' }, expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/add', data: { name: 'Home' }, expect: { status: 400, contains: 'already exists' } }
        ]
      }
    },
    {
      title: 'Forgetting db.session.commit() (no error, but the data is gone)',
      md: 'The route builds the task and adds it to the session, then redirects. Everything looks right: the log shows `302`, and the browser goes to the list. But the list is empty, because the task was never committed, and at the end of the request Flask-SQLAlchemy throws away whatever is still in the cart.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///cart.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return f"Tasks saved: {len(tasks)}"


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    db.session.add(Task(title=title))
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Buy milk' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Tasks saved: 0' } }
        ]
      },
      error: `(no error: the log shows  POST /add  →  302 FOUND  and then  GET /  →  200 OK, but the page says "Tasks saved: 0", and the same happens every time you try)`,
      fix: 'Add `db.session.commit()` after `db.session.add(...)`. The rule of thumb: every change (add, edit, delete) ends with a commit before you redirect. If data "disappears", look for the missing commit first.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///cart.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return f"Tasks saved: {len(tasks)}"


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    db.session.add(Task(title=title))
    db.session.commit()
    return redirect(url_for("index"))`,
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Buy milk' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Tasks saved: 1' } }
        ]
      }
    },
    {
      title: 'A 404 from get_or_404 (the row with that id does not exist)',
      md: 'This is not a bug in the code. `db.get_or_404(Task, 2)` looks for a row whose primary key is 2, and there is none. The most common reasons: the row was deleted, the id was typed by hand, or the database file was recreated and the numbers started again from 1.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///single.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Task(title="Buy milk"))
    db.session.commit()


@app.route("/task/<int:task_id>")
def show_task(task_id):
    task = db.get_or_404(Task, task_id)
    return escape(task.title)`,
        requests: [
          { method: 'GET', path: '/task/1', expect: { status: 200, contains: 'Buy milk' } },
          { method: 'GET', path: '/task/2', expect: { status: 404 } }
        ]
      },
      error: `(no Python error: the browser shows "Not Found", and the log shows  GET /task/2  →  404 NOT FOUND)`,
      fix: 'Check which ids exist: print them, or build the links from the data with `url_for("show_task", task_id=task.id)` instead of typing numbers. Remember that the practice area starts with an empty database every time you press **Run app**, so the rows you added before are gone. If you want a friendlier page than the default, add a 404 error handler (lesson 4.7).',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, url_for
from flask_sqlalchemy import SQLAlchemy
from markupsafe import escape

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///single.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add(Task(title="Buy milk"))
    db.session.commit()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    page = ""
    for task in tasks:
        link = url_for("show_task", task_id=task.id)
        page += f'<a href="{link}">{escape(task.title)}</a><br>'
    return page


@app.route("/task/<int:task_id>")
def show_task(task_id):
    task = db.get_or_404(Task, task_id)
    return escape(task.title)`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/task/1' } },
          { method: 'GET', path: '/task/1', expect: { status: 200, contains: 'Buy milk' } }
        ]
      }
    },
    {
      title: 'Adding a column to a model that already has a table (OperationalError: no such column)',
      md: 'Yesterday the `task` table was created with two columns. Today you add `priority` to the model and restart. `create_all()` sees that the table `task` exists and leaves it alone, so the database still has the old columns. The first query that asks for `priority` fails. You see this on your own computer, where `instance/todo.db` survives between runs. (The practice area starts with an empty database on every run, so you will not see it there.) SQLAlchemy then prints the SQL it tried: `[SQL: SELECT task.id, task.title, task.priority FROM task]`.',
      code: {
        lang: 'python',
        test: false,
        src: `class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    priority = db.Column(db.Integer, default=1)    # added today`
      },
      error: `Traceback (most recent call last):
  File "app.py", line 22, in index
    tasks = db.session.execute(db.select(Task)).scalars().all()
  ...
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such column: task.priority`,
      fix: 'Stop the app, delete the file `instance/todo.db`, and start the app again. `create_all()` then builds the table with all columns of the model. **You lose the data in that file**, which is fine while learning and unacceptable for a real site. Real projects use *migrations* (Flask-Migrate is the usual tool) to change tables without losing rows. Until then, treat the sample data as disposable and keep your seeding code, as in this lesson, so a fresh database fills itself again.'
    }
  ],
  project: {
    title: 'A bookshelf: authors, books, search, and sorting',
    md: `Build a **bookshelf** that reads from a database. It has two models (an author has many books), sample data that is added on the first start, a search box, sorting, and an author page. It only **reads** data. Lesson [5.5](#/lesson/m5-5) adds creating, editing, and deleting.

**Plan.**
1. Two models: \`Author\` (name, unique) and \`Book\` (title, pages, and a foreign key to its author), linked with \`relationship\` and \`back_populates\`.
2. A helper \`add_sample_books()\` puts five books by three authors into the database, and the start-up code calls it only when there are no books yet.
3. \`GET /\` builds a **query step by step**: start with \`db.select(Book)\`, add a \`.where(...)\` if the visitor searched (\`?q=hobbit\`), then add an \`.order_by(...)\` for the chosen sort order (\`?sort=pages\`).
4. \`GET /author/<id>\` shows one author and the books in \`author.books\`, or answers 404.

\`\`\`text
bookshelf/
├── app.py
├── templates/
│   ├── base.html
│   ├── index.html
│   └── author.html
├── static/
│   └── style.css
└── instance/
    └── bookshelf.db        <- created automatically
\`\`\`

**Try this.** Press **Run app**. Search for \`the\`, then \`ring\`, then something that does not exist. Click **pages** to sort by length. Click an author's name. Then visit \`/author/99\`.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///bookshelf.db"

db = SQLAlchemy(app)


class Author(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    books = db.relationship("Book", back_populates="author")


class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    pages = db.Column(db.Integer, nullable=False, default=0)
    author_id = db.Column(db.Integer, db.ForeignKey("author.id"), nullable=False)
    author = db.relationship("Author", back_populates="books")


def add_sample_books():
    shelley = Author(name="Mary Shelley")
    tolkien = Author(name="J. R. R. Tolkien")
    austen = Author(name="Jane Austen")
    db.session.add_all([
        Book(title="Frankenstein", pages=280, author=shelley),
        Book(title="The Hobbit", pages=310, author=tolkien),
        Book(title="The Fellowship of the Ring", pages=423, author=tolkien),
        Book(title="Emma", pages=474, author=austen),
        Book(title="Persuasion", pages=249, author=austen),
    ])
    db.session.commit()


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Book)).first() is None:
        add_sample_books()


@app.route("/")
def index():
    search = request.args.get("q", "").strip()
    sort = request.args.get("sort", "title")

    query = db.select(Book)
    if search:
        query = query.where(Book.title.contains(search))
    if sort == "pages":
        query = query.order_by(Book.pages)
    else:
        query = query.order_by(Book.title)

    books = db.session.execute(query).scalars().all()
    return render_template("index.html", books=books, search=search, sort=sort)


@app.route("/author/<int:author_id>")
def show_author(author_id):
    author = db.get_or_404(Author, author_id)
    return render_template("author.html", author=author)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Bookshelf{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Bookshelf</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>The bookshelf</h1>

<form method="get" action="{{ url_for('index') }}">
  <label for="q">Search titles</label>
  <input type="text" id="q" name="q" value="{{ search }}">
  <input type="hidden" name="sort" value="{{ sort }}">
  <button type="submit">Search</button>
</form>

<p>
  Sort by:
  <a href="{{ url_for('index', q=search, sort='title') }}">title</a>
  <a href="{{ url_for('index', q=search, sort='pages') }}">pages</a>
</p>

{% if books %}
<ul>
  {% for book in books %}
  <li>
    {{ book.title }} by
    <a href="{{ url_for('show_author', author_id=book.author.id) }}">{{ book.author.name }}</a>
    ({{ book.pages }} pages)
  </li>
  {% endfor %}
</ul>
{% else %}
<p>No books match "{{ search }}".</p>
{% endif %}
{% endblock %}
`,
        'templates/author.html': `{% extends "base.html" %}
{% block title %}{{ author.name }}{% endblock %}
{% block content %}
<h1>{{ author.name }}</h1>

<ul>
  {% for book in author.books %}
  <li>{{ book.title }} ({{ book.pages }} pages)</li>
  {% endfor %}
</ul>

<p><a href="{{ url_for('index') }}">Back to the bookshelf</a></p>
{% endblock %}
`,
        'static/style.css': `body {
  font-family: Georgia, serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #2a2233;
  background: #faf7ff;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #7c4dbd;
}

nav a {
  color: #5b2f9a;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #5b2f9a;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 70%;
  box-sizing: border-box;
}

button {
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #7c4dbd;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['The bookshelf', 'Emma', 'Frankenstein', 'The Hobbit', 'Mary Shelley', '474 pages'] } },
        { method: 'GET', path: '/?q=hobbit', expect: { status: 200, contains: ['The Hobbit', 'J. R. R. Tolkien'] } },
        { method: 'GET', path: '/?q=zzz', expect: { status: 200, contains: 'No books match "zzz".' } },
        { method: 'GET', path: '/?sort=pages', expect: { status: 200, contains: ['Persuasion', 'Emma'] } },
        { method: 'GET', path: '/author/2', expect: { status: 200, contains: ['J. R. R. Tolkien', 'The Fellowship of the Ring (423 pages)', 'The Hobbit (310 pages)'] } },
        { method: 'GET', path: '/author/99', expect: { status: 404 } }
      ],
      notes: {
        1: ['Imports Flask, `render_template`, and `request` (lesson 4.6) for the search box.', '`request.args` reads the query string.'],
        2: ['Imports the `SQLAlchemy` class.', 'We turn it into the `db` object below.'],
        4: ['Creates the app.', 'Everything attaches to it.'],
        5: ['Points the database at a SQLite file named `bookshelf.db` in the instance folder.', 'A different file name from the lesson app, so the two never share data.'],
        7: ['Creates the `db` object.', 'The rest of the file uses it for models, queries, and the session.'],
        10: ['The model `Author`, stored in the table `author`.', 'One author has many books.'],
        11: ['The primary key.', 'The database numbers authors 1, 2, 3.'],
        12: ['The name: required and unique.', 'Two authors with the same name would break the `UNIQUE` rule.'],
        13: ['The relationship: `author.books` is a list of that author\'s books.', 'It matches the `author` attribute on `Book`.'],
        16: ['The model `Book`, in the table `book`.', 'Many books can point to the same author.'],
        17: ['The primary key of the book table.', 'Every book gets its own number.'],
        18: ['The title, required.', 'Up to 120 characters.'],
        19: ['The number of pages: required, and `0` if you do not say.', '`default=0` fills in a value so that the `NOT NULL` rule is never broken by a forgotten argument.'],
        20: ['The foreign key: the `id` of an author.', 'It is the column that links a book to one row in the `author` table.'],
        21: ['`book.author` is the author object of this book.', 'The template uses it for `book.author.name`.'],
        24: ['A helper function that adds sample data.', 'Putting it in a function keeps the start-up code short and clear.'],
        25: ['Makes an `Author` object.', 'Nothing is saved yet.'],
        26: ['A second author.', 'The name has dots and spaces. Text columns accept any characters.'],
        27: ['A third author.', 'Three authors in all.'],
        28: ['Adds a list of books to the session in one go.', 'The authors are added automatically, because the books point to them.'],
        29: ['A book by `shelley`. `author=shelley` links the objects, and SQLAlchemy fills `author_id`.', 'You give the author object, not a number.'],
        30: ['A book by `tolkien`.', 'One author can have several books.'],
        31: ['A second book by the same author.', 'Both books share one `author` row.'],
        32: ['A book by `austen`.', 'Same pattern.'],
        33: ['A second book by `austen`.', 'Five books in all.'],
        34: ['Closes the list and the call.', 'Nothing is saved yet.'],
        35: ['Commits: everything goes to the database together.', 'If anything fails, none of it is saved.'],
        38: ['Opens an application context.', 'This code runs outside a request, so it needs one.'],
        39: ['Creates the tables if they are missing.', 'Safe to run on every start.'],
        40: ['Asks for the first book, or `None` when the table is empty.', 'This is how the code knows whether the sample data is already there.'],
        41: ['Adds the sample data, only on the very first start.', 'On later starts the books already exist, and the data is not duplicated.'],
        44: ['Registers the home page.', 'GET only.'],
        45: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
        46: ['Reads the search text from `?q=...`, with `""` as the default, and removes extra spaces.', 'A missing `q` is an empty string, never a crash.'],
        47: ['Reads the sort choice from `?sort=...`, with `"title"` as the default.', 'Anything else the visitor types is not trusted: it is only compared below.'],
        49: ['Starts the question: all books.', 'Nothing runs yet.'],
        50: ['Only when the visitor searched...', 'An empty string counts as false.'],
        51: ['...keep only books whose title contains the text.', '`.where(...)` returns a new, longer question, so we store it back in `query`.'],
        52: ['If the visitor chose to sort by pages...', 'Compared with `==`, as for any two strings.'],
        53: ['...sort by the number of pages, smallest first.', '`order_by` adds the sort to the question.'],
        54: ['Any other value...', 'This covers the default and anything unexpected.'],
        55: ['...sort by title.', 'A safe default.'],
        57: ['Runs the finished question and turns the rows into a list of `Book` objects.', 'One query with up to three parts, built from the visitor\'s choices.'],
        58: ['Renders the page, and passes the search and sort so the form can show them again.', 'The text box keeps what was typed.'],
        61: ['Registers `/author/<int:author_id>`.', 'The number in the address arrives as `author_id`.'],
        62: ['Defines the view function.', 'The parameter name matches the route.'],
        63: ['Loads the author by primary key, or stops with a 404.', 'This is the one line that protects the page from unknown ids.'],
        64: ['Renders the author page.', 'In the template, `author.books` lists their books.'],
        67: ['Runs only for `python app.py`.', 'The usual guard.'],
        68: ['Starts the development server with debug mode on.', 'For your own computer only.']
      }
    },
    output: `Practice browser:
/ : "The bookshelf" with five books sorted by title: Emma, Frankenstein, Persuasion, The Fellowship of the Ring, The Hobbit, each with its author and page count
/?q=hobbit : only "The Hobbit by J. R. R. Tolkien (310 pages)"
/?q=zzz : "No books match "zzz"."
/?sort=pages : Persuasion (249), Frankenstein (280), The Hobbit (310), The Fellowship of the Ring (423), Emma (474)
/author/2 : "J. R. R. Tolkien" with two books
/author/99 : the 404 page

Server log:
GET /  →  200 OK
GET /?q=hobbit  →  200 OK
GET /author/2  →  200 OK
GET /author/99  →  404 NOT FOUND`
  },
  exercise: {
    md: `A little shop already has pages and templates, but its database part is missing. Complete **\`app.py\`** by following the four \`TODO\` comments. The templates are finished.

1. **TODO 1.** In \`Product\`, add a \`name\` column (text up to 60 characters, required, unique) and a \`price\` column (a whole number of dollars, required, \`0\` by default).
2. **TODO 2.** Inside the application context, when the table has no products, add Tea (3), Coffee (5), Cocoa (4), and Water (1), and commit.
3. **TODO 3.** In \`cheap()\`, select the products whose price is **less than 4**, cheapest first, and make a list.
4. **TODO 4.** In \`show_product()\`, load the product with \`db.get_or_404\`.

Press **Run app**. The home page should list four products by name, \`/cheap\` should show Water and then Tea, and \`/product/99\` should give a 404.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shop.db"
db = SQLAlchemy(app)


class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    # TODO 1: add a name column and a price column


with app.app_context():
    db.create_all()
    # TODO 2: when there are no products yet, add four and commit


@app.route("/")
def index():
    query = db.select(Product).order_by(Product.id)
    products = db.session.execute(query).scalars().all()
    return render_template("index.html", products=products, heading="All products")


@app.route("/cheap")
def cheap():
    # TODO 3: build a query for products cheaper than 4, cheapest first
    products = []
    return render_template("index.html", products=products, heading="Cheap products")


@app.route("/product/<int:product_id>")
def show_product(product_id):
    # TODO 4: load the product, or give a 404
    product = None
    return render_template("product.html", product=product)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{{ heading }}</title>
</head>
<body>
  <h1>{{ heading }}</h1>
  <ul>
    {% for product in products %}
    <li><a href="{{ url_for('show_product', product_id=product.id) }}">{{ product.name }}</a>: \${{ product.price }}</li>
    {% else %}
    <li>No products.</li>
    {% endfor %}
  </ul>
  <p><a href="{{ url_for('index') }}">All</a> | <a href="{{ url_for('cheap') }}">Cheap</a></p>
</body>
</html>
`,
        'templates/product.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{{ product.name }}</title>
</head>
<body>
  <h1>{{ product.name }}</h1>
  <p>Price: \${{ product.price }}</p>
  <p><a href="{{ url_for('index') }}">Back to all products</a></p>
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'All products' } }
      ]
    },
    hints: [
      'TODO 1 is two lines inside the class, written like `id`: `name = db.Column(db.String(60), nullable=False, unique=True)` and `price = db.Column(db.Integer, nullable=False, default=0)`.',
      'TODO 2: copy the pattern from the lesson. Inside the `with` block, `if db.session.execute(db.select(Product)).first() is None:`, and below it `db.session.add_all([Product(name="Tea", price=3), ...])` and `db.session.commit()`.',
      'TODO 3: `query = db.select(Product).where(Product.price < 4).order_by(Product.price)`, then `products = db.session.execute(query).scalars().all()`. The comparison `Product.price < 4` builds SQL, in the same way as `==` did.',
      'TODO 4 is one line: `product = db.get_or_404(Product, product_id)`. With the `None` left in, the product page opens but is empty, and there is no 404.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shop.db"
db = SQLAlchemy(app)


class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False, unique=True)
    price = db.Column(db.Integer, nullable=False, default=0)


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Product)).first() is None:
        db.session.add_all([
            Product(name="Tea", price=3),
            Product(name="Coffee", price=5),
            Product(name="Cocoa", price=4),
            Product(name="Water", price=1),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Product).order_by(Product.id)
    products = db.session.execute(query).scalars().all()
    return render_template("index.html", products=products, heading="All products")


@app.route("/cheap")
def cheap():
    query = db.select(Product).where(Product.price < 4).order_by(Product.price)
    products = db.session.execute(query).scalars().all()
    return render_template("index.html", products=products, heading="Cheap products")


@app.route("/product/<int:product_id>")
def show_product(product_id):
    product = db.get_or_404(Product, product_id)
    return render_template("product.html", product=product)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{{ heading }}</title>
</head>
<body>
  <h1>{{ heading }}</h1>
  <ul>
    {% for product in products %}
    <li><a href="{{ url_for('show_product', product_id=product.id) }}">{{ product.name }}</a>: \${{ product.price }}</li>
    {% else %}
    <li>No products.</li>
    {% endfor %}
  </ul>
  <p><a href="{{ url_for('index') }}">All</a> | <a href="{{ url_for('cheap') }}">Cheap</a></p>
</body>
</html>
`,
        'templates/product.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{{ product.name }}</title>
</head>
<body>
  <h1>{{ product.name }}</h1>
  <p>Price: \${{ product.price }}</p>
  <p><a href="{{ url_for('index') }}">Back to all products</a></p>
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['All products', 'Tea', 'Coffee', 'Cocoa', 'Water'] } },
        { method: 'GET', path: '/cheap', expect: { status: 200, contains: ['Cheap products', 'Water', 'Tea'] } },
        { method: 'GET', path: '/product/2', expect: { status: 200, contains: ['Coffee', 'Price: $5'] } },
        { method: 'GET', path: '/product/99', expect: { status: 404 } }
      ]
    },
    solutionMd: 'Each TODO uses one tool from the lesson. **TODO 1** adds two columns with their rules (`nullable`, `unique`, `default`). **TODO 2** checks `.first() is None` so the sample data is added only once, then uses `add_all` and a **commit**, without which nothing would be saved. **TODO 3** builds a question with `.where(Product.price < 4)` (a comparison on a column builds SQL, as `==` did) and `.order_by(Product.price)`. **TODO 4** replaces the `None` with `db.get_or_404`, so an unknown id gives a 404 page instead of an empty product page.',
    output: `Practice browser:
/ : "All products" with Tea: $3, Coffee: $5, Cocoa: $4, Water: $1
/cheap : "Cheap products" with Water: $1, then Tea: $3
/product/2 : "Coffee" and "Price: $5"
/product/99 : the 404 page

Server log:
GET /  →  200 OK
GET /cheap  →  200 OK
GET /product/2  →  200 OK
GET /product/99  →  404 NOT FOUND`
  },
  quiz: [
    {
      q: 'What does an ORM such as SQLAlchemy do for you?',
      answer: 2,
      options: [
        ['It replaces the database, so no SQLite file is needed', 'No. The data is still stored in a database (here, a SQLite file). The ORM sits between your Python code and that database.'],
        ['It makes the database faster', 'Speed is not its purpose. The ORM can even add a little work. What it adds is convenience and safety.'],
        ['It maps tables to Python classes and rows to objects, and writes the SQL for you', 'Yes. You work with `Task` objects and attributes such as `task.title`, and it builds the `INSERT`, `SELECT`, `UPDATE`, and `DELETE` statements, with safe placeholders.'],
        ['It checks your HTML templates for mistakes', 'No. Templates belong to Jinja2. The ORM only deals with data.']
      ]
    },
    {
      q: 'Your route runs `db.session.add(Task(title="Buy milk"))` and then returns a redirect. A moment later the list page does not show the task, and there is no error. What is the most likely cause?',
      answer: 1,
      options: [
        ['The title is too short', 'A short title does not cause this. A rule that is broken, such as `nullable=False`, raises an error.'],
        ['`db.session.commit()` was never called, so the task was thrown away at the end of the request', 'Yes. `add` only puts the object in the session (the cart). Without a commit, nothing is saved for good, and Flask-SQLAlchemy empties the session without a warning.'],
        ['`db.create_all()` was called twice', 'Calling `create_all()` more than once is safe. It only creates tables that are missing.'],
        ['The `instance` folder is full', 'Folders do not fill up like this. Nothing in the symptom points to a storage problem.']
      ]
    },
    {
      q: 'What does `Task.done == False` produce inside `db.select(Task).where(...)`?',
      answer: 0,
      options: [
        ['A piece of SQL (a condition), which is added to the question and run later by the database', 'Yes. SQLAlchemy changes what `==` does on a column. The result is a condition, shown as `task.done = false`, not a Python `True` or `False`.'],
        ['The Python value `False`, because a column is never equal to `False`', 'No. `Task.done` is not a value, it describes a column. Its `==` builds SQL.'],
        ['The list of tasks that are not done', 'Not yet. The list comes only after `db.session.execute(...)`. The `where` part only describes which rows to choose.'],
        ['An error, because `==` cannot be used with a column', 'It can. That is how conditions are written in this style.']
      ]
    },
    {
      q: 'In a one-to-many relationship (one project, many tasks), where does the foreign key go?',
      answer: 3,
      options: [
        ['In the `Project` table, as a column that holds a list of task ids', 'A cell holds one value, not a list. The link is stored on the other side.'],
        ['In neither table: the `relationship` is the foreign key', 'No. The `relationship` is a Python convenience and creates no column. The foreign key is a real column.'],
        ['In both tables, so each one points to the other', 'One pointer is enough. Both sides of the relationship use that single column.'],
        ['In the `Task` table, as `project_id`, which holds the `id` of the project the task belongs to', 'Yes. Each task points to exactly one project, so the "many" table holds the key. `db.relationship` then lets you write `project.tasks` and `task.project`.']
      ]
    },
    {
      q: 'The app starts, but the first page crashes with `sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such table: task`. What should you check first?',
      answer: 1,
      options: [
        ['Whether the `title` column is long enough', 'A column length would not make a whole table missing.'],
        ['Whether `db.create_all()` runs, inside `with app.app_context():`, below the models', 'Yes. The classes alone create nothing. `create_all()` builds the tables that do not exist yet, and the models must already be defined when it runs.'],
        ['Whether debug mode is on', 'Debug mode does not create tables. It only changes how errors are shown.'],
        ['Whether the route uses `get_or_404`', 'The route could use anything. A missing table fails every query, not only that one.']
      ]
    }
  ],
  recap: [
    'An **ORM** turns tables into **classes** (models) and rows into **objects**, and writes the SQL for you. Flask-SQLAlchemy connects SQLAlchemy to Flask. Install it with `python -m pip install flask-sqlalchemy`.',
    'Set `app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"` and create `db = SQLAlchemy(app)`. A relative SQLite path puts the file in the **`instance/`** folder. Keep that folder out of Git.',
    'A model is `class Task(db.Model)` with `db.Column(...)` attributes: `primary_key`, `nullable`, `unique`, `default`. Create the tables with `with app.app_context(): db.create_all()` below the models. It never changes a table that already exists.',
    '**Changes need a commit.** `db.session.add(obj)` then `db.session.commit()`. Without the commit, the data is silently thrown away at the end of the request.',
    'Read with `db.session.execute(db.select(Task).where(...).order_by(...)).scalars().all()`. Look up one row with `db.session.get(Task, id)`, or `db.get_or_404(Task, id)` to answer a 404 when it is missing.',
    'A **one-to-many** link needs a **foreign key** column (`project_id`) and a `db.relationship` on each side with `back_populates`. Give objects, not numbers: `Task(title="x", project=project)`.',
    'Read the end of an error: `no such table`, `NOT NULL constraint failed: task.title`, and `UNIQUE constraint failed` name exactly what to fix.'
  ]
};
