/* Module 6, lesson 1: Project: a to-do list web app (planned first, then built in six steps). */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m6-1'] = {
  id: 'm6-1',
  minutes: 120,
  goal: [
    'plan a small web app before you code it: the features, the data model, the routes, and the build order',
    'set up a project folder with a virtual environment and install Flask and Flask-SQLAlchemy',
    'build an app in six small steps, where every step is a complete app that runs',
    'use one form template and one check function for both adding and editing',
    'flip a true/false column with a POST route, and delete a row with a POST route, each ending in a redirect',
    'filter a list with a query string such as `?show=open`, and show a count of what is left',
    'store an optional date with `db.Date` and `date.fromisoformat`, and handle empty or bad input',
    'recognize the most likely errors of this kind of project and fix them'
  ],
  analogy: {
    icon: '🏗️',
    md: `Picture building a **small garden shed** from a plan.

- **The wish list** is your feature list: "a door, a shelf, a window". It says what the shed must have, and it stops you adding a swimming pool halfway through.
- **The materials list** is your data model: how many boards, how many screws, of what size. You cannot build without knowing what you are made of.
- **The floor plan** is your list of routes: where the door is, where the window is, which wall has which opening.
- **The build order** is your steps. You lay the floor first, then the walls, then the roof, and only at the end you paint. After the floor, you stand on it to check that it is level. You do not wait until the roof is on to find out that the floor is crooked.

A web app is built the same way. You plan it, you build the **floor** (a page that works), and after every step you stand on what you built and check it.`
  },
  explain: `In lessons [5.4](#/lesson/m5-4) and [5.5](#/lesson/m5-5) you learned the tools: models, \`db.session\`, \`db.select\`, \`get_or_404\`, and the six-step recipe for create, update, and delete. In lessons [4.6](#/lesson/m4-6) and [4.7](#/lesson/m4-7) you learned forms, checks, redirects, and flash messages. This lesson uses all of it. You will plan a whole app, and then build it in small steps.

:::tip Errors are clues, not failures
In a project, things will break. A red error page is the app telling you what it needs. Read the last line of the message first. It usually names the problem. This lesson has a section of real errors from this exact project, so you will have met them before they happen.
:::

### Plan first, code second

Beginners often open the editor and start typing. After an hour, they have half of ten ideas. A plan takes ten minutes and saves hours. A plan answers four questions:

1. **What can the visitor do?** (the **features**)
2. **What must the app remember?** (the **data model**)
3. **Which pages and addresses does it need?** (the **routes**)
4. **In which order do we build it?**

A [[feature|feature]] is one thing a visitor can do, written as a short sentence. Writing features down tells you when you are finished. It also tells you what to leave out.

### Question 1: the features

This is the feature list of the to-do app. The last column says in which step of this lesson the feature appears.

| # | The visitor can... | Step |
|---|---|---|
| 1 | see a list of tasks | 1 and 2 |
| 2 | add a task | 3 |
| 3 | mark a task done, and undo that | 4 |
| 4 | delete a task | 4 |
| 5 | change the text of a task | 5 |
| 6 | show only the open tasks, or only the done tasks | 6 |
| 7 | see how many tasks are left | 6 |
| 8 | give a task an optional due date | 6 |

Features 1 to 4 are the **must haves**: without them it is not a to-do list. Features 5 to 8 are **nice to have**. We build the must haves first, so that after step 4 you already have an app you could use every day.

### Question 2: the data model

Next, ask: "What must I store for each task?" Each answer becomes a column. This table is the [[data model|data model]] of the app: the one model, \`Task\`, and its columns.

| Column | Type | Rule | Example | Step |
|---|---|---|---|---|
| \`id\` | \`db.Integer\`, primary key | the database numbers the rows | \`1\` | 2 |
| \`title\` | \`db.String(100)\` | required | \`"Buy milk"\` | 2 |
| \`done\` | \`db.Boolean\` | required, starts as \`False\` | \`False\` | 2 |
| \`due\` | \`db.Date\` | **optional** | \`2026-12-31\` or nothing | 6 |

Two choices are worth a second look:

- **Only store what a feature needs.** There is no "created on" column, because no feature uses it. You can add a column later.
- **\`due\` has no \`nullable=False\`.** So a task may have no due date, and the database stores \`NULL\` ([[null|null]]). In Python, a missing date is \`None\`.

### Question 3: the pages and routes

Now list one route for each thing the visitor does. Remember the rule from lesson 5.5: pages that only **show** things use GET. Everything that **changes** data uses POST and ends with a redirect.

| Address | Methods | What it does | Step |
|---|---|---|---|
| \`/\` | GET | shows the list (later also \`?show=open\`, \`?show=done\`) | 1 |
| \`/add\` | GET, POST | GET shows the empty form. POST checks it and saves | 3 |
| \`/task/<id>/toggle\` | POST | flips a task between open and done, then redirects | 4 |
| \`/task/<id>/delete\` | POST | deletes a task, then redirects | 4 |
| \`/task/<id>/edit\` | GET, POST | GET shows the filled-in form. POST checks it and saves | 5 |

It also helps to sketch the main page on paper before you write HTML. A rough sketch of a page is called a [[wireframe|wireframe]]. This is the wireframe for the list page of the finished app:

\`\`\`text
+------------------------------------------------------------+
| To-do    Add a task                                        |
+------------------------------------------------------------+
| My tasks                                                   |
| 1 task left                                                |
| Show:  [All]  [Open]  [Done]                               |
|                                                            |
| [Done]  Buy milk      due 2026-12-31   Edit  [Delete]      |
| [Undo]  Call grandma  (crossed out)    Edit  [Delete]      |
+------------------------------------------------------------+
\`\`\`

### Question 4: the build order

The safest way to build is [[incremental development|incremental development]]: build the **thinnest slice** that works, run it, and only then add the next piece. After every step the app runs. If something breaks, you know the last change caused it, because the step before it worked.

1. **Step 1:** set up the folder, the virtual environment, and the packages. Show a page with a hard-coded list.
2. **Step 2:** add the \`Task\` model. Read the list from the database.
3. **Step 3:** add tasks (a form, a check, a save, a flash message, a redirect).
4. **Step 4:** mark done and undo, and delete.
5. **Step 5:** edit a task.
6. **Step 6:** the finished app: filters, a count of what is left, an optional due date, nicer CSS, and a 404 page.

### The finished folder

This is how the project folder looks at the end. Every file is shown in full in the step that creates or changes it.

\`\`\`text
todo-app/
├── .venv/                  <- your virtual environment (step 1). Not part of your code
├── app.py                  <- the model, the checks, and all the routes
├── templates/
│   ├── base.html           <- page frame, navigation, flash messages (step 1)
│   ├── index.html          <- the list of tasks (step 1)
│   ├── form.html           <- one form for adding AND editing (step 3)
│   └── error.html          <- the 404 page (step 6)
├── static/
│   └── style.css           <- the CSS (step 1, grows until step 6)
└── instance/
    └── todo.db             <- the SQLite database, created automatically (step 2)
\`\`\`

:::note How long does this take?
This is a project, so it takes longer than a normal lesson. Plan on **an hour and a half to two hours**, and take breaks between steps. Every step ends with a working app, so a break never leaves you stuck in the middle.
:::`,
  diagram: 'db-table',
  sections: [
    {
      h: 'How the steps work',
      md: `Every step below has the same four parts, always in this order:

1. **What is new, and why.** Short, before any code.
2. **The complete files.** The templates and CSS are written out in full in the text. The complete \`app.py\` is the code block under the text. The lines marked with a yellow dot have a note: hover over one, click it, or tab to it.
3. **Run this step here.** Under each \`app.py\` there is a fold-out lab. It holds **all the files** of that step, so you can try the step without installing anything.
4. **Check that it works.** What to click, and what you should see.

:::warn The practice area starts empty every time
Each press of **Run app** in the lab writes the files again and starts with an **empty database**. On your own computer, the file \`instance/todo.db\` stays between runs. That is the whole point of a database, and it matters in step 6.
:::

### Building it on your own computer

You get the most from this lesson by typing the steps into your own project folder. At each step, replace the files that changed with the new versions. A file that does not change in a step is **not** shown again, but it must still be in your folder.

The copy button on every code block saves typing, but typing teaches your fingers and your eyes. Do a mix.

If a step does not behave as shown, do not move on. Compare your files with the lesson, one file at a time. The mistakes section near the end shows the errors you are most likely to meet, with the fix for each.`
    },
    {
      h: 'Step 1, part 1: the folder, the virtual environment, and the packages',
      md: `**What you do in this part:** make the project folder, put a [[virtual environment|virtual environment]] in it, and install the two packages the whole project needs. Nothing here is new. It is lessons 1.4, 1.5, and 1.6 again, now for a real project.

**Why a virtual environment?** It is a clean box for this project only (lesson 1.5). Packages you install into it do not mix with other projects.

**Why install both packages now?** \`flask\` runs the web app. \`flask-sqlalchemy\` connects it to a database (lesson 5.4), and it brings SQLAlchemy along. Step 1 does not use the database yet, but installing once is easier than stopping later.

Pick your system below. The commands do the same things.

### What each command does

| Command | What it does |
|---|---|
| \`mkdir todo-app\` | makes a new folder called \`todo-app\` |
| \`cd todo-app\` | moves the terminal into that folder |
| \`python -m venv .venv\` | creates the virtual environment in a folder called \`.venv\`. **\`-m\`** means "run a module that comes with Python as a program". **\`venv\`** is that module. **\`.venv\`** is the name of the new folder. |
| activating it | switches this terminal to the box. Your prompt starts with \`(.venv)\` when it worked |
| \`python -m pip install flask flask-sqlalchemy\` | **\`-m pip\`** runs the pip of *this* Python (so it installs into the box). **\`install\`** is the action. The two names after it are the packages, separated by a space |
| \`mkdir templates\` and \`mkdir static\` | make the two folders Flask looks in for HTML files and for CSS (lessons 4.4 and 4.5). They must have exactly these names |

\`pip\` prints many lines while it downloads and installs. If it ends without a red error message, it worked. The last command of the list below checks the install. **\`-c\`** means "run the text that follows as a tiny Python program". It prints one line if both packages can be imported. If you see \`ModuleNotFoundError\`, the box is not active, or the install did not finish. Activate the box again and repeat the \`pip install\` line.`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
$ mkdir todo-app
$ cd todo-app
$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
(.venv) $ python -m pip install flask flask-sqlalchemy
(.venv) $ mkdir templates
(.venv) $ mkdir static
(.venv) $ python -c "import flask, flask_sqlalchemy; print('Flask and Flask-SQLAlchemy are installed')"
Flask and Flask-SQLAlchemy are installed
\`\`\`

PowerShell prints a small table when \`mkdir\` makes a folder. That is normal.

The activation line is \`.venv\\Scripts\\Activate.ps1\`. If PowerShell says that running scripts is disabled, lesson 1.5 shows the one-time fix. In the Windows command prompt (cmd), use \`.venv\\Scripts\\activate.bat\` instead.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ mkdir todo-app
$ cd todo-app
$ python3 -m venv .venv
$ source .venv/bin/activate
(.venv) $ python -m pip install flask flask-sqlalchemy
(.venv) $ mkdir templates
(.venv) $ mkdir static
(.venv) $ python -c "import flask, flask_sqlalchemy; print('Flask and Flask-SQLAlchemy are installed')"
Flask and Flask-SQLAlchemy are installed
\`\`\`

Before the box is active, use \`python3\`. After the \`(.venv)\` appears, plain \`python\` is the one inside the box, so the later lines use \`python\`. The word \`source\` makes your current terminal use the box (lesson 1.5).`
        }
      ]
    },
    {
      h: 'Step 1, part 2: a first page with a hard-coded list',
      md: `Open the \`todo-app\` folder in VS Code. Create these four files, with exactly these names and folders. The complete \`app.py\` is in the code block below this text, with a note on every line.

**What is new in this step:** everything, because it is the first step. The page uses a hard-coded list of tasks. Why not the database yet? A page that works is the best starting point. When the list moves into the database in step 2, the template will not have to change.

The tasks are **dictionaries** (lesson 2.7) with the keys \`title\` and \`done\`. In the template, \`{{ task.title }}\` works for a dictionary as well as for an object. Jinja2 first looks for an attribute called \`title\`, and then for a key called \`title\`. That is why this template keeps working in step 2, when the tasks become database objects with columns of the same names.

### The templates

\`base.html\` is the frame that every page uses (template inheritance, lesson 4.4). Pages fill in the \`content\` block.

Save this as \`templates/base.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`index.html\` fills in the frame. The \`{% for %}\` loop makes one \`<li>\` per task. The \`{% else %}\` part of the loop runs when the list is empty. The tag \`<li{% if task.done %} class="done"{% endif %}>\` gives a done task the CSS class \`done\`.

Save this as \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <span class="title">{{ task.title }}</span>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
\`\`\`

### The CSS

Save this as \`static/style.css\`:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}
\`\`\`

\`ul.tasks\` removes the bullets, and \`li.done .title\` crosses out and greys the text of a done task. (\`.title\` is the class of the \`<span>\` in \`index.html\`.) The page needs no more than this for now.

### Run it

Make sure \`(.venv)\` is at the start of your prompt and that you are inside the \`todo-app\` folder. Then start the app:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
\`\`\`

- **\`flask\`** is the command that comes with Flask.
- **\`--app app\`** says where your app is: in the file \`app.py\`. (The first \`app\` is the flag. The second \`app\` is the name of the file, without \`.py\`.)
- **\`run\`** starts the development server.
- **\`--debug\`** switches on debug mode. The server restarts by itself when you save a file, and an error shows a detailed error page (lesson 4.2). Use it on your own computer only.

Open \`http://127.0.0.1:5000\` in your browser. Stop the server with **Ctrl+C**.

### Check that it works

1. You see the heading **My tasks** and three tasks: "Buy milk", "Read lesson 6.1" (greyed and crossed out), and "Call grandma".
2. Change \`"Buy milk"\` in \`app.py\` to something else, and save. Reload the page. With \`--debug\`, the server restarted by itself, and the new text is there.
3. In the terminal, you see a log line for each page load, such as \`"GET / HTTP/1.1" 200 -\`.

:::note Port 5000 is taken?
If the server says the address is already in use, another program uses port 5000. Start the app with \`flask --app app run --debug --port 5001\` and open \`http://127.0.0.1:5001\` instead. **\`--port\`** chooses the number. On Windows there may be no message at all: if you see an old app instead of this one, an old copy is still running in another terminal window. Stop it with **Ctrl+C**.
:::`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    tasks = [
        {"title": "Buy milk", "done": False},
        {"title": "Read lesson 6.1", "done": True},
        {"title": "Call grandma", "done": False},
    ]
    return render_template("index.html", tasks=tasks)


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <span class="title">{{ task.title }}</span>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}
`
        },
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['My tasks', 'Buy milk', 'Read lesson 6.1', 'class="done"', 'Call grandma'] }
          }
        ],
        notes: {
          1: [
            'Imports the two Flask tools this step needs.',
            '`Flask` creates the app. `render_template` fills in an HTML file from the `templates` folder (lesson 4.4).'
          ],
          3: ['Creates the app.', 'Everything else attaches to it. `__name__` tells Flask where this file is, so it can find `templates` and `static`.'],
          6: ['Registers the home page.', 'A GET request to `/` runs the function below it (lesson 4.2).'],
          7: ['The view function of the home page.', 'Its name, `index`, is the endpoint name that `url_for("index")` uses.'],
          8: [
            'Starts a list of tasks that is typed right into the code.',
            'This is temporary. In step 2 the list comes from the database. For now we only want a page that works.'
          ],
          9: [
            'One task: a dictionary with a title and a done flag.',
            'The keys `title` and `done` are the names we want as database columns later, so the template will not have to change.'
          ],
          10: ['A task that is already done.', 'It lets you see how a done task looks.'],
          11: ['A third task.', 'Three is enough to see that the loop in the template works for any number of tasks.'],
          13: ['Fills in `templates/index.html` and gives it the list under the name `tasks`.', 'The template loops over `tasks`.'],
          16: ['Runs the next line only when you start the file with `python app.py`.', 'The usual guard (lesson 4.2). The `flask` command skips it.'],
          17: ['Starts the development server with debug mode on.', 'For your own computer only. The practice area skips this line.']
        }
      }
    },
    {
      h: 'Step 2: the Task model and a list from the database',
      md: `**What is new in this step:** the list now comes from a **database**. Only \`app.py\` changes. The templates and the CSS stay exactly as they were in step 1. That is the reward for naming the dictionary keys \`title\` and \`done\` like the columns: \`{{ task.title }}\` works for a database object in the same way.

These are the new pieces. Every one is from lesson 5.4:

1. **The setup.** \`from flask_sqlalchemy import SQLAlchemy\`, the setting \`SQLALCHEMY_DATABASE_URI\`, and \`db = SQLAlchemy(app)\`. The setting has to be there **before** \`SQLAlchemy(app)\` runs.
2. **The model.** The class \`Task\` describes the table \`task\`. Each \`db.Column\` is a column, as in the data model table in the plan. \`nullable=False\` means "required". \`default=False\` means a new task starts as not done.
3. **\`db.create_all()\`** inside \`with app.app_context():\` builds the table if it is missing. It never changes a table that exists.
4. **Sample rows.** When the table is empty, the app adds three tasks. This is called [[seed data|seed data]]: starting rows so that you have something to look at. The check \`.first() is None\` makes sure it happens once, not on every start. In step 3 you can add real tasks, and the seed code will go away.
5. **The read.** \`db.select(Task).order_by(Task.id)\` asks for all tasks, oldest first. \`db.session.execute(query).scalars().all()\` runs it and gives a list of \`Task\` objects.

### Where is the database?

The address \`sqlite:///todo.db\` is a relative path. Flask-SQLAlchemy puts the file in a folder called \`instance\`, next to \`app.py\`, and creates the folder for you (the [[instance folder|instance folder]] from lesson 5.4). Your project now looks like this:

\`\`\`text
todo-app/
├── .venv/
├── app.py
├── instance/
│   └── todo.db       <- new: your tasks live here
├── templates/
│   ├── base.html
│   └── index.html
└── static/
    └── style.css
\`\`\`

The complete \`app.py\` for step 2 is the code block below. \`base.html\`, \`index.html\`, and \`style.css\` are the files from step 1.

### Check that it works

1. Save \`app.py\`. The server restarts by itself (debug mode). A new folder \`instance\` with a file \`todo.db\` appears in \`todo-app\`.
2. Reload the page. You see the same three tasks as in step 1, but now they come from the database.
3. Reload again. There are still three tasks, not six. The seed code ran only once, because the table was no longer empty.
4. Stop the server (**Ctrl+C**) and start it again. The three tasks are still there. They are saved in \`instance/todo.db\`.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()
    if db.session.execute(db.select(Task)).first() is None:
        db.session.add_all([
            Task(title="Buy milk"),
            Task(title="Read lesson 6.1", done=True),
            Task(title="Call grandma"),
        ])
        db.session.commit()


@app.route("/")
def index():
    query = db.select(Task).order_by(Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks)


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
  </nav>

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <span class="title">{{ task.title }}</span>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}
`
        },
        requests: [
          {
            method: 'GET',
            path: '/',
            expect: { status: 200, contains: ['My tasks', 'Buy milk', 'Read lesson 6.1', 'class="done"', 'Call grandma'] }
          }
        ],
        notes: {
          2: ['Imports the `SQLAlchemy` class.', 'We turn it into the `db` object in a moment.'],
          5: [
            'Points the database at the file `todo.db`.',
            'A relative path goes to the `instance` folder. The setting must exist before `SQLAlchemy(app)` runs.'
          ],
          7: ['Creates the `db` object and connects it to the app.', 'Models, queries, and the session all hang off it.'],
          10: ['Declares the model `Task`, for the table `task`.', 'One `Task` object is one row. This is the data model from the plan.'],
          11: ['The primary key.', 'The database numbers the tasks 1, 2, 3. The number goes into web addresses later.'],
          12: ['The title: text of up to 100 characters, required.', '`nullable=False` means the database refuses a task without a title.'],
          13: ['Done or not: `True` or `False`.', '`default=False` means a new task starts as not done.'],
          16: ['Opens an application context for start-up code.', 'Code outside a request needs one to use the database (lesson 5.4).'],
          17: ['Creates the table `task` if it is missing.', 'It runs on every start and never touches a table that exists.'],
          18: ['Asks for the first task. `None` means the table is empty.', 'The sample tasks are added only once, not on every start.'],
          19: ['Puts several new objects into the session at once.', 'Nothing is saved until the commit below.'],
          20: ['A task with only a title.', '`done` gets its default, `False`.'],
          21: ['A task that starts as done.', 'You can set any column when you make the object.'],
          22: ['A third open task.', 'Three rows are enough to see a list.'],
          23: ['Closes the list and the call.', 'Still nothing is saved.'],
          24: ['Saves the three tasks.', 'Without the commit, they are thrown away.'],
          29: ['Builds the question: all tasks, lowest id first.', 'That is the order in which they were added.'],
          30: [
            'Runs the question and collects the `Task` objects in a list.',
            'This list replaces the hard-coded one from step 1. The template does not notice the difference.'
          ]
        }
      }
    },
    {
      h: 'Step 3: adding tasks (form, check, flash, redirect)',
      md: `**What is new in this step:** the visitor can **add** a task. This is the **C** of CRUD, and it follows the six-step recipe from lesson 5.5: find, check, change, commit, flash, redirect. (There is nothing to find when you create a row, so it is five steps here.)

### What changed in \`app.py\`

- **More imports.** \`os\` reads an environment variable. \`flash\` stores a message. \`redirect\` and \`url_for\` send the visitor to another page. \`request\` gives access to the form data.
- **The secret key.** \`app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")\`. A flash message travels in the visitor's session, and the session is signed with this key (lesson 4.7). If the environment variable \`SECRET_KEY\` is set, the app uses it. If not, it uses the placeholder. The placeholder is fine on your own computer while you learn. A real site needs its own long, random secret, kept out of your code. Lessons [7.4](#/lesson/m7-4) and [7.5](#/lesson/m7-5) come back to this.
- **The sample tasks are gone.** Now you can add real tasks, so the seeding code from step 2 is removed. The three sample tasks stay in your database file. You can delete them yourself in step 4.
- **\`check_task(title)\`.** One function that returns a list of problems. It lives on its own because step 5 needs the same rules for editing.
- **The route \`/add\`** accepts GET and POST. A GET shows the empty form. A POST checks the input. With problems, it shows the form again (status 200) with the messages and what the visitor typed. Without problems, it adds the task, commits, flashes "Task added.", and redirects to the list (post/redirect/get, lesson 4.7).

The variables \`heading\`, \`action\`, \`button\`, \`title\`, and \`errors\` are what the form shows. Step 5 reuses the same template for editing, which is why they are passed in instead of written into the HTML.

### The templates

\`base.html\` has two changes: a link to the add page, and a loop that shows the flash messages once.

Save this as \`templates/base.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`form.html\` is new. It is the form for adding a task. It will also be the form for editing one.

Save this as \`templates/form.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
\`\`\`

\`index.html\` does not change in this step. It still shows "No tasks yet." when the list is empty.

### The CSS

The CSS grows. It now also styles labels, text boxes, buttons, flash messages, and the red error box.

Save this as \`static/style.css\`:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

The complete \`app.py\` for step 3 is the code block below.

### Check that it works

1. Click **Add a task**. You see the form.
2. Press **Add task** with the box empty. The form comes back with a red box saying "Please enter a task." Nothing was saved.
3. Type \`Water the plants\` and press **Add task**. You land on the list, with a green message "Task added." and the new task at the bottom.
4. Press **F5** (reload). The green message is gone, and the task is **not** added a second time. That is the redirect at work.
5. In the terminal, look at the log. The empty form shows \`"POST /add HTTP/1.1" 200\`. The good one shows \`"POST /add HTTP/1.1" 302\`, and the very next line is the \`GET /\` after the redirect.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def check_task(title):
    errors = []
    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Task).order_by(Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks)


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        errors = check_task(title)

        if not errors:
            db.session.add(Task(title=title))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, errors=errors)


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <span class="title">{{ task.title }}</span>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
          'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: ['My tasks', 'No tasks yet.'] } },
          { method: 'GET', path: '/add', expect: { status: 200, contains: ['New task', 'method="post"', 'Add task'] } },
          { method: 'POST', path: '/add', data: { title: '' }, expect: { status: 200, contains: ['Please enter a task.', 'role="alert"'] } },
          {
            method: 'POST',
            path: '/add',
            data: { title: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
            expect: { status: 200, contains: ['A task can have at most 100 characters.'] }
          },
          { method: 'POST', path: '/add', data: { title: 'Water the plants' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Task added.', 'class="flash success"', 'Water the plants'] } }
        ],
        notes: {
          1: ['Imports Python\'s `os` module.', 'Needed for `os.environ`, the environment variables (lesson 4.7).'],
          3: [
            'Imports the Flask tools this step uses.',
            '`flash` stores a message, `redirect` and `url_for` send the visitor to another page, and `request` gives the form data. A missing name gives a `NameError`.'
          ],
          7: [
            'Sets the secret key from the environment, with a placeholder.',
            'Flash messages travel in the session, which is signed with this key (lesson 4.7). The placeholder is for learning only.'
          ],
          23: ['A helper that checks a title and returns a list of problems.', 'The rules live in one place, so step 5 can reuse them for editing.'],
          24: ['Starts an empty list of problems.', 'An empty list at the end means "all good".'],
          25: ['The title is required.', 'An empty string counts as false.'],
          26: ['Adds a friendly message.', 'It says what to do.'],
          27: ['Otherwise, the title must not be too long.', '`elif` runs only when the title is present.'],
          28: ['Adds the message for that rule.', 'It matches the `String(100)` column. SQLite would not stop a longer title, so the app has to.'],
          29: ['Gives the list back.', 'The caller tests `if not errors`.'],
          39: ['Registers `/add` for GET and POST.', 'GET shows the empty form. POST receives it. This is the **C** of CRUD.'],
          40: ['The view function.', 'Its name is the endpoint for `url_for("add_task")`.'],
          41: ['The form starts with an empty title.', 'These variables are what the form shows.'],
          42: ['An empty list of errors.', 'A first visit (GET) has none to show.'],
          44: ['Runs the block only for a POST.', 'A GET skips straight to showing the empty form.'],
          45: [
            'Reads the title, with `""` as the default, and removes extra spaces.',
            'The key matches `name="title"` in `form.html`. `.get()` avoids a `400` when the field is missing (lesson 4.6).'
          ],
          46: ['Runs the checks and keeps the list of problems.', 'Step 5 uses the same helper.'],
          48: ['If there are no problems...', 'An empty list is false, so `not errors` means "all good".'],
          49: ['Makes a `Task` object and puts it in the session.', 'Still nothing in the database.'],
          50: ['Commits: the `INSERT` runs and the task gets its `id`.', 'Without this line, the task is thrown away at the end of the request.'],
          51: ['Stores a one-time message.', 'The next page shows it once. The second word is the category, which the CSS uses for colours.'],
          52: [
            'Redirects to the list.',
            'The browser makes a GET, so a refresh cannot add the task twice. Write `return`, or the redirect is thrown away.'
          ],
          54: ['Shows the form (a GET, or a POST with problems).', 'Status 200. With problems, nothing was saved and the typed text comes back.'],
          55: ['The button text, the typed text, and the problems.', 'Step 5 gives different values to the same `form.html`.']
        }
      }
    },
    {
      h: 'Step 4: mark done and undo, and delete',
      md: `**What is new in this step:** the visitor can **mark a task done** (and undo that) and **delete** a task. Both change data, so both are **POST only**, and both end with a redirect (lesson 5.5).

### What changed in \`app.py\`

- **\`toggle_task\`.** To [[toggle|toggle]] means to flip a switch between two states. \`task.done = not task.done\` turns \`False\` into \`True\` and \`True\` into \`False\`. One route does both "mark done" and "undo", so you need only one button. The route finds the task with \`db.get_or_404\`, changes it, commits, and redirects. There is no flash message here: a message after every tick would be noise, because the crossed-out text already shows what happened.
- **\`delete_task\`.** The same shape as in lesson 5.5: find the task, save its title for the message, \`db.session.delete(task)\`, commit, flash, redirect.
- **A new sort order.** \`order_by(Task.done, Task.id)\` sorts by \`done\` first. \`False\` is stored as \`0\` and \`True\` as \`1\`, so open tasks come first and done tasks sink to the bottom. Within each group, the oldest task comes first.

:::why Why is toggling a form and not a link?
A link makes a **GET**, and GET is a safe method (lesson 5.5): browsers, search engines, and link-preview tools load GET addresses without anyone pressing anything. If ticking a task were a link, a robot could tick every task. So each button lives in its own tiny \`<form method="post">\`.
:::

### The templates

\`index.html\` now has two forms in every row: a "Done" or "Undo" button, and a "Delete" button. The text on the first button changes with \`{% if task.done %}Undo{% else %}Done{% endif %}\`.

Save this as \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
\`\`\`

\`base.html\` and \`form.html\` are the files from step 3.

### The CSS

The new parts are the flex layout of each row (\`display: flex\`, so the buttons and the title sit in one line, lesson 3.3), the small buttons, and the red \`danger\` button.

Save this as \`static/style.css\`:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

.title {
  flex: 1;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

form.inline {
  margin: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

The complete \`app.py\` for step 4 is the code block below.

### Check that it works

1. Press **Done** on a task. It moves to the bottom of the list, its text is crossed out, and its button now says **Undo**.
2. Press **Undo**. The task goes back to its place among the open tasks.
3. Press **Delete** on a task. It is gone, and a blue message says \`Deleted "..."\` with the task's title.
4. Type \`/task/1/delete\` into the address bar and press Enter. That is a GET, so Flask answers **405 Method Not Allowed**, and nothing is deleted. (If your task 1 was already deleted, the answer is the same: the address only accepts POST.)
5. In the log, every button press shows a \`POST ... 302\` followed by \`GET / ... 200\`.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def check_task(title):
    errors = []
    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Task).order_by(Task.done, Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks)


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        errors = check_task(title)

        if not errors:
            db.session.add(Task(title=title))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, errors=errors)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    db.session.delete(task)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
          'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

.title {
  flex: 1;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

form.inline {
  margin: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
        },
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Buy milk' }, expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/add', data: { title: 'Call grandma' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Buy milk', 'Call grandma', 'Done</button>', 'Delete</button>'] } },
          { method: 'POST', path: '/task/1/toggle', expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Undo</button>', 'class="done"'] } },
          { method: 'POST', path: '/task/2/delete', expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash info"', 'Deleted'] } },
          { method: 'POST', path: '/task/2/delete', expect: { status: 404 } },
          { method: 'GET', path: '/task/1/toggle', expect: { status: 405 } },
          { method: 'POST', path: '/task/99/toggle', expect: { status: 404 } }
        ],
        notes: {
          34: [
            'Builds the question with two sort keys: `done` first, then `id`.',
            '`False` is stored as 0 and `True` as 1, so open tasks come first and done tasks sink to the bottom.'
          ],
          58: [
            'Registers the toggle route for POST only.',
            'A GET to this address gets `405 Method Not Allowed`. `<int:task_id>` is the number from the address.'
          ],
          59: ['The view function.', 'The parameter name matches the `<int:task_id>` in the route.'],
          60: ['Finds the task, or answers a 404.', 'The first line of every route that has an id (lesson 5.5).'],
          61: ['Flips the switch: `True` becomes `False` and `False` becomes `True`.', 'One route does both "mark done" and "undo".'],
          62: ['Commits the change.', 'A loaded object needs no `add`: the session sees that it changed.'],
          63: ['Redirects to the list.', 'No flash message here: the crossed-out text already shows what happened.'],
          66: ['Registers the delete route for POST only.', 'This is the **D** of CRUD. Deleting is never a link.'],
          67: ['The view function.', 'Same parameter name again.'],
          68: ['Finds the task, or answers a 404.', 'A second press of the same button lands here and gets a clean 404.'],
          69: ['Saves the title in a variable.', 'The message below uses it. Read first, then delete.'],
          70: ['Marks the task for removal.', 'The row stays until the commit.'],
          71: ['Commits: the `DELETE` runs.', 'Without it, the task stays.'],
          72: ['Stores a one-time message that names the deleted task.', 'An f-string with single quotes outside lets the text contain double quotes.'],
          73: ['Redirects to the list.', 'The task\'s own row is gone, so the list is the right place to go.']
        }
      }
    },
    {
      h: 'Step 5: edit a task',
      md: `**What is new in this step:** the visitor can **edit** a task. This is the **U** of CRUD. Almost everything is something you have already built.

### What changed

- **\`form.html\` does not change at all.** The edit page uses the same form as the add page. The route passes a different \`heading\`, \`action\`, and \`button\`, and the form shows whatever is in \`title\`. That was the plan in step 3.
- **The edit route** has the same two jobs as \`/add\`. It starts with \`task = db.get_or_404(Task, task_id)\`, and sets \`title = task.title\`, so the form opens **filled in** with the saved text. On a POST, \`title\` is replaced by what the visitor typed. If the check finds problems, the form shows that text again, so no typing is lost.
- **On success** the route sets \`task.title = title\`, commits, flashes "Task updated.", and redirects. There is no \`db.session.add(task)\`: the session already knows an object it loaded. It sees the change and sends one \`UPDATE\` at the commit (lesson 5.5).
- **\`index.html\`** gets one new line: an **Edit** link. It is a link (a GET) because it only shows a form, and showing a form changes nothing.

### The template that changed

Save this as \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
\`\`\`

\`base.html\`, \`form.html\`, and \`style.css\` are the files from step 4.

The complete \`app.py\` for step 5 is the code block below.

### Check that it works

1. Click **Edit** next to a task. The form opens with the task's text already in the box.
2. Delete all the text and press **Save changes**. The edit page comes back with "Please enter a task." The task in the list is unchanged.
3. Change the text and press **Save changes**. You land on the list, with a green "Task updated." and the new text.
4. Type \`/task/99/edit\` in the address bar. You get a plain **404 Not Found** page. It is Flask's default page. Step 6 replaces it with a page that matches your app.`,
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def check_task(title):
    errors = []
    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")
    return errors


@app.route("/")
def index():
    query = db.select(Task).order_by(Task.done, Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks)


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        errors = check_task(title)

        if not errors:
            db.session.add(Task(title=title))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, errors=errors)


