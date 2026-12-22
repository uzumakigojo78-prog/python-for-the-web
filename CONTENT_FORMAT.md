# Lesson content format

The site is a static, no-build site (open `index.html`). Each lesson is a plain JS object
registered on `window.LESSONS`. The app (`js/app.js`) renders every lesson with the same
11-part structure, so **all content lives in data**, never in HTML.

## Audience and tone (strict)

- The learner has never programmed and has never used a terminal.
- Explain every new term in plain language the first time it appears, and link it to the
  glossary with `[[term]]`.
- Patient, encouraging, short paragraphs, simple words.
- **Never write "just" or "simply".** Never skip a step because it seems obvious.
- Normalize errors: "Errors are clues, not failures."
- Python 3.12+ only. Every Python example must actually run. Test it yourself with `python`.
- When code changes, show the complete file, not a fragment.

## Lesson object

```js
window.LESSONS['m2-1'] = {
  id: 'm2-1',
  minutes: 25,                         // estimated time
  goal: ['print a message', '...'],    // completes "By the end of this lesson you will be able to..."
  analogy: { icon: '📦', md: '...' },  // real-world analogy (markdown)
  explain: '...',                      // plain-English explanation (markdown)
  diagram: 'variables',                // optional: a key of window.Diagrams (js/diagrams.js)
  sections: [                          // optional extra explanation sections, shown after `explain`
    { h: 'Heading', md: '...' },
    { h: 'Install it', tabs: [ { label: 'Windows', md: '...' }, { label: 'macOS', md: '...' }, { label: 'Linux', md: '...' } ] }
  ],
  code: {                              // THE main code example (annotated, interactive)
    lang: 'python',                    // python | terminal | powershell | bash | html | css | sql | javascript | json | http | text
    file: 'hello.py',                  // optional file name shown in the header
    src: `print("Hello!")`,
    notes: {                           // line number (1-based) -> [what it does, why it is needed]
      1: ['Calls print() with the text "Hello!".', 'print() is how a program shows you results.']
    },
    stdin: ['Ada'],                    // python only: lines typed when input() asks (optional)
    run: true,                         // python only: show the in-browser Python runner (Pyodide)
    trace: true,                       // python only: show the step-through visualizer (auto-generated)
    files: { 'helpers.py': '...' }     // python only, optional: extra files placed beside the program
  },
  // `code` may instead be an ARRAY of code objects, each with a `label`, to show OS tabs:
  //   code: [ { label: 'Windows', lang: 'terminal', src: '...', notes: {...} }, { label: 'macOS', ... } ]
  walkthrough: '...',   // "What happens when you run this". If code.trace is true, a short intro shown above
                        // the visualizer. Otherwise the FULL step-by-step trace in markdown (numbered list).
  output: '...',        // exact expected output. For python, tests compare it exactly. input() prompts are
                        // echoed with the typed text, as in a real terminal: "What is your name? Ada"
  mistakes: [           // common mistakes: each with the error message it causes and the fix
    {
      title: 'Forgetting the quotes',
      md: 'optional explanation',
      code: { lang: 'python', src: 'print(Hello)' },
      error: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    print(Hello)\n          ^^^^^\nNameError: name \'Hello\' is not defined',
      fix: 'markdown explaining the fix',
      fixed: { lang: 'python', src: 'print("Hello")' }       // optional corrected code
    }
  ],
  project: {            // Module 2 only: the mini-project at the end of the lesson
    title: 'Number guessing game',
    md: 'what it does, plan, how it works',
    code: { lang: 'python', file: 'guess.py', src: '...', notes: {...}, stdin: [...], run: true },
    output: 'expected output for the given stdin'            // optional
  },
  exercise: {           // "Try it yourself"
    md: 'the task',
    starter: { lang: 'python', src: '# your code here', stdin: [] },   // python starters open in the runner
    hints: ['hint 1', 'hint 2'],
    solution: { lang: 'python', src: '...', stdin: [] },
    solutionMd: 'why the solution works',
    output: 'optional expected output of the solution'
  },
  quiz: [               // 3 to 5 questions; EVERY option has an explanation
    { q: 'What does print() do?', answer: 1, options: [
        ['Saves a file', 'No. Saving files uses open(), which you will meet in lesson 9.'],
        ['Shows text in the output', 'Yes. print() displays its arguments.'],
        ['Asks the user a question', 'No. That is input().']
    ] }
  ],
  recap: ['key idea 1', 'key idea 2']
};
```