@app.route("/task/<int:task_id>/edit", methods=["GET", "POST"])
def edit_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        errors = check_task(title)

        if not errors:
            task.title = title
            db.session.commit()
            flash("Task updated.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="Edit task", action=url_for("edit_task", task_id=task.id),
                           button="Save changes", title=title, errors=errors)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    db.session.delete(task)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
          'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
          'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
          'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #222;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ddd;
}

.title {
  flex: 1;
}

li.done .title {
  color: #777;
  text-decoration: line-through;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

form.inline {
  margin: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
        },
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Water the plants' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Water the plants', '>Edit</a>'] } },
          { method: 'GET', path: '/task/1/edit', expect: { status: 200, contains: ['Edit task', 'value="Water the plants"', 'Save changes'] } },
          { method: 'POST', path: '/task/1/edit', data: { title: '' }, expect: { status: 200, contains: ['Please enter a task.'] } },
          { method: 'POST', path: '/task/1/edit', data: { title: 'Water the plants daily' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['Task updated.', 'Water the plants daily'] } },
          { method: 'GET', path: '/task/99/edit', expect: { status: 404 } }
        ],
        notes: {
          58: ['Registers the edit route for GET and POST.', 'This is the **U** of CRUD. It has the same two jobs as `/add`.'],
          59: ['The view function.', 'The parameter matches the `<int:task_id>` in the route.'],
          60: ['Finds the task, or answers a 404.', 'Without this line, a missing task would crash the route.'],
          61: ['The form starts with the **saved** title.', 'That is what makes the form open filled in.'],
          62: ['An empty list of errors.', 'There is nothing wrong on a first visit.'],
          64: ['Runs the block only for a POST.', 'A GET shows the filled-in form.'],
          65: ['Replaces the title with what the visitor typed.', 'If the check fails, the form shows this text again, so no changes are lost.'],
          66: ['Checks the new title with the same helper.', 'One set of rules for adding and editing.'],
          68: ['If there are no problems...', 'Only now do we change the object.'],
          69: ['Sets the new title on the task.', 'The session notices that the object changed. No `db.session.add()` is needed.'],
          70: ['Commits: one `UPDATE` runs.', 'Without it, the old title stays in the database.'],
          71: ['Stores a one-time message.', 'Different words, same pattern.'],
          72: ['Redirects to the list.', 'Post/redirect/get again.'],
          74: [
            'Shows the form with a different heading and `action`.',
            'A GET lands here with the saved text. A POST with problems lands here with what the visitor typed.'
          ],
          75: ['The button text and the values.', 'The same `form.html` as the add page, with no change.']
        }
      }
    },
    {
      h: 'Step 6: the finished app (filters, count, due date, nicer CSS, 404 page)',
      md: `**What is new in this step:** the finished app. It adds filters, a count of what is left, an optional due date, nicer CSS, and a 404 page of its own. The complete \`app.py\` is the **main code block** directly below this section, with a note on every line.

:::warn On your own computer: delete the old database file first
Step 6 adds a **column** (\`due\`) to the \`Task\` model. \`db.create_all()\` only creates tables that are **missing**. It never changes a table that exists (lesson 5.4). If you built steps 2 to 5 on your computer, your file \`instance/todo.db\` has a \`task\` table **without** \`due\`, and the new app fails with \`no such column: task.due\`. The mistakes section shows that exact error.

The fix, for this learning project: stop the server (**Ctrl+C**), delete the file \`instance/todo.db\`, and start the server again. A fresh file is created with all four columns. You lose the tasks in the old file. That is fine here. A real site with real data uses [[migrations|migration]] to change tables without losing rows.

The practice area below starts with an empty database every time, so you will not see this problem there.
:::

### Part 1: filters

The list page can now show **all** tasks, only the **open** ones, or only the **done** ones. The choice travels in the address, in the [[query string|query string]]: \`/\`, \`/?show=open\`, \`/?show=done\`.

- **Read it:** \`request.args.get("show", "all")\` gives the text after \`show=\`, or \`"all"\` when it is missing ([[request.args|request.args]], lesson 4.6).
- **Never trust it:** anybody can type \`/?show=banana\`. If the value is not one of the three we know, the route falls back to \`"all"\`.
- **Build the query in steps:** start with \`db.select(Task).order_by(...)\`. Then add \`.where(Task.done == False)\` for \`open\` or \`.where(Task.done == True)\` for \`done\`. Each call returns a longer query, which we store back in \`query\` (lesson 5.4). Only then do we run it.
- **Make the links:** in \`index.html\`, \`url_for('index', show='open')\` builds \`/?show=open\`. Any extra value you give to \`url_for\` becomes part of the query string. The link of the current filter gets \`class="current"\` so that CSS can highlight it.

### Part 2: how many are left

The page says "2 tasks left". The count has to include **every** open task, even when you look at the "done" filter. So the route runs a second, separate query for the open tasks and counts the list with \`len()\`. (SQL can count for you with \`COUNT(*)\`, as in lesson 5.2. For a short to-do list, \`len()\` is clear and fast enough.)

In the template, \`{% if left == 1 %}task{% else %}tasks{% endif %}\` writes "1 task left" and "2 tasks left" correctly.

### Part 3: the optional due date

**The column.** \`due = db.Column(db.Date)\` stores a date without a time of day. There is no \`nullable=False\`, so it may be empty (\`NULL\` in the database, \`None\` in Python). SQLite has no real date type. SQLAlchemy stores the date as text such as \`2026-12-31\` and turns it back into a Python \`date\` object when you read it.

**The format.** The text \`2026-12-31\` is an [[ISO date|ISO date]]: year, month, day, with the biggest part first. It is the same everywhere in the world, so computers like it.

**The form.** \`<input type="date" name="due">\` shows a date picker. Whatever the browser shows you, it **sends** the date as an ISO date, such as \`2026-12-31\`. If the visitor leaves the box empty, it sends an **empty text**, \`""\`.

**The conversion.** \`date.fromisoformat(text)\` turns ISO text into a real \`date\` object. Here it is in a Python session:

\`\`\`terminal
>>> from datetime import date
>>> date.fromisoformat("2026-12-31")
datetime.date(2026, 12, 31)
>>> date.fromisoformat("tomorrow")
Traceback (most recent call last):
  ...
ValueError: Invalid isoformat string: 'tomorrow'
\`\`\`

**Bad input.** Text that is not a date raises a \`ValueError\`. So does an empty text, and so does an impossible date such as \`2026-02-30\`. The date picker normally stops bad input, but a hand-made request can send anything (lesson 4.6: never trust what arrives). So \`check_task\` follows this plan:

1. If \`due_text\` is empty, there is nothing to convert. \`due\` stays \`None\`, and the task has no due date.
2. Otherwise, try \`date.fromisoformat(due_text)\` inside \`try\` / \`except ValueError\` (lesson 2.10). If it fails, add a friendly message to \`errors\`. The visitor sees the form again with the box filled in.

\`check_task\` now gives back **two** things, the list of problems and the date, so the routes write \`errors, due = check_task(title, due_text)\`.

**Showing the date again.** The form needs **text** for \`value="..."\`, so the routes keep a separate variable \`due_text\`. When you edit a task, \`due_text\` starts as \`task.due.isoformat()\` (a date turned back into \`2026-12-31\`), or as \`""\` when the task has no date.

**Overdue.** The route passes \`today=date.today()\` to the template. The template compares \`task.due < today\` (dates can be compared with \`<\`) and adds the class \`overdue\` when the task is late and not done.

### Part 4: a 404 page and nicer CSS

\`@app.errorhandler(404)\` is the handler from lesson 4.7. It shows \`error.html\` with the status \`404\`. It also catches the 404 from \`db.get_or_404\`, so a deleted task gives a friendly page, not Flask's plain one.

### The templates

\`base.html\` is the same as in steps 3 to 5. These three files changed or are new.

\`index.html\` has the count, the filter links, the due date, and the overdue class:

Save this as \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<p class="summary">
  {{ left }} {% if left == 1 %}task{% else %}tasks{% endif %} left
</p>

<p class="filters">
  Show:
  <a href="{{ url_for('index', show='all') }}"{% if show == 'all' %} class="current"{% endif %}>All</a>
  <a href="{{ url_for('index', show='open') }}"{% if show == 'open' %} class="current"{% endif %}>Open</a>
  <a href="{{ url_for('index', show='done') }}"{% if show == 'done' %} class="current"{% endif %}>Done</a>
</p>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    {% if task.due %}
    <span class="due{% if task.due < today and not task.done %} overdue{% endif %}">due {{ task.due }}</span>
    {% endif %}
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li class="empty">No tasks to show here.</li>
  {% endfor %}
</ul>
{% endblock %}
\`\`\`

\`form.html\` has a second box, for the due date:

Save this as \`templates/form.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="due">Due date (optional)</label>
  <input type="date" id="due" name="due" value="{{ due_text }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
\`\`\`

\`error.html\` is new. It is the page for a 404:

Save this as \`templates/error.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to my tasks</a></p>
{% endblock %}
\`\`\`

### The CSS

This is the complete final stylesheet. It gives the page a soft background, white cards for the tasks, round filter buttons, and a red date for overdue tasks.

Save this as \`static/style.css\`:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2933;
  background: #f4f7fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  margin-bottom: 0.3rem;
  color: #2a55a8;
}

.summary {
  margin-top: 0;
  color: #52606d;
}

.filters a {
  margin-left: 0.4rem;
  padding: 0.15rem 0.7rem;
  color: #2a55a8;
  text-decoration: none;
  border: 1px solid #b6c6e6;
  border-radius: 1rem;
}

.filters a.current {
  color: white;
  background: #3b6fd4;
  border-color: #3b6fd4;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #dde4f0;
  border-radius: 0.5rem;
}

ul.tasks li.empty {
  color: #52606d;
  background: transparent;
  border-style: dashed;
}

.title {
  flex: 1;
}

li.done .title {
  color: #7b8794;
  text-decoration: line-through;
}

.due {
  font-size: 0.85rem;
  color: #52606d;
}

.due.overdue {
  color: #b3261e;
  font-weight: 700;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"],
input[type="date"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

form.inline {
  margin: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

### Run it on your own computer

Start the app as before, and use it in your browser: open the list, open the add page, press **Add task** with an empty box, add a task with a due date, press **Done**, click the **Open** filter, type \`/task/99/edit\`, and press **Delete**. This is a real log of that kind of session (your times will differ):

\`\`\`terminal
(.venv) $ flask --app app run --debug
127.0.0.1 - - [21/Dec/2026 17:01:24] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:24] "GET /static/style.css HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET /add HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "POST /add HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "POST /add HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "POST /task/1/toggle HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET /?show=open HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET /task/99/edit HTTP/1.1" 404 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "POST /task/1/delete HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 17:01:25] "GET / HTTP/1.1" 200 -
\`\`\`

Read it from the top:

- \`GET /static/style.css ... 200\` is the browser asking for the CSS file, right after the page.
- \`POST /add ... 200\` is the empty form: it came back with an error message and nothing was saved.
- \`POST /add ... 302\` is the good one, and the next line is the \`GET /\` after the redirect.
- \`POST /task/1/toggle ... 302\`, then \`GET /\`: you pressed **Done**.
- \`GET /?show=open ... 200\` is the filter link.
- \`GET /task/99/edit ... 404\` is the address that does not exist. The page is your new 404 page.
- \`POST /task/1/delete ... 302\`, then \`GET /\`: the task is gone.

### Check that it works

1. The list page shows "0 tasks left" and "No tasks to show here." on a fresh database.
2. Add \`Buy milk\` with a due date in the future. The list shows "1 task left" and "due 2026-12-31" (or the date you chose).
3. Add \`Pay rent\` with a due date in the past, such as \`2020-01-01\`. Its date is shown in **red**, because it is late.
4. Press **Done** on \`Pay rent\`. Its date is no longer red, because a done task is not overdue. The page says "1 task left".
5. Click **Open**: only \`Buy milk\` is shown. Click **Done**: only \`Pay rent\`. "1 task left" stays, because it counts all open tasks. Click **All**.
6. Click **Edit** on \`Buy milk\`. The date box shows the saved date. Clear the date and save: the task has no date any more.
7. Type \`/?show=banana\`. You see all tasks, because the unknown value falls back to \`all\`.
8. Type \`/task/99/edit\`. You see your own **Page not found** page.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os
from datetime import date

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    due = db.Column(db.Date)


with app.app_context():
    db.create_all()


def check_task(title, due_text):
    errors = []
    due = None

    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")

    if due_text:
        try:
            due = date.fromisoformat(due_text)
        except ValueError:
            errors.append("The due date must look like 2026-12-31.")

    return errors, due


@app.route("/")
def index():
    show = request.args.get("show", "all")
    if show not in ("all", "open", "done"):
        show = "all"

    query = db.select(Task).order_by(Task.done, Task.id)
    if show == "open":
        query = query.where(Task.done == False)
    elif show == "done":
        query = query.where(Task.done == True)
    tasks = db.session.execute(query).scalars().all()

    open_query = db.select(Task).where(Task.done == False)
    left = len(db.session.execute(open_query).scalars().all())

    return render_template("index.html", tasks=tasks, show=show, left=left, today=date.today())


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    due_text = ""
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        due_text = request.form.get("due", "").strip()
        errors, due = check_task(title, due_text)

        if not errors:
            db.session.add(Task(title=title, due=due))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, due_text=due_text, errors=errors)


@app.route("/task/<int:task_id>/edit", methods=["GET", "POST"])
def edit_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    due_text = ""
    if task.due:
        due_text = task.due.isoformat()
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        due_text = request.form.get("due", "").strip()
        errors, due = check_task(title, due_text)

        if not errors:
            task.title = title
            task.due = due
            db.session.commit()
            flash("Task updated.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="Edit task", action=url_for("edit_task", task_id=task.id),
                           button="Save changes", title=title, due_text=due_text, errors=errors)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    db.session.delete(task)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The task may have been deleted."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}To-do{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<p class="summary">
  {{ left }} {% if left == 1 %}task{% else %}tasks{% endif %} left
</p>

<p class="filters">
  Show:
  <a href="{{ url_for('index', show='all') }}"{% if show == 'all' %} class="current"{% endif %}>All</a>
  <a href="{{ url_for('index', show='open') }}"{% if show == 'open' %} class="current"{% endif %}>Open</a>
  <a href="{{ url_for('index', show='done') }}"{% if show == 'done' %} class="current"{% endif %}>Done</a>
</p>

<ul class="tasks">
  {% for task in tasks %}
  <li{% if task.done %} class="done"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit" class="small">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    <span class="title">{{ task.title }}</span>
    {% if task.due %}
    <span class="due{% if task.due < today and not task.done %} overdue{% endif %}">due {{ task.due }}</span>
    {% endif %}
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form class="inline" method="post" action="{{ url_for('delete_task', task_id=task.id) }}">
      <button type="submit" class="small danger">Delete</button>
    </form>
  </li>
  {% else %}
  <li class="empty">No tasks to show here.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
      'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ action }}">
  <label for="title">Task</label>
  <input type="text" id="title" name="title" value="{{ title }}">

  <label for="due">Due date (optional)</label>
  <input type="date" id="due" name="due" value="{{ due_text }}">

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`,
      'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to my tasks</a></p>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2933;
  background: #f4f7fc;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  margin-right: 1rem;
  color: #2a55a8;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  margin-bottom: 0.3rem;
  color: #2a55a8;
}

.summary {
  margin-top: 0;
  color: #52606d;
}

.filters a {
  margin-left: 0.4rem;
  padding: 0.15rem 0.7rem;
  color: #2a55a8;
  text-decoration: none;
  border: 1px solid #b6c6e6;
  border-radius: 1rem;
}

.filters a.current {
  color: white;
  background: #3b6fd4;
  border-color: #3b6fd4;
}

ul.tasks {
  list-style: none;
  padding: 0;
}

ul.tasks li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #dde4f0;
  border-radius: 0.5rem;
}

ul.tasks li.empty {
  color: #52606d;
  background: transparent;
  border-style: dashed;
}

.title {
  flex: 1;
}

li.done .title {
  color: #7b8794;
  text-decoration: line-through;
}

.due {
  font-size: 0.85rem;
  color: #52606d;
}

.due.overdue {
  color: #b3261e;
  font-weight: 700;
}

label {
  display: block;
  margin-top: 1rem;
  font-weight: 600;
}

input[type="text"],
input[type="date"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

form.inline {
  margin: 0;
}

button.small {
  margin-top: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['My tasks', '0 tasks left', 'No tasks to show here.'] } },
      { method: 'GET', path: '/add', expect: { status: 200, contains: ['New task', 'type="date"', 'Due date (optional)'] } },
      { method: 'POST', path: '/add', data: { title: '', due: '' }, expect: { status: 200, contains: ['Please enter a task.'] } },
      { method: 'POST', path: '/add', data: { title: 'Buy milk', due: '2999-12-31' }, expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Task added.', '1 task left', 'due 2999-12-31', 'class="due"'] } },
      { method: 'POST', path: '/add', data: { title: 'Pay rent', due: '2020-01-01' }, expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['2 tasks left', 'class="due overdue"', 'due 2020-01-01'] } },
      {
        method: 'POST',
        path: '/add',
        data: { title: 'Bad date', due: 'tomorrow' },
        expect: { status: 200, contains: ['The due date must look like 2026-12-31.', 'value="tomorrow"'] }
      },
      { method: 'POST', path: '/task/2/toggle', expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['1 task left', 'Undo</button>'] } },
      { method: 'GET', path: '/?show=open', expect: { status: 200, contains: ['/?show=open" class="current"', 'Buy milk'] } },
      { method: 'GET', path: '/?show=done', expect: { status: 200, contains: ['/?show=done" class="current"', 'Pay rent'] } },
      { method: 'GET', path: '/?show=banana', expect: { status: 200, contains: ['/?show=all" class="current"'] } },
      { method: 'GET', path: '/task/1/edit', expect: { status: 200, contains: ['Edit task', 'value="Buy milk"', 'value="2999-12-31"'] } },
      { method: 'POST', path: '/task/1/edit', data: { title: '', due: '2999-12-31' }, expect: { status: 200, contains: ['Please enter a task.'] } },
      { method: 'POST', path: '/task/1/edit', data: { title: 'Buy oat milk', due: '' }, expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Task updated.', 'Buy oat milk'] } },
      { method: 'POST', path: '/task/2/delete', expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash info"', 'Deleted'] } },
      { method: 'POST', path: '/task/2/delete', expect: { status: 404 } },
      { method: 'GET', path: '/task/2/delete', expect: { status: 405 } },
      { method: 'GET', path: '/task/99/edit', expect: { status: 404, contains: ['Page not found', 'Back to my tasks'] } }
    ],
    notes: {
      1: ['Imports Python\'s `os` module.', 'Needed for `os.environ`, the environment variables (lesson 4.7).'],
      2: [
        'Imports the `date` class from Python\'s `datetime` module.',
        'It turns text into dates (`date.fromisoformat`) and gives today\'s date (`date.today()`).'
      ],
      4: ['Imports the Flask tools this app uses.', 'One import line, one place to look when you see a `NameError`.'],
      5: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object.'],
      7: ['Creates the app.', 'Everything else attaches to it.'],
      8: [
        'Sets the secret key from the environment, with a placeholder.',
        'Flash messages need it. The placeholder is for learning only: a real site needs its own secret (lessons 7.4 and 7.5).'
      ],
      9: ['Points the database at `todo.db` in the instance folder.', 'The setting has to exist before `SQLAlchemy(app)`.'],
      11: ['Creates the `db` object.', 'Models, queries, and the session hang off it.'],
      14: ['The model `Task`, for the table `task`.', 'One object of this class is one row.'],
      15: ['The primary key.', 'It goes into the edit, toggle, and delete addresses.'],
      16: ['The title: up to 100 characters, required.', 'The route checks first. `nullable=False` is the last line of defense.'],
      17: ['Done or not, starting as not done.', 'The list sorts and filters by it.'],
      18: [
        '**New:** an optional due date.',
        '`db.Date` is a date without a time. There is no `nullable=False`, so it may be empty (`NULL`, or `None` in Python).'
      ],
      21: ['Opens an application context for start-up code.', 'Code outside a request needs one to use the database.'],
      22: [
        'Creates the table `task` if it is missing.',
        'It never changes a table that exists, so an old `todo.db` without `due` must be deleted (see the warning above).'
      ],
      25: [
        '**Changed:** the checking helper now also takes the due date text.',
        'It returns two things: the problems and the date. A function can return several values separated by commas.'
      ],
      26: ['Starts an empty list of problems.', 'An empty list at the end means "all good".'],
      27: ['Starts with no date.', 'This is what gets saved when the box was left empty.'],
      29: ['The title is required.', 'An empty string counts as false.'],
      30: ['Adds a friendly message.', 'It says what to do.'],
      31: ['Otherwise, the title must not be too long.', 'It matches the `String(100)` column.'],
      32: ['Adds the message for that rule.', 'The visitor sees every problem at once.'],
      34: [
        'Only when the due date box was not empty...',
        'An empty text is false, so an empty box skips the conversion. An empty text would crash `fromisoformat`.'
      ],
      35: ['...try to turn the text into a date.', 'A hand-made request can send any text, even if the date picker would not allow it.'],
      36: ['Converts text such as `2026-12-31` into a `date` object.', 'This is the line that can fail.'],
      37: [
        'If the text is not a real date, Python raises a `ValueError`.',
        'We catch it, so the visitor gets a message instead of a `500` page (lesson 2.10).'
      ],
      38: ['Adds a message that shows the right format.', 'The form will show it in the red box.'],
      40: ['Gives back the list of problems and the date.', 'The caller unpacks them: `errors, due = ...`.'],
      43: ['Registers the list page, GET only.', 'This is the **R** of CRUD.'],
      44: ['The view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
      45: ['**New:** reads `show` from the address (`/?show=open`).', '`.get` with a default gives `"all"` when the part is missing.'],
      46: ['Checks that the value is one we know.', 'Anybody can type `/?show=banana`. Never trust what arrives.'],
      47: ['Falls back to showing everything.', 'A friendly answer is better than an error page.'],
      49: ['Builds the question: all tasks, open ones first, oldest first.', 'This is the base question. The next lines may make it longer.'],
      50: ['For the open filter...', 'This is `/?show=open`.'],
      51: [
        '...keeps only tasks that are not done.',
        '`.where()` returns a longer question, which we store back. `Task.done == False` builds SQL (lesson 5.4).'
      ],
      52: ['For the done filter...', 'This is `/?show=done`.'],
      53: ['...keeps only done tasks.', 'For `all`, neither branch runs and the question stays as it was.'],
      54: ['Runs the question and collects the `Task` objects in a list.', '`.all()` gives a real list, which `{% if %}` and `{% for %}` can use.'],
      56: ['**New:** a second question: all tasks that are not done.', 'The count must include every open task, whatever filter is on.'],
      57: ['Runs it and counts the list with `len()`.', 'For a short to-do list this is clear and fast enough.'],
      59: [
        'Renders the list page with the tasks, the filter, the count, and today\'s date.',
        'The template uses `show` to mark the current filter, and `today` to find late tasks.'
      ],
      62: ['Registers `/add` for GET and POST.', 'The **C** of CRUD.'],
      63: ['The view function `add_task()`.', 'Its name is the endpoint for `url_for("add_task")`.'],
      64: ['The form starts with an empty title...', 'These variables are what the form shows.'],
      65: ['...and an empty due date, as text.', 'The `value` of a form box is always text.'],
      66: ['An empty list of errors.', 'A first visit has none.'],
      68: ['Runs the block only for a POST.', 'A GET skips to showing the empty form.'],
      69: ['Reads the title and removes extra spaces.', 'The key matches `name="title"`.'],
      70: ['**New:** reads the due date as text.', 'The key matches `name="due"`. An empty box gives `""`.'],
      71: ['Checks both values and unpacks the two results.', '`errors` is a list. `due` is a `date` or `None`.'],
      73: ['If there are no problems...', 'An empty list is false.'],
      74: ['Makes the `Task`, with its due date, and puts it in the session.', '`due=None` is saved as `NULL`.'],
      75: ['Commits: the `INSERT` runs.', 'Without this line, the task is thrown away.'],
      76: ['Stores a one-time success message.', 'The list page shows it once.'],
      77: ['Redirects to the list.', 'Post/redirect/get: a refresh cannot add the task twice.'],
      79: ['Shows the form (a GET, or a POST with problems).', 'Status 200. With problems, the typed text comes back.'],
      80: ['The button text, the typed values, and the problems.', '`due_text` is the text, not the date, so the box shows exactly what was typed.'],
      83: ['Registers the edit route for GET and POST.', 'The **U** of CRUD.'],
      84: ['The view function `edit_task(task_id)`.', 'The parameter matches the `<int:task_id>`.'],
      85: ['Finds the task, or answers a 404.', 'The first line of every route that has an id.'],
      86: ['The form starts with the saved title...', 'That is what fills the form in.'],
      87: ['...and an empty date text...', 'A task may have no due date.'],
      88: ['...unless the task has a due date...', '`None` is false, so tasks without a date skip the next line.'],
      89: ['...then the date is turned back into text such as `2026-12-31`.', 'That is the format a date box needs in its `value`.'],
      90: ['An empty list of errors.', 'None on a first visit.'],
      92: ['Runs the block only for a POST.', 'A GET shows the filled-in form.'],
      93: ['Replaces the title with what was typed.', 'If the check fails, the form shows this text again.'],
      94: ['Replaces the date text with what was sent.', 'An emptied box means "no date".'],
      95: ['Checks the new values.', 'The same helper as the add route.'],
      97: ['If there are no problems...', 'Only now do we change the object.'],
      98: ['Sets the new title.', 'The session notices the change.'],
      99: ['Sets the new date, or `None` to remove it.', 'No `db.session.add()` is needed for a loaded object.'],
      100: ['Commits: one `UPDATE` runs.', 'Without it, nothing changes.'],
      101: ['Stores a success message.', 'Same pattern.'],
      102: ['Redirects to the list.', 'Post/redirect/get.'],
      104: ['Shows the form with the edit heading and `action`.', 'Status 200, with the saved values or the typed ones.'],
      105: ['The button text and the values.', 'The same `form.html` as the add page.'],
      108: ['Registers the toggle route for POST only.', 'A GET to this address gets `405`.'],
      109: ['The view function `toggle_task(task_id)`.', 'The button on the list page sends a POST here.'],
      110: ['Finds the task, or answers a 404.', 'A task deleted in another tab gives a 404 page.'],
      111: ['Flips `done`: `True` becomes `False` and `False` becomes `True`.', 'One route does "mark done" and "undo".'],
      112: ['Commits the change.', 'Without it, the flip is lost.'],
      113: ['Redirects to the list.', 'No flash message: the crossed-out text shows what happened.'],
      116: ['Registers the delete route for POST only.', 'The **D** of CRUD. A GET gets `405`.'],
      117: ['The view function `delete_task(task_id)`.', 'The button on the list page sends a POST here.'],
      118: ['Finds the task, or answers a 404.', 'A second press of the same button ends here with a 404.'],
      119: ['Saves the title in a variable.', 'The message below uses it. Read first, then delete.'],
      120: ['Marks the task for removal.', 'The row stays until the commit.'],
      121: ['Commits: the `DELETE` runs.', 'One row, chosen by its id.'],
      122: ['Stores an **info** message with the title.', 'Single quotes outside, so the text can contain double quotes.'],
      123: ['Redirects to the list.', 'The deleted task is no longer there.'],
      126: ['**New:** registers the 404 handler.', 'It runs for `get_or_404` failures and for addresses that match no route (lesson 4.7).'],
      127: ['Defines the handler. It receives the error object.', 'The argument is required, even though it is not used.'],
      128: ['Stores the message text.', 'It names the most likely reason in this app.'],
      129: ['Renders the error page and returns it with the status `404`.', 'The `, 404` keeps the status honest.'],
      132: ['Runs the next line only for `python app.py`.', 'The usual guard.'],
      133: ['Starts the development server with debug mode on.', 'For your own computer only. The practice area skips this line.']
    }
  },
  walkthrough: `Press **Run app** and use the practice browser. This is the trace of the most important moment: **adding a task**, from the click to the new page. Suppose you type \`Buy flowers\`, pick the date \`2026-12-31\`, and press **Add task**.

1. **Click on "Add a task".** The browser sends \`GET /add\`. Flask matches the address to the route \`/add\` and calls \`add_task()\`. Because it is a GET, the \`if request.method == "POST"\` block is skipped. The function renders \`form.html\` with an empty title and an empty date: you see the empty form.
2. **You press "Add task".** The browser sends \`POST /add\` with the form fields \`title=Buy flowers\` and \`due=2026-12-31\`.
3. **Flask calls \`add_task()\` again.** This time \`request.method\` is \`"POST"\`, so the block runs. It reads \`title\` and \`due_text\` with \`request.form.get(...)\` and removes extra spaces.
4. **\`check_task("Buy flowers", "2026-12-31")\` runs.** The title is not empty and not too long. The date text is not empty, so Python tries \`date.fromisoformat("2026-12-31")\`. It works and gives a \`date\` object. The function returns \`([], date(2026, 12, 31))\`: no problems, and the date.
5. **\`if not errors:\` is true.** A \`Task\` object is made with the title and the date, put in the session with \`db.session.add\`, and saved with \`db.session.commit()\`. SQLite runs an \`INSERT\`, and the task gets its \`id\`.
6. **Flash and redirect.** \`flash("Task added.", "success")\` stores the message in the session. \`redirect(url_for("index"))\` builds a \`302 FOUND\` response with \`Location: /\` and no page.
7. **The browser follows the redirect.** The practice log shows \`POST /add  form: {...}  →  302 FOUND\` and then \`(redirect: the browser now visits /)\`. A real browser does the same on its own. It sends \`GET /\`.
8. **Flask calls \`index()\`.** It reads \`show\` (missing, so \`"all"\`), builds the query, runs it, and runs the second query that counts the open tasks. Then it renders \`index.html\` with the tasks, \`show\`, \`left\`, and today's date.
9. **The page is built.** \`base.html\` shows the flash message once and removes it from the session. \`index.html\` writes "1 task left", the filter links, and one \`<li>\` per task, with "due 2026-12-31". You see the new task on the page.

**If something is wrong:** suppose the due date were \`tomorrow\`. In step 4, \`date.fromisoformat("tomorrow")\` raises a \`ValueError\`. The \`except ValueError\` branch adds "The due date must look like 2026-12-31." to \`errors\`, so step 5 is skipped: nothing is saved. The function reaches the last line, and the form is rendered again with status \`200\`, the red message, and the text you typed.`,
  output: `Practice browser, in order:

/ : "My tasks", "0 tasks left", the filter links All, Open, and Done, and "No tasks to show here."
POST /add with an empty title: the form again, with a red box "Please enter a task."
POST /add with the title "Buy milk" and the date 2026-12-31: the list, with a green note "Task added.", "1 task left", and the line "Buy milk" with "due 2026-12-31"
POST /add with the title "Pay rent" and the date 2020-01-01: the list, with "2 tasks left" and the date of "Pay rent" in red (it is late)
Press Done on "Pay rent": the task moves down, is crossed out, and its date is no longer red. "1 task left"
Click Open: only "Buy milk". Click Done: only "Pay rent". Click All: both
Press Edit on "Buy milk": the form with "Buy milk" and 2026-12-31 filled in
Press Delete on "Pay rent": the list, with a blue note "Deleted "Pay rent"."
/task/99/edit : "Page not found" with a link back to my tasks

Server log (practice area):
GET /  →  200 OK
GET /add  →  200 OK
POST /add  form: {"title":"","due":""}  →  200 OK
POST /add  form: {"title":"Buy milk","due":"2026-12-31"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /add  form: {"title":"Pay rent","due":"2020-01-01"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /task/2/toggle  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /?show=open  →  200 OK
GET /?show=done  →  200 OK
GET /?show=all  →  200 OK
GET /task/1/edit  →  200 OK
POST /task/2/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /task/99/edit  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'Converting an empty due date (ValueError: Invalid isoformat string: \'\')',
      md: 'The due date is **optional**, so a visitor can leave the box empty. The browser then sends an empty text, `""`. `date.fromisoformat("")` cannot make a date out of nothing, so Python raises a `ValueError`. Every task **without** a due date now crashes the route, and the visitor sees a `500` page. The traceback is in the terminal.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from datetime import date

from flask import Flask, request

app = Flask(__name__)


@app.route("/add", methods=["POST"])
def add_task():
    title = request.form.get("title", "").strip()
    due = date.fromisoformat(request.form.get("due", ""))
    return f"Saved {title}, due {due}"`,
        requests: [{ method: 'POST', path: '/add', data: { title: 'Buy milk', due: '' } }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 11, in add_task
    due = date.fromisoformat(request.form.get("due", ""))
ValueError: Invalid isoformat string: ''`,
      fix: 'Convert only when there is some text: `if due_text:`. Put the conversion inside `try` / `except ValueError`, so text that is not a date gets a friendly answer and not a crash. Read the last line of the traceback first: `Invalid isoformat string: \'\'` shows the empty quotes, which tells you the text was empty.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from datetime import date

from flask import Flask, request

app = Flask(__name__)


@app.route("/add", methods=["POST"])
def add_task():
    title = request.form.get("title", "").strip()
    due_text = request.form.get("due", "").strip()
    due = None

    if due_text:
        try:
            due = date.fromisoformat(due_text)
        except ValueError:
            return "The due date must look like 2026-12-31.", 400

    return f"Saved {title}, due {due}"`,
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Buy milk', due: '' }, expect: { status: 200, contains: ['Saved Buy milk, due None'] } },
          { method: 'POST', path: '/add', data: { title: 'Buy milk', due: '2026-12-31' }, expect: { status: 200, contains: ['due 2026-12-31'] } },
          {
            method: 'POST',
            path: '/add',
            data: { title: 'Buy milk', due: 'tomorrow' },
            expect: { status: 400, contains: ['The due date must look like 2026-12-31.'] }
          }
        ]
      }
    },
    {
      title: 'Saving the due date as text (StatementError: SQLite Date type only accepts Python date objects)',
      md: 'The route passes the due date to `Task(...)` as **text** (`"2026-12-31"`). A `db.Date` column wants a real `date` object, not text. The error does not appear when you make the object. It appears at `db.session.commit()`, when SQLAlchemy tries to send the value to SQLite. SQLAlchemy prints two more lines after the error: `[SQL: INSERT INTO task (title, due) VALUES (?, ?)]` and `[parameters: [{\'due\': \'2026-12-31\', \'title\': \'Buy milk\'}]]`. They show the command and the values it tried to save.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///datestr.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    due = db.Column(db.Date)


with app.app_context():
    db.create_all()


@app.route("/add", methods=["POST"])
def add_task():
    title = request.form.get("title", "").strip()
    due_text = request.form.get("due", "").strip()
    db.session.add(Task(title=title, due=due_text))
    db.session.commit()
    return "Saved"`,
        requests: [{ method: 'POST', path: '/add', data: { title: 'Buy milk', due: '2026-12-31' } }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 24, in add_task
    db.session.commit()
  ...
sqlalchemy.exc.StatementError: (builtins.TypeError) SQLite Date type only accepts Python date objects as input.`,
      fix: 'Turn the text into a date **before** you save it: `date.fromisoformat(due_text)`, and use `None` when the box was empty. Remember `from datetime import date` at the top. (The finished app does this inside `check_task`, with the `try` / `except` from the first mistake.)',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from datetime import date

from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///datestr.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    due = db.Column(db.Date)


with app.app_context():
    db.create_all()


@app.route("/add", methods=["POST"])
def add_task():
    title = request.form.get("title", "").strip()
    due_text = request.form.get("due", "").strip()
    due = None
    if due_text:
        due = date.fromisoformat(due_text)
    db.session.add(Task(title=title, due=due))
    db.session.commit()
    return "Saved"`,
        requests: [
          { method: 'POST', path: '/add', data: { title: 'Buy milk', due: '2026-12-31' }, expect: { status: 200, contains: ['Saved'] } },
          { method: 'POST', path: '/add', data: { title: 'Call grandma', due: '' }, expect: { status: 200, contains: ['Saved'] } }
        ]
      }
    },
    {
      title: 'url_for without the task id (BuildError)',
      md: 'The route `toggle_task` needs a `task_id`, because its address is `/task/<int:task_id>/toggle`. In the template, `url_for(\'toggle_task\')` has no id, so Flask cannot build an address. The page that contains this form cannot be shown at all: the **list page** crashes with a `500`, and the message names the missing value in square brackets.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    tasks = [{"id": 1, "title": "Buy milk", "done": False}]
    return render_template("index.html", tasks=tasks)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    return "toggled"`,
        files: {
          'templates/index.html': `<ul>
  {% for task in tasks %}
  <li>
    {{ task.title }}
    <form method="post" action="{{ url_for('toggle_task') }}">
      <button type="submit">Done</button>
    </form>
  </li>
  {% endfor %}
</ul>
`
        },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 9, in index
    return render_template("index.html", tasks=tasks)
  File "templates/index.html", line 5, in top-level template code
    <form method="post" action="{{ url_for('toggle_task') }}">
  ...
werkzeug.routing.exceptions.BuildError: Could not build url for endpoint 'toggle_task'. Did you forget to specify values ['task_id']?`,
      fix: 'Give `url_for` every value the address needs: `url_for(\'toggle_task\', task_id=task.id)`. The error text says exactly which one was missing: `[\'task_id\']`. The traceback also shows the template file and the line with the problem.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    tasks = [{"id": 1, "title": "Buy milk", "done": False}]
    return render_template("index.html", tasks=tasks)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    return "toggled"`,
        files: {
          'templates/index.html': `<ul>
  {% for task in tasks %}
  <li>
    {{ task.title }}
    <form method="post" action="{{ url_for('toggle_task', task_id=task.id) }}">
      <button type="submit">Done</button>
    </form>
  </li>
  {% endfor %}
</ul>
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['Buy milk', 'action="/task/1/toggle"'] } }]
      }
    },
    {
      title: 'Using is instead of == inside where() (no error, an empty list)',
      md: 'In `.where(...)`, you must write `==`. The keyword `is` asks Python "are these the same object?", and the answer for a column and `False` is a plain `False`, which is not a question about the database. SQLAlchemy accepts a plain `False` in `.where()` and turns it into a condition that is never true, so no row matches. So the page shows **no tasks at all**, there is no error message, and the log says `200 OK`. (`==` is special on a column: it builds SQL, as you saw in lesson 5.4.)',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///isfalse.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()
    db.session.add_all([Task(title="Buy milk"), Task(title="Call grandma"), Task(title="Read", done=True)])
    db.session.commit()


@app.route("/")
def index():
    query = db.select(Task).where(Task.done is False)
    tasks = db.session.execute(query).scalars().all()
    return render_template_string("{{ tasks|length }} open: {% for t in tasks %}{{ t.title }}; {% endfor %}", tasks=tasks)`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['0 open'] } }]
      },
      error: '(no error: the page says "0 open:" and shows no tasks, although two tasks are not done, and the log says  GET /  →  200 OK)',
      fix: 'Write `Task.done == False`. When a list is empty and you are sure there are rows, look at your `where`: a filter that is always false gives an empty list without a single error. Printing `query` shows the SQL it will send (here it ends with `WHERE false`), which helps you compare it with what you meant. With `==` it ends with `WHERE task.done = false`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///isfalse.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()
    db.session.add_all([Task(title="Buy milk"), Task(title="Call grandma"), Task(title="Read", done=True)])
    db.session.commit()


@app.route("/")
def index():
    query = db.select(Task).where(Task.done == False)
    tasks = db.session.execute(query).scalars().all()
    return render_template_string("{{ tasks|length }} open: {% for t in tasks %}{{ t.title }}; {% endfor %}", tasks=tasks)`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['2 open: Buy milk; Call grandma;'] } }]
      }
    },
    {
      title: 'A new column in an old table (OperationalError: no such column: task.due)',
      md: 'This is the mistake you can meet **between steps 5 and 6** on your own computer. The table `task` was made yesterday with three columns. Today the model has a fourth column, `due`. `db.create_all()` sees that the table exists and leaves it alone (lesson 5.4), so the database still has the old columns. The first query that asks for `due` fails. SQLAlchemy prints the SQL it tried after the error. It starts with `[SQL: SELECT task.id, task.title, task.done, task.due` and continues with `FROM task]`, so you can see that `due` is among the columns it asked for. (This example makes the old table by hand, so you can see the error in the practice area, which starts empty every time.)',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///oldtable.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    due = db.Column(db.Date)


with app.app_context():
    # Pretend that yesterday's version of the app already made the table, without the "due" column.
    db.session.execute(db.text(
        "CREATE TABLE task (id INTEGER PRIMARY KEY, title VARCHAR(100) NOT NULL, done BOOLEAN NOT NULL)"))
    db.session.commit()
    db.create_all()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return render_template_string("{{ tasks|length }} tasks", tasks=tasks)`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 26, in index
    tasks = db.session.execute(db.select(Task)).scalars().all()
  ...
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such column: task.due`,
      fix: 'Stop the app, delete the file `instance/todo.db`, and start the app again. `create_all()` then builds the table with all four columns. **You lose the tasks in that file.** That is fine while you learn. A real site with real data changes its tables with a migration (lesson 5.4), because deleting the file would delete the customers\' tasks too. The fixed code below shows the situation after the old file is gone: no table yet, so `create_all()` builds the whole one.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template_string
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///oldtable.db"
db = SQLAlchemy(app)


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    due = db.Column(db.Date)


with app.app_context():
    db.create_all()


@app.route("/")
def index():
    tasks = db.session.execute(db.select(Task)).scalars().all()
    return render_template_string("{{ tasks|length }} tasks", tasks=tasks)`,
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['0 tasks'] } }]
      }
    },
    {
      title: 'Calling a method on a missing due date (UndefinedError: \'None\' has no attribute)',
      md: 'A task without a due date has `due = None`. The template calls a method on it: `task.due.isoformat()`. `None` has no such method. Jinja2 words this in its own way: `\'None\' has no attribute \'isoformat\'`. The first task works, and the second one (without a date) crashes the whole list page.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from datetime import date

from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    tasks = [
        {"title": "Buy milk", "due": date(2026, 12, 31)},
        {"title": "Call grandma", "due": None},
    ]
    return render_template("index.html", tasks=tasks)`,
        files: {
          'templates/index.html': `<ul>
  {% for task in tasks %}
  <li>{{ task.title }}, due {{ task.due.isoformat() }}</li>
  {% endfor %}
</ul>
`
        },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 14, in index
    return render_template("index.html", tasks=tasks)
  File "templates/index.html", line 3, in top-level template code
    <li>{{ task.title }}, due {{ task.due.isoformat() }}</li>
  ...
jinja2.exceptions.UndefinedError: 'None' has no attribute 'isoformat'`,
      fix: 'Check first: `{% if task.due %}...{% endif %}`. A missing date is false, so the part inside is skipped. Whenever a column is optional, ask yourself in every template that shows it: "what if this is `None`?" (In the finished app, `{{ task.due }}` inside `{% if task.due %}` prints the date as `2026-12-31`.)',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from datetime import date

from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    tasks = [
        {"title": "Buy milk", "due": date(2026, 12, 31)},
        {"title": "Call grandma", "due": None},
    ]
    return render_template("index.html", tasks=tasks)`,
        files: {
          'templates/index.html': `<ul>
  {% for task in tasks %}
  <li>{{ task.title }}{% if task.due %}, due {{ task.due.isoformat() }}{% endif %}</li>
  {% endfor %}
</ul>
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['Buy milk, due 2026-12-31', 'Call grandma'] } }]
      }
    }
  ],
  project: {
    title: 'A shopping list with quantities',
    md: `Now you build a **different** app from the same pattern: a **shopping list**. Each item has a name and a **quantity** (how many). You can add items, tick them off as bought, remove them, and clear all the bought ones at once.

It is the same recipe as the to-do app, with three differences, so you practice the pattern and not only copy it:

- **A number column.** \`quantity\` is a \`db.Integer\`. Form data is always text, so the route converts it with \`int()\` and must handle text that is not a number (\`try\` / \`except ValueError\`).
- **One page for the form and the list.** The add form sits on the list page, and \`/\` accepts GET and POST. After a POST with problems, the same page is shown again, with the red box above the list.
- **A route that deletes many rows.** \`POST /clear\` removes every bought item in one go.

### Plan (do this before the code, as in the lesson)

| The visitor can... | Route |
|---|---|
| see the list and how many items are left to buy | \`GET /\` |
| add an item with a quantity | \`POST /\` (the form on the list page) |
| mark an item bought, or undo that | \`POST /item/<id>/toggle\` |
| remove one item | \`POST /item/<id>/delete\` |
| clear all bought items | \`POST /clear\` |

| Column | Type | Rule |
|---|---|---|
| \`id\` | \`db.Integer\`, primary key | numbered by the database |
| \`name\` | \`db.String(80)\` | required |
| \`quantity\` | \`db.Integer\` | required, starts at 1 |
| \`bought\` | \`db.Boolean\` | required, starts as \`False\` |

\`\`\`text
shopping-list/
├── app.py
├── templates/
│   ├── base.html
│   ├── index.html          <- the form AND the list
│   └── error.html
├── static/
│   └── style.css
└── instance/
    └── shopping.db         <- created automatically
\`\`\`

### The templates and the CSS

\`base.html\` is the frame, with the flash messages:

Save this as \`templates/base.html\`:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Shopping list{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Shopping list</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
\`\`\`

\`index.html\` has the error box, the add form, the list, and the "clear" button. The add form sends its POST to the same address, \`url_for('index')\`:

Save this as \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}
{% block content %}
<h1>Shopping list</h1>

<p class="summary">{{ to_buy }} to buy</p>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form class="add" method="post" action="{{ url_for('index') }}">
  <div class="field wide">
    <label for="name">Item</label>
    <input type="text" id="name" name="name" value="{{ name }}">
  </div>
  <div class="field">
    <label for="quantity">How many</label>
    <input type="text" id="quantity" name="quantity" value="{{ quantity_text }}">
  </div>
  <button type="submit">Add</button>
</form>

<ul class="items">
  {% for item in items %}
  <li{% if item.bought %} class="bought"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_item', item_id=item.id) }}">
      <button type="submit" class="small">{% if item.bought %}Undo{% else %}Bought{% endif %}</button>
    </form>
    <span class="name">{{ item.name }}</span>
    <span class="qty">x {{ item.quantity }}</span>
    <form class="inline" method="post" action="{{ url_for('delete_item', item_id=item.id) }}">
      <button type="submit" class="small danger">Remove</button>
    </form>
  </li>
  {% else %}
  <li class="empty">Nothing on the list yet.</li>
  {% endfor %}
</ul>

<form method="post" action="{{ url_for('clear_bought') }}">
  <button type="submit" class="plain">Clear bought items</button>
</form>
{% endblock %}
\`\`\`

\`error.html\` is the 404 page:

Save this as \`templates/error.html\`:

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the shopping list</a></p>
{% endblock %}
\`\`\`

\`static/style.css\` is the stylesheet:

Save this as \`static/style.css\`:

\`\`\`css
body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #26301f;
  background: #f7fbf2;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #5a9e2f;
}

nav a {
  color: #3d7a1c;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  margin-bottom: 0.3rem;
  color: #3d7a1c;
}

.summary {
  margin-top: 0;
  color: #5b6b4f;
}

form.add {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  margin-bottom: 1.2rem;
}

.field {
  width: 6rem;
}

.field.wide {
  flex: 1;
  width: auto;
}

label {
  display: block;
  margin-bottom: 0.2rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #5a9e2f;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

button.small {
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

button.plain {
  color: #3d7a1c;
  background: transparent;
  border: 1px solid #5a9e2f;
}

form.inline {
  margin: 0;
}

ul.items {
  list-style: none;
  padding: 0;
}

ul.items li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #dfe8d6;
  border-radius: 0.5rem;
}

ul.items li.empty {
  color: #5b6b4f;
  background: transparent;
  border-style: dashed;
}

.name {
  flex: 1;
}

.qty {
  color: #5b6b4f;
}

li.bought .name,
li.bought .qty {
  color: #8a9780;
  text-decoration: line-through;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
\`\`\`

The complete \`app.py\` is the code block below, with a note on every line.

### Try this

Press **Run app**. Add \`Apples\` with the quantity \`3\`. Add an item with an empty name (a red box). Add \`Bread\` with the quantity \`abc\` (a red box that says the quantity must be a whole number). Add \`Milk\` with the quantity \`100\` (a red box about the range). Press **Bought** on \`Apples\`, then **Clear bought items**. Type \`/item/99/delete\` in the address bar: a GET to a POST-only address gives **405**. Then type \`/nope\` for the 404 page.

Then make it yours: add a column \`note\` for a short remark, or show the **total** of all quantities.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shopping.db"

db = SQLAlchemy(app)


class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    bought = db.Column(db.Boolean, nullable=False, default=False)


with app.app_context():
    db.create_all()


def check_item(name, quantity_text):
    errors = []
    quantity = 1

    if not name:
        errors.append("Please enter an item.")
    elif len(name) > 80:
        errors.append("The name can have at most 80 characters.")

    try:
        quantity = int(quantity_text)
    except ValueError:
        errors.append("The quantity must be a whole number, such as 2.")
    else:
        if quantity < 1 or quantity > 99:
            errors.append("The quantity must be between 1 and 99.")

    return errors, quantity


@app.route("/", methods=["GET", "POST"])
def index():
    name = ""
    quantity_text = "1"
    errors = []

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        quantity_text = request.form.get("quantity", "").strip()
        errors, quantity = check_item(name, quantity_text)

        if not errors:
            db.session.add(Item(name=name, quantity=quantity))
            db.session.commit()
            flash(f'Added "{name}".', "success")
            return redirect(url_for("index"))

    query = db.select(Item).order_by(Item.bought, Item.id)
    items = db.session.execute(query).scalars().all()

    to_buy = 0
    for item in items:
        if not item.bought:
            to_buy += 1

    return render_template("index.html", items=items, to_buy=to_buy, name=name,
                           quantity_text=quantity_text, errors=errors)


@app.route("/item/<int:item_id>/toggle", methods=["POST"])
def toggle_item(item_id):
    item = db.get_or_404(Item, item_id)
    item.bought = not item.bought
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/item/<int:item_id>/delete", methods=["POST"])
def delete_item(item_id):
    item = db.get_or_404(Item, item_id)
    name = item.name
    db.session.delete(item)
    db.session.commit()
    flash(f'Removed "{name}".', "info")
    return redirect(url_for("index"))


@app.route("/clear", methods=["POST"])
def clear_bought():
    query = db.select(Item).where(Item.bought == True)
    bought_items = db.session.execute(query).scalars().all()
    for item in bought_items:
        db.session.delete(item)
    db.session.commit()
    flash("Cleared the bought items.", "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. The item may have been removed."
    return render_template("error.html", title="Page not found", message=text), 404


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Shopping list{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Shopping list</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Shopping list</h1>

<p class="summary">{{ to_buy }} to buy</p>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form class="add" method="post" action="{{ url_for('index') }}">
  <div class="field wide">
    <label for="name">Item</label>
    <input type="text" id="name" name="name" value="{{ name }}">
  </div>
  <div class="field">
    <label for="quantity">How many</label>
    <input type="text" id="quantity" name="quantity" value="{{ quantity_text }}">
  </div>
  <button type="submit">Add</button>
</form>

<ul class="items">
  {% for item in items %}
  <li{% if item.bought %} class="bought"{% endif %}>
    <form class="inline" method="post" action="{{ url_for('toggle_item', item_id=item.id) }}">
      <button type="submit" class="small">{% if item.bought %}Undo{% else %}Bought{% endif %}</button>
    </form>
    <span class="name">{{ item.name }}</span>
    <span class="qty">x {{ item.quantity }}</span>
    <form class="inline" method="post" action="{{ url_for('delete_item', item_id=item.id) }}">
      <button type="submit" class="small danger">Remove</button>
    </form>
  </li>
  {% else %}
  <li class="empty">Nothing on the list yet.</li>
  {% endfor %}
</ul>

<form method="post" action="{{ url_for('clear_bought') }}">
  <button type="submit" class="plain">Clear bought items</button>
</form>
{% endblock %}
`,
        'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ title }}{% endblock %}
{% block content %}
<h1>{{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the shopping list</a></p>
{% endblock %}
`,
        'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #26301f;
  background: #f7fbf2;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #5a9e2f;
}

nav a {
  color: #3d7a1c;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  margin-bottom: 0.3rem;
  color: #3d7a1c;
}

.summary {
  margin-top: 0;
  color: #5b6b4f;
}

form.add {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  margin-bottom: 1.2rem;
}

.field {
  width: 6rem;
}

.field.wide {
  flex: 1;
  width: auto;
}

label {
  display: block;
  margin-bottom: 0.2rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #5a9e2f;
  color: white;
  border: 0;
  border-radius: 0.3rem;
  cursor: pointer;
}

button.small {
  padding: 0.2rem 0.6rem;
  font-size: 0.9rem;
}

button.danger {
  background: #b3261e;
}

button.plain {
  color: #3d7a1c;
  background: transparent;
  border: 1px solid #5a9e2f;
}

form.inline {
  margin: 0;
}

ul.items {
  list-style: none;
  padding: 0;
}

ul.items li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #dfe8d6;
  border-radius: 0.5rem;
}

ul.items li.empty {
  color: #5b6b4f;
  background: transparent;
  border-style: dashed;
}

.name {
  flex: 1;
}

.qty {
  color: #5b6b4f;
}

li.bought .name,
li.bought .qty {
  color: #8a9780;
  text-decoration: line-through;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Shopping list', '0 to buy', 'Nothing on the list yet.', 'name="quantity"'] } },
        { method: 'POST', path: '/', data: { name: '', quantity: '1' }, expect: { status: 200, contains: ['Please enter an item.'] } },
        {
          method: 'POST',
          path: '/',
          data: { name: 'Bread', quantity: 'abc' },
          expect: { status: 200, contains: ['The quantity must be a whole number, such as 2.', 'value="abc"', 'value="Bread"'] }
        },
        {
          method: 'POST',
          path: '/',
          data: { name: 'Milk', quantity: '100' },
          expect: { status: 200, contains: ['The quantity must be between 1 and 99.'] }
        },
        { method: 'POST', path: '/', data: { name: 'Apples', quantity: '3' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash success"', 'Apples', 'x 3', '1 to buy'] } },
        { method: 'POST', path: '/', data: { name: 'Bread', quantity: '1' }, expect: { status: 302, location: '/' } },
        { method: 'POST', path: '/item/1/toggle', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Undo</button>', 'class="bought"', '1 to buy'] } },
        { method: 'POST', path: '/clear', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Cleared the bought items.', 'Bread'] } },
        { method: 'POST', path: '/item/2/delete', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['class="flash info"', 'Nothing on the list yet.'] } },
        { method: 'POST', path: '/item/2/delete', expect: { status: 404 } },
        { method: 'GET', path: '/item/2/delete', expect: { status: 405 } },
        { method: 'GET', path: '/nope', expect: { status: 404, contains: ['Page not found', 'Back to the shopping list'] } }
      ],
      notes: {
        1: ['Imports `os` for the environment variable.', 'Same pattern as the to-do app.'],
        3: ['Imports the Flask tools this app uses.', 'One import line, one place to look when you see a `NameError`.'],
        4: ['Imports the `SQLAlchemy` class.', 'It becomes the `db` object.'],
        6: ['Creates the app.', 'Everything attaches to it.'],
        7: ['Sets the secret key from the environment, with a placeholder.', 'Flash messages need it. The placeholder is for learning only.'],
        8: ['Points the database at `shopping.db` in the instance folder.', 'A different file from the to-do app.'],
        10: ['Creates the `db` object.', 'Models, queries, and the session hang off it.'],
        13: ['The model `Item`, for the table `item`.', 'One object is one row on the shopping list.'],
        14: ['The primary key.', 'It goes into the toggle and delete addresses.'],
        15: ['The name of the item: up to 80 characters, required.', 'For example "Apples".'],
        16: ['How many: a whole number, required, starting at 1.', 'A new column type for this project: a number, not text.'],
        17: ['Bought or not, starting as not bought.', 'The same idea as `done` in the to-do app.'],
        20: ['Opens an application context for start-up code.', 'Needed outside a request.'],
        21: ['Creates the table `item` if it is missing.', 'It never changes a table that exists.'],
        24: ['The checking helper. It returns the problems and the quantity as a number.', 'A function can return several values separated by commas.'],
        25: ['Starts an empty list of problems.', 'An empty list means all good.'],
        26: ['A starting value for the number.', 'It is replaced when the text is a good number.'],
        28: ['The name is required.', 'An empty string is false.'],
        29: ['Adds a friendly message.', 'It says what to do.'],
        30: ['The name must not be too long.', 'It matches the `String(80)` column.'],
        31: ['Adds the message for that rule.', 'Each problem has its own message.'],
        33: ['Tries to turn the quantity text into a whole number.', 'Form data is always text (lesson 2.3).'],
        34: ['Converts text such as `"3"` into the number `3`.', 'This raises a `ValueError` for `"abc"` or `"2.5"` or `""`.'],
        35: ['If the text is not a whole number...', 'We catch it and report it, instead of crashing with a `500` page.'],
        36: ['...adds a message.', 'The message shows an example.'],
        37: ['If the conversion worked...', '`else` after `try` / `except` runs only when nothing went wrong.'],
        38: ['...check the range.', 'A shopping list does not need zero, negative, or huge numbers.'],
        39: ['Adds the message for that rule.', 'Both bounds are in the text.'],
        41: ['Gives back the problems and the number.', 'The caller unpacks them.'],
        44: [
          'Registers the list page for GET **and** POST.',
          'This app has the add form on the list page itself, so one address shows the list and receives the form.'
        ],
        45: ['The view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
        46: ['The form starts with an empty name...', 'These variables are what the form shows.'],
        47: ['...and the quantity text `"1"`.', '`1` is a good first guess for most items.'],
        48: ['An empty list of errors.', 'A first visit (GET) has none.'],
        50: ['Runs the block only for a POST.', 'A GET skips to showing the list.'],
        51: ['Reads the name.', 'The key matches `name="name"` in `index.html`.'],
        52: ['Reads the quantity as text.', 'The key matches `name="quantity"`.'],
        53: ['Checks both and unpacks the two results.', '`quantity` is a number when the text was good.'],
        55: ['If there are no problems...', 'An empty list is false.'],
        56: ['Makes the `Item` and puts it in the session.', '`quantity` is already a number here.'],
        57: ['Commits: the `INSERT` runs.', 'Without it, the item is thrown away.'],
        58: ['Stores a one-time success message.', 'It names the item.'],
        59: ['Redirects to the list.', 'Post/redirect/get: a refresh cannot add the item twice.'],
        61: [
          'Builds the question: all items, not yet bought first.',
          'This line also runs after a POST with problems, so the list is shown under the error box.'
        ],
        62: ['Runs it and collects the `Item` objects in a list.', '`scalars().all()` as in lesson 5.4.'],
        64: ['Starts a counter at zero.', 'It counts the items that are not bought.'],
        65: ['Looks at each item in turn.', 'A plain loop (lesson 2.6).'],
        66: ['If this item is not bought yet...', '`not` turns `False` into `True`.'],
        67: ['...add one to the counter.', '`+= 1` means "plus one".'],
        69: ['Renders the list page.', 'It gets the items, the count, and the form values and problems.'],
        70: ['The rest of the values for the template.', 'Status 200 also for a POST with problems.'],
        73: ['Registers the toggle route for POST only.', 'A GET to this address gets `405`.'],
        74: ['The view function.', 'The parameter matches the `<int:item_id>`.'],
        75: ['Finds the item, or answers a 404.', 'The first line of every route with an id.'],
        76: ['Flips `bought`.', 'One route does "bought" and "undo".'],
        77: ['Commits the change.', 'Without it, the flip is lost.'],
        78: ['Redirects to the list.', 'Post/redirect/get.'],
        81: ['Registers the delete route for POST only.', 'Deleting is never a link.'],
        82: ['The view function.', 'Same parameter name.'],
        83: ['Finds the item, or answers a 404.', 'A second press gets a clean 404.'],
        84: ['Saves the name for the message.', 'Read first, then delete.'],
        85: ['Marks the item for removal.', 'It stays until the commit.'],
        86: ['Commits: the `DELETE` runs.', 'One row.'],
        87: ['Stores an info message with the name.', 'Single quotes outside, so the text can contain double quotes.'],
        88: ['Redirects to the list.', 'The item is gone.'],
        91: ['**New idea:** a route that deletes **many** rows.', 'It is POST only, like every change.'],
        92: ['The view function `clear_bought()`.', 'It has no id in the address, because it works on all bought items.'],
        93: ['Builds the question: only the bought items.', '`== True` builds SQL, as in lesson 5.4.'],
        94: ['Runs it and keeps the list.', 'We need the list twice: to delete, and to be sure there is something to delete.'],
        95: ['Looks at each bought item.', 'One `delete` per row.'],
        96: ['Marks this item for removal.', 'All the marked rows go at the commit.'],
        97: ['Commits: all the `DELETE` statements run.', 'One commit for the whole job.'],
        98: ['Stores an info message.', 'The text is the same even when there was nothing to clear.'],
        99: ['Redirects to the list.', 'Post/redirect/get.'],
        102: ['Registers the 404 handler.', 'It also catches the 404 from `get_or_404` (lesson 4.7).'],
        103: ['Defines the handler.', 'The argument is required even though it is unused.'],
        104: ['Stores the message text.', 'It names the most likely reason.'],
        105: ['Renders the error page with the status `404`.', 'The `, 404` keeps the status honest.'],
        108: ['Runs the next line only for `python app.py`.', 'The usual guard.'],
        109: ['Starts the development server with debug mode on.', 'For your own computer only.']
      }
    },
    output: `Practice browser:

/ : "Shopping list", "0 to buy", the add form, and "Nothing on the list yet."
Add with an empty name: a red box "Please enter an item."
Add "Bread" with the quantity abc: a red box "The quantity must be a whole number, such as 2.", and "Bread" and "abc" still in the boxes
Add "Milk" with the quantity 100: a red box "The quantity must be between 1 and 99."
Add "Apples" with the quantity 3: a green note "Added "Apples".", the line "Apples x 3", and "1 to buy"
Add "Bread" with the quantity 1: "2 to buy"
Press Bought on "Apples": it moves down and is crossed out. "1 to buy"
Press Clear bought items: a blue note "Cleared the bought items." and only "Bread" is left
Press Remove on "Bread": a blue note "Removed "Bread"." and "Nothing on the list yet."
/nope : "Page not found" with a link back to the shopping list

Server log (practice area):
GET /  →  200 OK
POST /  form: {"name":"","quantity":"1"}  →  200 OK
POST /  form: {"name":"Bread","quantity":"abc"}  →  200 OK
POST /  form: {"name":"Milk","quantity":"100"}  →  200 OK
POST /  form: {"name":"Apples","quantity":"3"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /  form: {"name":"Bread","quantity":"1"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /item/1/toggle  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /clear  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /item/2/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /nope  →  404 NOT FOUND`
  },
  exercise: {
    md: `Extend the to-do app with a **priority** for every task: **1 = High**, **2 = Normal**, **3 = Low**. The list must show high-priority tasks first (among tasks of the same kind), and each task shows its priority in square brackets.

The templates are finished. The form already has a drop-down called \`priority\`, and the list already shows the label. The helper \`clean_priority(text)\` is also there: it turns \`"1"\`, \`"2"\`, or \`"3"\` into a number and uses \`2\` for anything else. Complete **\`app.py\`** by following the four \`TODO\` comments:

1. **TODO 1.** Add the column \`priority\` to the \`Task\` model: an integer, required (\`nullable=False\`), and \`2\` when no value is given.
2. **TODO 2.** In \`add_task()\`, read the field \`priority\` with \`clean_priority(request.form.get("priority", ""))\`, and give it to the new \`Task\`.
3. **TODO 3.** In \`edit_task()\`, start \`priority\` from the saved value (\`task.priority\`), read the new value when the form is sent, and set \`task.priority\` before the commit.
4. **TODO 4.** In \`index()\`, sort by \`Task.done\` first, then by \`Task.priority\`, then by \`Task.id\`.

Press **Run app**. Add a task with the priority **Low**, then one with **High**, then one with **Normal**. The list should show High, Normal, Low. Tick the High task as done. It sinks below the open tasks.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)

PRIORITIES = {1: "High", 2: "Normal", 3: "Low"}


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    # TODO 1: add a column called priority: an integer, required, and 2 when no value is given


with app.app_context():
    db.create_all()


def check_task(title):
    errors = []
    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")
    return errors


def clean_priority(text):
    if text in ("1", "2", "3"):
        return int(text)
    return 2


@app.route("/")
def index():
    # TODO 4: sort by done first, then by priority (1 comes before 3), then by id
    query = db.select(Task).order_by(Task.done, Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks, labels=PRIORITIES)


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    priority = 2
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        # TODO 2: read the field "priority" with clean_priority(...) and save it in the new Task
        errors = check_task(title)

        if not errors:
            db.session.add(Task(title=title))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, priority=priority, errors=errors)


@app.route("/task/<int:task_id>/edit", methods=["GET", "POST"])
def edit_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    priority = 2  # TODO 3: start from the saved priority of the task
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        # TODO 3: read the field "priority" with clean_priority(...) and set task.priority
        errors = check_task(title)

        if not errors:
            task.title = title
            db.session.commit()
            flash("Task updated.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="Edit task", action=url_for("edit_task", task_id=task.id),
                           button="Save changes", title=title, priority=priority, errors=errors)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    db.session.delete(task)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}To-do{% endblock %}</title>
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul>
  {% for task in tasks %}
  <li>
    <form method="post" action="{{ url_for('toggle_task', task_id=task.id) }}" style="display: inline">
      <button type="submit">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    {% if task.done %}<s>{{ task.title }}</s>{% else %}{{ task.title }}{% endif %}
    <span class="priority p{{ task.priority }}">[{{ labels[task.priority] }}]</span>
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form method="post" action="{{ url_for('delete_task', task_id=task.id) }}" style="display: inline">
      <button type="submit">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
        'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<ul>
  {% for error in errors %}
  <li>{{ error }}</li>
  {% endfor %}
</ul>
{% endif %}

<form method="post" action="{{ action }}">
  <p>
    <label for="title">Task</label>
    <input type="text" id="title" name="title" value="{{ title }}">
  </p>

  <p>
    <label for="priority">Priority</label>
    <select id="priority" name="priority">
      <option value="1"{% if priority == 1 %} selected{% endif %}>High</option>
      <option value="2"{% if priority == 2 %} selected{% endif %}>Normal</option>
      <option value="3"{% if priority == 3 %} selected{% endif %}>Low</option>
    </select>
  </p>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`
      },
      requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['My tasks', 'No tasks yet.'] } }]
    },
    hints: [
      'TODO 1: inside the class, add `priority = db.Column(db.Integer, nullable=False, default=2)`. Remove the TODO comment.',
      'TODO 2: in the POST branch of `add_task()`, write `priority = clean_priority(request.form.get("priority", ""))`. Then change the object to `Task(title=title, priority=priority)`.',
      'TODO 3: in `edit_task()`, change `priority = 2` to `priority = task.priority`. In the POST branch, read the new value with `clean_priority(...)` as in TODO 2. Inside `if not errors:`, add `task.priority = priority` before the commit.',
      'TODO 4: `order_by` takes several keys, separated by commas: `.order_by(Task.done, Task.priority, Task.id)`.',
      'If the app stops with `no such column: task.priority`, the table was made before you added the column. In the practice area, press Run app again. On your own computer, delete `instance/todo.db` and start again.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, flash, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

db = SQLAlchemy(app)

PRIORITIES = {1: "High", 2: "Normal", 3: "Low"}


class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    priority = db.Column(db.Integer, nullable=False, default=2)


with app.app_context():
    db.create_all()


def check_task(title):
    errors = []
    if not title:
        errors.append("Please enter a task.")
    elif len(title) > 100:
        errors.append("A task can have at most 100 characters.")
    return errors


def clean_priority(text):
    if text in ("1", "2", "3"):
        return int(text)
    return 2


@app.route("/")
def index():
    query = db.select(Task).order_by(Task.done, Task.priority, Task.id)
    tasks = db.session.execute(query).scalars().all()
    return render_template("index.html", tasks=tasks, labels=PRIORITIES)


@app.route("/add", methods=["GET", "POST"])
def add_task():
    title = ""
    priority = 2
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        priority = clean_priority(request.form.get("priority", ""))
        errors = check_task(title)

        if not errors:
            db.session.add(Task(title=title, priority=priority))
            db.session.commit()
            flash("Task added.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="New task", action=url_for("add_task"),
                           button="Add task", title=title, priority=priority, errors=errors)


@app.route("/task/<int:task_id>/edit", methods=["GET", "POST"])
def edit_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    priority = task.priority
    errors = []

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        priority = clean_priority(request.form.get("priority", ""))
        errors = check_task(title)

        if not errors:
            task.title = title
            task.priority = priority
            db.session.commit()
            flash("Task updated.", "success")
            return redirect(url_for("index"))

    return render_template("form.html", heading="Edit task", action=url_for("edit_task", task_id=task.id),
                           button="Save changes", title=title, priority=priority, errors=errors)


@app.route("/task/<int:task_id>/toggle", methods=["POST"])
def toggle_task(task_id):
    task = db.get_or_404(Task, task_id)
    task.done = not task.done
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/task/<int:task_id>/delete", methods=["POST"])
def delete_task(task_id):
    task = db.get_or_404(Task, task_id)
    title = task.title
    db.session.delete(task)
    db.session.commit()
    flash(f'Deleted "{title}".', "info")
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}To-do{% endblock %}</title>
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">To-do</a>
    <a href="{{ url_for('add_task') }}">Add a task</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>My tasks</h1>