## Markdown subset (used in every `md` field)

- Paragraphs separated by a blank line; `- ` bullet lists; `1. ` numbered lists; `### ` subheadings
- `**bold**`, `*italic*`, `` `code` ``, `[link text](https://...)`
- Glossary links: `[[variable]]` or `[[shown text|glossary key]]`. Keys must exist in `window.GLOSSARY`
  (see `js/glossary.js`). Do NOT edit `js/glossary.js`; add new terms in your own file, e.g.
  `js/glossary-m1.js`: `Object.assign(window.GLOSSARY, { 'shell': { term: 'Shell', def: '...', where: 'm1-4' } });`
- Fenced code blocks with a language: ```` ```python ```` ... ```` ``` ```` (rendered with a copy button)
- Callouts (three distinct styles):

  ```
  :::tip Optional title
  text
  :::
  ```
  Kinds: `tip`, `warn`, `why` ("Why does this work?"), `note`.
- Simple tables: lines starting with `|`, header row, then a `|---|---|` row.

## Live web playground (HTML / CSS / JavaScript)

Any code object (`code`, `project.code`, `exercise.starter`) with `lang` `html`, `css` or `javascript`
and `preview: true` gets an editable live preview in a sandboxed frame, updating as the learner types.

- `lang: 'html'`: `src` is the page (a full document or a fragment).
- `lang: 'css'`: `src` is the stylesheet; `previewWith: '<h1>...</h1>...'` is the HTML it styles.
- `lang: 'javascript'`: `src` is the script; `previewWith` is the HTML it works on (the script runs after it).
  `console.log(...)` output and errors appear in a console panel under the preview.
- Form submissions and links are intercepted inside the preview (nothing is sent anywhere), and a
  message appears in the console panel instead.
- Mistakes for HTML/CSS/JS often have no error message: write what the learner *sees* in `error`
  (for example "(no error: the heading is not bold)") or the browser console's real message
  (for example `Uncaught TypeError: Cannot read properties of null (reading 'textContent')`).

Module 3 diagram keys: `request-response`, `http-methods`, `html-tree`, `box-model`, `json-shape`.

## Flask lab (Module 4 onwards)

A python code object with `flask: true` is a **real Flask app** (`app.py`). In the browser it runs
inside Pyodide with real Flask 3.1, in a "Flask lab": an editor with one tab per file, a **Run app**
button, and a practice browser (method + address bar, rendered page, raw HTTP response, server log).
Links and forms inside the rendered page are sent to the learner's own app; redirects are followed;
an exception in a route shows a 500 page and the real traceback in the server log.

```js
code: {
  lang: 'python', flask: true, file: 'app.py',
  src: `from flask import Flask ...`,           // app.py; keep the usual
                                               // if __name__ == "__main__": app.run(debug=True)
                                               // (the lab and checker skip app.run())
  files: {                                     // other project files, shown as editable tabs
    'templates/index.html': `...`,
    'static/style.css': `...`                  // <link href="/static/style.css"> is inlined in the lab
  },
  requests: [                                  // the first one is opened when the learner presses Run app;
                                               // the checker sends ALL of them, in order, with one client
                                               // (so cookies / sessions carry over)
    { method: 'GET', path: '/', expect: { status: 200, contains: 'Welcome' } },
    { method: 'POST', path: '/add', data: { item: 'milk' }, expect: { status: 302, location: '/' } },
    { method: 'GET', path: '/', expect: { contains: ['milk'] } }
  ],
  notes: { ... }
}
```