<ul>
  {% for task in tasks %}
  <li>
    <form method="post" action="{{ url_for('toggle_task', task_id=task.id) }}" style="display: inline">
      <button type="submit">{% if task.done %}Undo{% else %}Done{% endif %}</button>
    </form>
    {% if task.done %}<s>{{ task.title }}</s>{% else %}{{ task.title }}{% endif %}
    <span class="priority p{{ task.priority }}">[{{ labels[task.priority] }}]</span>
    <a href="{{ url_for('edit_task', task_id=task.id) }}">Edit</a>
    <form method="post" action="{{ url_for('delete_task', task_id=task.id) }}" style="display: inline">
      <button type="submit">Delete</button>
    </form>
  </li>
  {% else %}
  <li>No tasks yet.</li>
  {% endfor %}
</ul>
{% endblock %}
`,
        'templates/form.html': `{% extends "base.html" %}
{% block title %}{{ heading }}{% endblock %}
{% block content %}
<h1>{{ heading }}</h1>

{% if errors %}
<ul>
  {% for error in errors %}
  <li>{{ error }}</li>
  {% endfor %}
</ul>
{% endif %}

<form method="post" action="{{ action }}">
  <p>
    <label for="title">Task</label>
    <input type="text" id="title" name="title" value="{{ title }}">
  </p>

  <p>
    <label for="priority">Priority</label>
    <select id="priority" name="priority">
      <option value="1"{% if priority == 1 %} selected{% endif %}>High</option>
      <option value="2"{% if priority == 2 %} selected{% endif %}>Normal</option>
      <option value="3"{% if priority == 3 %} selected{% endif %}>Low</option>
    </select>
  </p>

  <button type="submit">{{ button }}</button>