- `expect` is optional: `status` (number), `contains` (string or list of strings), `location`
  (substring of the redirect target). Without `status`, any 5xx is a failure.
- Mistakes with `flask: true` code and an `error` whose last line names an exception are checked:
  the app must raise that exception (at start-up or in one of the `requests`).
- `walkthrough` for Flask lessons: a numbered trace of what Flask does for a request (match the
  URL to a route, call the view function, build the response, send it back), not a line stepper.
- Show the project folder structure for every Flask project (a `text` code block in `explain` or a
  section), and show the COMPLETE file whenever code changes.
- Terminal commands for running the app on your own computer (`flask --app app run --debug` or
  `python app.py`) go in a `terminal` block in a section, with every flag explained.
- The checker runs Flask code with the project venv `.venv` (Flask 3.1, Flask-SQLAlchemy, pytest).

### Steps, APIs and passwords (Module 6 onwards)

- **Steps.** `sections[].code` may be a Flask code object. The page shows `app.py` with its hover notes, then a fold-out
  "Run this step here" lab with **all** its files. The checker runs its `requests` too. Every step is a COMPLETE, working
  app: full `src` and full `files`. Put the interesting `notes` on the lines that are new in that step.
  The lab shows the other files as tabs, but the lesson text must also show new or changed templates in full, as
  fenced ```` ```html ```` blocks in the section's `md`, with the file name above each block.
- **Every press of Run app starts fresh:** files are rewritten and the SQLite database is empty again. On the learner's own
  computer the database stays.
- **JSON requests:** `{ method: 'POST', path: '/api/tasks', json: { title: 'Milk' }, expect: { status: 201, json: { id: 1, title: 'Milk' } } }`.
  `expect.json` compares the whole parsed answer. `body: '{"title": '` sends raw text (for broken JSON), `headers: {...}` adds headers.
- When a request uses `json` or PUT / PATCH / DELETE, the practice browser offers those methods and a JSON body box.
- **`fetch()` works in lab pages** for the learner's own app (`fetch('/api/tasks')`), and each call appears in the server log. Other
  websites cannot be reached. `<script src="{{ url_for('static', filename='app.js') }}" defer></script>` works too.
- **Passwords:** `from werkzeug.security import generate_password_hash, check_password_hash` works in the lab.

## pytest runner (Module 7 onwards)

A python code object whose `run` is an object with `pytest: true` is run with **real pytest** instead of as a program. The page shows an
editor with one tab per file, a box for options, a **Run tests** button, pytest's normal text report, and a **Reset all files** button.

```js
code: {
  lang: 'python',
  file: 'test_shipping.py',                    // the file that src is saved as: a test file, or conftest.py
  src: `from shipping import shipping_cost ...`,
  run: {
    pytest: true,
    args: '-v',                                // optional: options after "python -m pytest"
    files: {                                   // all other files of the project, shown as editable tabs
      'shipping.py': `...`,
      'templates/index.html': `...`
    },
    expect: { failed: 1, passed: 2 },          // optional: the exact counts (passed, failed, error, skipped)
    fixed: { 'shipping.py': `...` }            // optional: changed files; with them, all tests must pass
  },
  output: `...`,                               // sections only: the real report (main code, project, exercise: their usual `output`)
  notes: { ... }
}
```

- It works for `code`, `sections[].code`, `project.code` and `exercise.starter`. In `exercise.solution` and in `mistakes[].code` / `fixed` the code is
  shown without a runner, but the checker runs it.
- **The browser** (`PyRunner.runPytest` in `js/pyrunner.js`) installs Pyodide's own pytest, and Flask and Flask-SQLAlchemy when a file imports them.
  Every press of Run tests starts fresh: an empty folder, no old modules, no old environment variables, no old SQLite file. Do not set `flask: true` as well.
- **The checker** runs `python -m pytest` from `.venv` in an empty temp folder, 80 columns wide. It compares the report with `output` (times, versions,
  folders and the length of `===` lines are ignored) and the counts with `expect`. With neither, all tests must pass.
- **Mistakes:** every line of `error` must be in the real report, in the same order. A line `...` is ignored, and `...` inside a line stands for any text.
  For a mistake without an error, start `error` with `(` and give `expect`.
- The checker cannot see reports that you type inside `md` text (for example for `-q`). Copy those from a real run.
- The browser has an older Python and pytest, so messages can differ a little from the ones on your computer. The report is made as wide as
  its box (40 to 79 characters), so the last part of a `FAILED ...` summary line may be cut. Press Run twice there, and once after an edit.
- `tools/browser/labtests.js` tests only Flask labs, not pytest examples.

## SQL playground and databases (Module 5 onwards)

A code object with `lang: 'sql'` and `run: true` becomes a **SQL playground**: the learner edits the SQL and clicks Run; it runs in a real SQLite database in the browser. Every Run starts from an empty database, then runs `setup` (hidden from the learner), then the learner's SQL.

```js
code: {
  lang: 'sql', run: true,
  setup: "CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);\nINSERT INTO tasks (title) VALUES ('Buy milk');",
  src: `SELECT * FROM tasks;`
}
```

The output format is fixed (the checker compares `output` with it exactly). Statements end with `;`. Results are separated by one blank line:

```text
CREATE: done

INSERT: 1 row changed

id | title    | done
---+----------+-----
1  | Buy milk | 0
(1 row)
```

- SELECT prints a table: header joined with ` | `, a separator of `-` joined with `-+-`, one line per row (columns padded to the widest value, NULL shown as `NULL`), then `(N rows)` / `(1 row)`.
- INSERT / UPDATE / DELETE print `INSERT: 3 rows changed` (or `1 row changed`).
- Anything else (CREATE, DROP, ...) prints `CREATE: done`.
- An error stops the run and adds the last line, for example `sqlite3.OperationalError: no such table: nope`. In a common mistake, set `error` to text whose last line is that exact line.
- Lines starting with `--` are comments. Unsure of exact output? Write the SQL, run `python tools/check.py <id>` and copy the "actual" output it prints.
- `exercise.solution`, `project` and `mistakes[].code/fixed` may use `lang: 'sql'` too. Use `test: false` to skip checking.

**Python + SQLite** (`import sqlite3`): ordinary Python code objects; they run in the Python runner (sqlite3 loads automatically) and in the checker. Use `sqlite3.connect(':memory:')` in runnable examples so nothing depends on files from an earlier run. Show a file name like `todo.db` in the complete-file versions the learner saves on their computer.

**Flask-SQLAlchemy** works in the Flask lab (`flask: true`): it is installed automatically when the code imports `flask_sqlalchemy`. Use `app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///todo.db'` and `with app.app_context(): db.create_all()` at the bottom of app.py. Use the SQLAlchemy 2 style (`db.session.execute(db.select(Task)).scalars()`, `db.get_or_404(Task, id)`, `Mapped`/`mapped_column` or `db.Column` both work). The checker runs it in `.venv` with real Flask-SQLAlchemy; `requests` with `expect` work as for any Flask lab.

Module 5 diagram key: `db-table` (a spreadsheet-like table showing columns, rows, primary key and foreign key). Earlier keys are available too.

## Terminal blocks

`lang: 'terminal'`: lines starting with `$ ` are commands the learner types (the `$ ` is shown as a
prompt and is not copied); all other lines are output. Use `powershell` / `bash` for plain scripts.
In notes for terminal code, explain every command **and every flag**.

## Testing

`node tools/browser/labtests.js m6-1` runs every Flask example of a lesson inside the real in-browser Python (Pyodide, in
headless Edge) and compares each `expect`. It lists examples that fail to start: for a common mistake that is supposed to
fail at start-up, that is correct. Run it as well as `python tools/check.py m6-1`: the browser has older package versions.

`python tools/check.py` extracts all Python from the lesson files and runs it with real Python.
It checks `output` exactly, runs exercise solutions and projects, and checks each mistake raises the
error type named on the last line of `error`. It also flags "just"/"simply" and unknown glossary keys.