</form>

<p><a href="{{ url_for('index') }}">Cancel</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['My tasks', 'No tasks yet.'] } },
        { method: 'POST', path: '/add', data: { title: 'Sweep floor', priority: '3' }, expect: { status: 302, location: '/' } },
        { method: 'POST', path: '/add', data: { title: 'Pay rent', priority: '1' }, expect: { status: 302, location: '/' } },
        { method: 'POST', path: '/add', data: { title: 'Water plants', priority: '2' }, expect: { status: 302, location: '/' } },
        { method: 'POST', path: '/add', data: { title: 'Odd one', priority: 'banana' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Task added.', '[High]', '[Normal]', '[Low]'] } },
        { method: 'GET', path: '/task/1/edit', expect: { status: 200, contains: ['value="Sweep floor"', 'value="3" selected'] } },
        { method: 'POST', path: '/task/1/edit', data: { title: 'Sweep floor', priority: '1' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/task/1/edit', expect: { status: 200, contains: ['value="1" selected'] } },
        { method: 'POST', path: '/task/2/toggle', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Undo</button>'] } }
      ]
    },
    solutionMd: `Each TODO uses one idea from the lesson. **TODO 1** adds a column, with \`nullable=False\` and a default, like the other columns. **TODO 2** reads the form field with \`.get()\` and cleans it with the helper, so even a hand-made request with \`priority=banana\` becomes \`2\` and nothing breaks. **TODO 3** follows the same rule as the title in the edit route: the variable starts from the saved value (so the drop-down opens on the right choice), is replaced when the form is sent, and is copied onto the loaded object before the commit. **TODO 4** gives \`order_by\` three sort keys. Booleans sort \`False\` before \`True\`, and numbers sort from small to large, so open tasks come first, and within them priority 1 comes before 3.

:::warn Your own computer: a new column needs a fresh database
In the practice area every run starts with an empty database, so this solution works at once. On your own computer, the file \`instance/todo.db\` already has a \`task\` table **without** \`priority\`. \`db.create_all()\` never adds a column to an existing table (lesson 5.4). You would see \`OperationalError: no such column: task.priority\`. While you are learning, stop the server, delete \`instance/todo.db\`, and start again (you lose the tasks in it). When the data matters, you change the table with a migration (lesson 5.4 introduced the idea).
:::`,
    output: `Practice browser:

/ : "My tasks" and "No tasks yet."
Add "Sweep floor" (Low), "Pay rent" (High), "Water plants" (Normal), and "Odd one" (a hand-made request with the priority banana): the list shows Pay rent [High], Water plants [Normal], Odd one [Normal], Sweep floor [Low], in that order
/task/1/edit : the form with "Sweep floor" filled in and Low selected
Save "Sweep floor" with High: the list shows Sweep floor [High], Pay rent [High], Water plants [Normal], Odd one [Normal]
Press Done on "Pay rent": it moves below the open tasks and is crossed out

Server log:
GET /  →  200 OK
POST /add  form: {"title":"Sweep floor","priority":"3"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /task/1/edit  →  200 OK
POST /task/1/edit  form: {"title":"Sweep floor","priority":"1"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /task/2/toggle  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK`
  },
  quiz: [
    {
      q: 'You want to build a new app. What do you do first?',
      answer: 1,
      options: [
        [
          'Write the CSS, so that the app looks good from the start',
          'No. Styling a page that does not work yet is wasted effort. CSS is the easiest part to add at the end (step 6 does it).'
        ],
        [
          'Write down the features, the data model, the routes, and the build order',
          'Yes. A plan takes minutes. It tells you what to build, in what order, and when you are finished.'
        ],
        ['Install every package you can think of', 'No. Install what the plan needs (here Flask and Flask-SQLAlchemy) and nothing more.'],
        [
          'Start with the hardest feature, so the rest feels easy',
          'No. The safest way is the thinnest slice that works first, and then one piece at a time, so every step ends with an app that runs.'
        ]
      ]
    },
    {
      q: 'A visitor leaves the optional due date box empty. What does `request.form.get("due", "")` give, and what must `check_task` do?',
      answer: 3,
      options: [
        ['It gives `None`, and `date.fromisoformat(None)` is fine', 'No. With `""` as the default, `.get()` gives an empty text, not `None`.'],
        ['It gives today\'s date, because Flask fills in empty boxes', 'No. Flask never makes up values. An empty box sends an empty text.'],
        ['It gives the number `0`, which means "no date"', 'No. Form data is always text, never a number. And `0` would not be a date.'],
        [
          'It gives an empty text. The code must skip `date.fromisoformat` and keep `due` as `None`',
          'Yes. An empty text is false, so `if due_text:` skips the conversion. `None` is saved as `NULL`, which means "no due date".'
        ]
      ]
    },
    {
      q: 'Why is "mark done" a small form with a POST button, and not a link?',
      answer: 0,
      options: [
        [
          'A link makes a GET, and GET must never change data. Browsers, search engines, and link previews load GET addresses without anyone pressing anything',
          'Yes. GET is a safe method (lesson 5.5). Anything that changes data belongs to POST, and the route lists `methods=["POST"]`.'
        ],
        [
          'Links cannot point to addresses that have a number in them',
          'They can. `/task/3/toggle` is an ordinary address. The problem is the method, not the address.'
        ],
        ['Forms are faster than links', 'The speed is the same. The reason is safety.'],
        [
          'Flask only allows POST for routes whose name contains "toggle"',
          'Flask does not look at names. You choose the allowed methods yourself, with `methods=[...]`.'
        ]
      ]
    },
    {
      q: 'After step 5 you add `due = db.Column(db.Date)` to the model and restart. The list page fails with `OperationalError: no such column: task.due`. What is the reason, and what is the fix while you are learning?',
      answer: 2,
      options: [
        ['The column type is wrong. Change `db.Date` to `db.String`', 'No. `db.Date` is fine. The error names a missing column, not a wrong type.'],
        [
          '`db.session.commit()` is missing in the list route',
          'No. A commit saves changes. This error comes from a `SELECT` that asks for a column the table does not have.'
        ],
        [
          '`create_all()` never changes a table that exists. Stop the app, delete `instance/todo.db`, and start again (you lose the data)',
          'Yes. The old table has no `due` column. A real project would change the table with a migration, and keep its rows.'
        ],
        [
          'Flask-SQLAlchemy cannot store dates in SQLite',
          'It can. SQLite has no date type of its own, so SQLAlchemy stores the date as text and turns it back into a `date` object.'
        ]
      ]
    },
    {
      q: 'Why does this lesson build the app in steps, where every step is a complete app that runs?',
      answer: 1,
      options: [
        [
          'Because Flask refuses to run an app that has missing features',
          'Flask runs small apps without any trouble. The steps are for you, not for Flask.'
        ],
        [
          'So that when something breaks, the last change is the likely cause, and you always have a version that works',
          'Yes. This is incremental development. A bug has only a few lines to hide in, and a working step is always behind you.'
        ],
        [
          'Because the database has to be built after the templates',
          'No. The order in this lesson is a choice. Step 2 adds the database because step 1 showed that the page works.'
        ],
        ['Because a browser can only load one file of an app at a time', 'No. A page can use many files (HTML, CSS, images) at once.']
      ]
    }
  ],
  recap: [
    'Plan before you code: the **features** (what the visitor can do), the **data model** (the models and their columns), the **routes** (address, methods, what it does), and the **build order**. A rough sketch of the page (a wireframe) helps.',
    'Build in small steps, so that every step is a complete app that runs. After each step, stand on what you built and check it. When something breaks, the last change is the cause.',
    'Step by step: a page with a hard-coded list, then the `Task` model and a query, then add (form, check, commit, flash, redirect), then toggle and delete (POST routes), then edit (the same `form.html`), then filters, a count, a due date, nicer CSS, and a 404 page.',
    'One `check_task` function and one `form.html` serve both adding and editing. The route starts the form variables from the saved row for an edit, and replaces them with the typed values on a POST.',
    'A changing action is a POST route that ends with a redirect. Toggle with `task.done = not task.done`. Always `db.get_or_404`, always `commit()`. Never a link for a change.',
    'A filter comes from the query string: `request.args.get("show", "all")`. Check it against the values you know, then build the query in steps with `.where(...)`. Count with `len()` of a second query.',
    'An optional date is `db.Column(db.Date)`. The form sends `""` or an ISO date such as `2026-12-31`. Skip empty text, convert with `date.fromisoformat` inside `try` / `except ValueError`, and keep the typed text for the form.',
    '`create_all()` never adds a column to an existing table. While learning, delete `instance/todo.db`. Real projects use migrations. Check every optional column for `None` in your templates.'
  ]
};
