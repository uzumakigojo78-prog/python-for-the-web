/* Module 5, lesson 3: Using SQLite from Python. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m5-3'] = {
  id: 'm5-3',
  minutes: 45,
  goal: [
    'open a database with `sqlite3.connect()`, run SQL through a [[cursor]] with `execute()`, and read results with `fetchone()` and `fetchall()`',
    'save changes with `commit()`, close the [[connection]], and explain what `with connection:` does and does not do',
    'put values into SQL with `?` [[placeholders|placeholder]], and explain what [[SQL injection|sql injection]] is and why placeholders prevent it',
    'read columns by name with `sqlite3.Row`',
    'build a small command-line to-do program whose tasks are saved in a `todo.db` file'
  ],
  analogy: {
    icon: '☎️',
    md: `Picture **ordering food by phone**.

- **\`connect\`** is dialing the restaurant. The line is now open.
- **The cursor** is the person who takes your order, with a notepad. You read out an order (\`execute\`), and they write down the answer. You pick up the answer one item at a time (\`fetchone\`) or all at once (\`fetchall\`).
- **\`commit\`** is saying "Yes, confirm my order." Until you confirm, the order is only a draft, and if you hang up first, it is cancelled. A question such as "What is on the menu?" needs no confirmation, only orders that **change** something do.
- **\`close\`** is hanging up.
- **Placeholders (\`?\`)** are the boxes on an **order form**. Whatever you write in a box is treated as an item to order, never as an instruction. If you could dictate freely, someone might say "...a pizza, and cancel everyone else's orders", and a clerk who obeys everything would do it. That mix-up between **data** and **instructions** is called SQL injection, and the form with boxes is how you avoid it.`
  },
  explain: `In lesson [5.2](#/lesson/m5-2) you wrote SQL in a practice box. A real app needs **Python** to send that SQL to the database and to use the answers. Python comes with a [[module]] for this, called \`sqlite3\`. It is part of Python's [[standard library]], so you do not install anything: you only write \`import sqlite3\`.

### The five steps

Almost every program that uses SQLite follows the same pattern:

1. **Connect:** \`con = sqlite3.connect("todo.db")\` opens the database and gives you a **[[connection|connection]]** object. If the file \`todo.db\` does not exist yet, SQLite creates it.
2. **Get a cursor:** \`cur = con.cursor()\`. A **[[cursor|cursor]]** is the object that runs SQL and holds the results.
3. **Execute:** \`cur.execute("SELECT ...")\` sends **one** SQL statement.
4. **Read or save:** for a \`SELECT\`, collect the rows with \`cur.fetchone()\` or \`cur.fetchall()\`. For an \`INSERT\`, \`UPDATE\`, or \`DELETE\`, save the change with \`con.commit()\`.
5. **Close:** \`con.close()\` when you are done.

### Where does the database live?

The text you pass to \`connect()\` decides:

| You write | What you get |
|---|---|
| \`sqlite3.connect("todo.db")\` | A database in the **file** \`todo.db\`. It survives when the program ends. The file is created in the folder your program was **started from** (the [[working directory]]), which is not always the folder that holds the \`.py\` file. |
| \`sqlite3.connect(":memory:")\` | A **temporary** database that lives only in memory. It vanishes when the connection closes, and every \`connect(":memory:")\` gives a brand-new, empty one. |

The examples in this lesson that run in your browser use \`":memory:"\`, so they work every time and leave nothing behind. The project at the end saves to a real \`todo.db\` file on your own computer.

### Rows come back as tuples

When you read data, each row arrives as a **[[tuple]]** (lesson [2.7](#/lesson/m2-7)) with one value per column you asked for, in the order you asked. A row with the columns \`id, title, done\` looks like \`(1, 'Buy milk', 0)\`. SQL \`NULL\` becomes Python \`None\`. A list of rows is an ordinary [[list]] of tuples.`,
  sections: [
    {
      h: 'Reading results: fetchone, fetchall, and loops',
      md: `After a \`SELECT\`, the cursor holds the result and remembers **where you are** in it. Here is a table with three tasks (\`Buy milk\`, \`Call Sam\`, and \`Water plants\`), and the ways to read it:

\`\`\`python
cur.execute("SELECT id, title FROM tasks ORDER BY id")
print(cur.fetchone())   # (1, 'Buy milk')       the next row
print(cur.fetchone())   # (2, 'Call Sam')       the one after
print(cur.fetchall())   # [(3, 'Water plants')] everything that is left
print(cur.fetchone())   # None                  nothing is left
\`\`\`

- **\`fetchone()\`** returns the **next row** as a tuple, or **\`None\`** when there are no more rows. It is the right choice when you expect at most one row, such as \`WHERE id = 5\`.
- **\`fetchall()\`** returns **all remaining rows** as a list of tuples. The list is empty (\`[]\`) when nothing matched.
- A **\`for\` loop** over the cursor gives one row at a time: \`for row in con.execute("SELECT ..."):\`.

Because you can chain calls, short programs often write \`con.execute("SELECT ...").fetchall()\`. The \`con.execute(...)\` shortcut creates a cursor for you, runs the statement, and returns that cursor.

For a one-number answer such as \`COUNT(*)\`, the row is a tuple with one value, so \`con.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]\` gives the number itself, here \`3\`.

:::tip After a write, the cursor knows two things
After an \`INSERT\`, \`cur.lastrowid\` is the \`id\` that SQLite gave the new row. After an \`UPDATE\` or \`DELETE\`, \`cur.rowcount\` is how many rows changed. This is the same "rows changed" number the practice box printed in lesson 5.2. The project below uses both.
:::`
    },
    {
      h: 'Saving changes: commit',
      md: `Reading does not need saving, but **changing** does. \`INSERT\`, \`UPDATE\`, and \`DELETE\` start a **transaction**, a bundle of changes that is not final yet. Nothing is permanent until you call:

\`\`\`python
con.commit()
\`\`\`

A **[[commit|commit]]** saves the bundle for good. If your program ends or the connection closes **without** a commit, SQLite throws the bundle away. There is no error and no warning. The mistakes section shows this happening.

The opposite of a commit is a **[[rollback|rollback]]**, \`con.rollback()\`: "forget the changes since the last commit". You use it when something goes wrong halfway, so that the database is never left half-changed.

To insert many rows at once, \`executemany\` runs the same statement for each item of a list. It is one statement and one commit:

\`\`\`python
people = [("Ada", "ada@example.com"), ("Sam", "sam@example.com")]
con.executemany("INSERT INTO users (name, email) VALUES (?, ?)", people)
con.commit()
\`\`\``
    },
    {
      h: 'The with statement: it saves, but it does not close',
      md: `Lesson [2.9](#/lesson/m2-9) showed that \`with open(...)\` closes a file for you. A connection works with \`with\` too, but **it does a different job**:

- If the block **finishes normally**, the connection **commits**.
- If the block **raises an error**, the connection **rolls back** (undoes the changes) and the error continues.
- In both cases, **the connection stays open**. \`with\` does **not** close it.

This program shows all three facts. (It runs in memory, and the output is below.)

\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE)")

with con:
    con.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))

try:
    with con:
        con.execute("INSERT INTO tasks (title) VALUES (?)", ("Call Sam",))
        con.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))
except sqlite3.IntegrityError as error:
    print("Error:", error)

print(con.execute("SELECT title FROM tasks").fetchall())
print(con.execute("SELECT 1").fetchone())
con.close()
\`\`\`

\`\`\`text
Error: UNIQUE constraint failed: tasks.title
[('Buy milk',)]
(1,)
\`\`\`

- The first \`with\` block saved "Buy milk".
- In the second block, "Call Sam" was inserted, and then the repeat of "Buy milk" broke the \`UNIQUE\` rule. The error undid **both** inserts of that block, so "Call Sam" is not in the table.
- \`SELECT 1\` still worked after the blocks, which proves the connection was still open. You must close it yourself with \`con.close()\`.

If you want a block that also closes the connection, Python's \`contextlib.closing\` does it:

\`\`\`python
from contextlib import closing

with closing(sqlite3.connect("todo.db")) as con:
    with con:
        con.execute("DELETE FROM tasks WHERE id = ?", (3,))
\`\`\`

The inner \`with con:\` commits, and the outer \`with closing(...)\` closes. For small programs, calling \`con.commit()\` and \`con.close()\` yourself, as the project does, works equally well.`
    },
    {
      h: 'Placeholders: the safe way to put values into SQL',
      md: `Your program will often need to put a **value from the outside** into SQL: a title that a visitor typed into a form, or an id from a URL. There are two ways. One is **dangerous**, and one is **safe**.

### The dangerous way: gluing strings together

An f-string (lesson [2.2](#/lesson/m2-2)) can build the SQL text with the value inside it:

\`\`\`python
query = f"SELECT title FROM tasks WHERE owner = '{owner}'"
\`\`\`

This works for friendly input. But what if the visitor types this as their "name"?

\`\`\`text
x' OR '1'='1
\`\`\`

The glued-together SQL becomes:

\`\`\`sql
SELECT title FROM tasks WHERE owner = 'x' OR '1'='1'
\`\`\`

The visitor's quote mark **closed the text early**, and the rest of their input became **part of the SQL itself**. \`'1'='1'\` is always true, so the condition now matches **every row**. The visitor sees tasks that belong to other people. This attack is called **[[SQL injection|sql injection]]**, and it is one of the most common ways real websites are broken into. Typing SQL into an input box should never change what your SQL does.

Here is the whole demonstration, so that you can see it safely on made-up data (it runs in memory, and the output is below):

\`\`\`python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT, owner TEXT)")
rows = [("Buy milk", "ada"), ("Call Sam", "ada"), ("Secret plan", "grace")]
con.executemany("INSERT INTO tasks (title, owner) VALUES (?, ?)", rows)

owner = "x' OR '1'='1"

query = f"SELECT title FROM tasks WHERE owner = '{owner}'"
print(query)
print("glued: ", con.execute(query).fetchall())
print("safe:  ", con.execute("SELECT title FROM tasks WHERE owner = ?", (owner,)).fetchall())
con.close()
\`\`\`

\`\`\`text
SELECT title FROM tasks WHERE owner = 'x' OR '1'='1'
glued:  [('Buy milk',), ('Call Sam',), ('Secret plan',)]
safe:   []
\`\`\`

The glued version returned **everyone's** tasks, including Grace's. The safe version returned nothing, because nobody is named \`x' OR '1'='1\`.

### The safe way: placeholders

A **[[placeholder|placeholder]]** is a \`?\` written in the SQL where a value belongs. You pass the real values **separately**, in a tuple:

\`\`\`python
con.execute("SELECT title FROM tasks WHERE owner = ?", (owner,))
\`\`\`

This is called a **[[parameterized query|parameterized query]]**. The database receives the SQL text and the values **separately**, so a value can **never** turn into SQL code. Whatever the visitor types is treated as plain data, quote marks and all. Rules to remember:

- **Use \`?\` for every value that comes from outside**, and never an f-string, \`%\`, \`+\`, or \`.format()\`.
- **The values go in a tuple, and a tuple with one value needs a trailing comma:** \`(owner,)\`. Without the comma, \`("milk")\` is only a string in parentheses (lesson 2.7), and Python then treats each letter as a separate value. The mistakes section shows the error.
- **Placeholders work for values only**, not for table or column names. \`SELECT * FROM ?\` is a syntax error. Write table names yourself in the SQL text. If you must choose among tables, choose among names **you** wrote, never a name taken from a visitor.
- The number of \`?\` must equal the number of values.
- You may use names instead of question marks: \`WHERE owner = :who\` with a dictionary \`{"who": "ada"}\`. It is a matter of taste.

:::note A small safety net, and why it is not enough
Python's \`execute()\` refuses to run more than one statement: if a visitor's text sneaks in \`; DROP TABLE tasks;\`, you get \`sqlite3.ProgrammingError: You can only execute one statement at a time.\` That blocks one attack, but the example above shows that injection can still **read data that is not meant for the visitor**. Placeholders stop all of it. (There is also a method called \`executescript()\` that runs many statements. Never give it text from a visitor.) Lesson [7.4](#/lesson/m7-4) returns to security.
:::`
    },
    {
      h: 'Reading columns by name: sqlite3.Row',
      md: `Tuples force you to remember the **position** of each column: \`row[2]\` is \`done\`. That breaks the moment you add a column. You can ask the connection for rows that **also** answer to column names. Set \`row_factory\` right after connecting. (To try it, put these lines into the example above, **before** its last line, \`con.close()\`. They use the same \`con\` and \`tasks\` table.)

\`\`\`python
con.row_factory = sqlite3.Row

row = con.execute("SELECT id, title, owner FROM tasks WHERE id = 1").fetchone()
print(row["title"])
print(row[1])
print(row.keys())
print(dict(row))
\`\`\`

\`\`\`text
Buy milk
Buy milk
['id', 'title', 'owner']
{'id': 1, 'title': 'Buy milk', 'owner': 'ada'}
\`\`\`

- \`row["title"]\` reads by **name**, and \`row[1]\` still works by position.
- \`row.keys()\` lists the column names.
- \`dict(row)\` turns the row into an ordinary dictionary (lesson 2.7), which is handy for sending it to a template or to JSON.
- Do not \`print(row)\` itself. It shows something like \`<sqlite3.Row object at 0x...>\`, which tells you nothing.

You will see this again in lesson 5.4, where Flask-SQLAlchemy gives you whole Python objects instead of rows.`
    },
    {
      h: 'Foreign keys are off until you ask',
      md: `One surprise from lesson 5.2: the practice box refused a book with an author that did not exist. **Plain SQLite does not do that by default.** For each connection, you must switch the check on, **right after connecting and before you change anything**:

\`\`\`python
con = sqlite3.connect("todo.db")
con.execute("PRAGMA foreign_keys = ON")
\`\`\`

(\`PRAGMA\` is SQLite's word for "a setting".) Here is the difference, with a \`tasks.user_id\` that points at \`users.id\` and no user number 99:

\`\`\`text
setting off:  saved without complaint     <- a task that belongs to nobody
setting on:   sqlite3.IntegrityError: FOREIGN KEY constraint failed
\`\`\`

The other examples in this lesson have no foreign keys, so they do not need the setting. Remember it the first time you write your own \`REFERENCES\` and wonder why nothing is checked.`
    },
    {
      h: 'Running it on your own computer',
      md: `Save a program as a file such as \`tasks_demo.py\`, open a terminal **in that folder**, and start it. If your virtual environment is active (Module 1), the prompt starts with \`(.venv)\`:

\`\`\`terminal
(.venv) $ python tasks_demo.py
\`\`\`

- \`python\` starts Python, and \`tasks_demo.py\` is the file to run.
- If the program connects to a file such as \`todo.db\`, SQLite creates that file **in the folder you ran the command from**. Run the same program from a different folder and it creates (and uses) a different, empty \`todo.db\`. If "my tasks disappeared", check the folder first.
- The \`.db\` file is **data**, not code. If you use Git (lesson [7.3](#/lesson/m7-3)), add \`*.db\` to your [[gitignore|gitignore]] file so the database does not end up in your repository.

You can delete \`todo.db\` at any time to start fresh. The program will create a new, empty one.`
    }
  ],
  code: {
    lang: 'python',
    file: 'tasks_demo.py',
    run: true,
    src: `import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()

cur.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0)")

cur.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))
cur.execute("INSERT INTO tasks (title) VALUES (?)", ("Call Sam",))
cur.execute("UPDATE tasks SET done = 1 WHERE id = ?", (2,))
con.commit()

cur.execute("SELECT id, title, done FROM tasks ORDER BY id")
rows = cur.fetchall()
print(rows)

for task_id, title, done in rows:
    mark = "x" if done else " "
    print(f"[{mark}] {task_id}. {title}")

cur.execute("SELECT title FROM tasks WHERE id = ?", (1,))
print(cur.fetchone())

cur.execute("SELECT title FROM tasks WHERE id = ?", (99,))
print(cur.fetchone())

con.close()`,
    notes: {
      1: ['Brings in Python\'s built-in `sqlite3` module.', 'Without this line, `sqlite3` is not defined and you get a `NameError`.'],
      3: ['Opens a new database that lives only in memory and gives back a **connection**.', '`":memory:"` is used here so the example works every time. A file name such as `"todo.db"` would keep the data.'],
      4: ['Asks the connection for a **cursor**.', 'The cursor is the object that runs SQL and holds the results.'],
      6: ['Runs one SQL statement that creates the `tasks` table.', '`execute()` takes the SQL as text. A new `:memory:` database is empty, so the table has to be created first.'],
      8: ['Inserts a task. The `?` is a **placeholder** and the value `"Buy milk"` comes separately, in a tuple.', 'The comma in `("Buy milk",)` is required: it makes a tuple with one value.'],
      9: ['Inserts a second task.', 'It gets `id` 2. `done` takes its default, `0`.'],
      10: ['Marks task number 2 as done.', 'The id also travels in a tuple, `(2,)`, so it is a placeholder too, even though we typed it ourselves. Using `?` every time is a good habit.'],
      11: ['Saves the three changes permanently.', 'Without `commit()`, a file-based database would lose them when the connection closes.'],
      13: ['Runs a `SELECT` that asks for three columns of every row, ordered by `id`.', 'Nothing is returned yet. The cursor now holds the result.'],
      14: ['Collects **all** rows into a list of tuples.', '`fetchall()` returns `[(1, \'Buy milk\', 0), (2, \'Call Sam\', 1)]`.'],
      15: ['Prints that list.', 'Each row is a tuple, in the order of the columns in the `SELECT`.'],
      17: ['Loops over the rows, and **unpacks** each tuple into three names.', 'Unpacking (lesson 2.7) gives `task_id`, `title`, and `done` meaningful names, so there is no `row[2]` to remember.'],
      18: ['Chooses `"x"` for done tasks and a space for the others.', 'A conditional expression (`A if condition else B`, a one-line `if`/`else`). `0` counts as false and `1` as true.'],
      19: ['Prints one line for each task, for example `[x] 2. Call Sam`.', 'The f-string puts the mark, the id, and the title into the text.'],
      21: ['Runs a `SELECT` for task number 1.', 'The `?` is filled with `1` from the tuple `(1,)`.'],
      22: ['Takes the **next single row** and prints it.', '`fetchone()` gives a tuple: `(\'Buy milk\',)`. It has one value because we asked for one column.'],
      24: ['Runs a `SELECT` for task number 99, which does not exist.', 'No row matches. This is not an error.'],
      25: ['Prints what `fetchone()` finds.', 'With no matching row, `fetchone()` returns `None`. Always be ready for that.'],
      27: ['Closes the connection.', 'The in-memory database is thrown away. With a file, the saved data would stay on disk.']
    }
  },
  walkthrough: `Press **Run** below the example and Python follows these steps:

1. \`import sqlite3\` loads the module.
2. \`sqlite3.connect(":memory:")\` creates a new, empty database in memory. \`con\` is the connection, and \`con.cursor()\` gives the cursor \`cur\`.
3. \`CREATE TABLE ...\` creates the table \`tasks\`. It has no rows yet.
4. Two \`INSERT\` statements add "Buy milk" (id 1) and "Call Sam" (id 2). Each \`?\` is replaced by the matching value from the tuple, safely, by the database itself and not by string joining.
5. The \`UPDATE\` sets \`done\` to 1 for the row whose id is 2.
6. \`con.commit()\` saves the three changes.
7. The \`SELECT\` runs. \`cur.fetchall()\` returns \`[(1, 'Buy milk', 0), (2, 'Call Sam', 1)]\`, and \`print(rows)\` shows that list.
8. The \`for\` loop takes each tuple apart. For the first one, \`done\` is \`0\`, which counts as false, so \`mark\` is a space, and it prints \`[ ] 1. Buy milk\`. For the second one, \`done\` is \`1\`, so \`mark\` is \`"x"\`: \`[x] 2. Call Sam\`.
9. The next \`SELECT\` finds the row with id 1. \`fetchone()\` returns the tuple \`('Buy milk',)\`.
10. The last \`SELECT\` finds no row with id 99. \`fetchone()\` returns \`None\`, and that is what is printed.
11. \`con.close()\` closes the connection.`,
  output: `[(1, 'Buy milk', 0), (2, 'Call Sam', 1)]
[ ] 1. Buy milk
[x] 2. Call Sam
('Buy milk',)
None`,
  mistakes: [
    {
      title: 'Forgetting commit (no error, but the data is gone)',
      md: 'This is the quietest mistake in this lesson. The `INSERT` runs, and the program ends happily. But the change was never committed, so SQLite discards it when the connection closes. The second part of the program reopens the file to prove it.',
      code: {
        lang: 'python',
        file: 'demo.py',
        src: `import sqlite3

con = sqlite3.connect("demo.db")
con.execute("CREATE TABLE IF NOT EXISTS notes (text TEXT)")
con.execute("INSERT INTO notes (text) VALUES (?)", ("remember me",))
con.close()

con = sqlite3.connect("demo.db")
print(con.execute("SELECT text FROM notes").fetchall())
con.close()`
      },
      error: `(no error: the program prints  []  and the note "remember me" is not in the file)`,
      fix: 'Call `con.commit()` after the changes and **before** `con.close()`, or put the changes inside a `with con:` block, which commits for you. After every `INSERT`, `UPDATE`, or `DELETE`, ask yourself: "Where is my commit?"',
      fixed: {
        lang: 'python',
        file: 'demo.py',
        src: `import sqlite3

con = sqlite3.connect("demo.db")
con.execute("CREATE TABLE IF NOT EXISTS notes (text TEXT)")
con.execute("INSERT INTO notes (text) VALUES (?)", ("remember me",))
con.commit()
con.close()

con = sqlite3.connect("demo.db")
print(con.execute("SELECT text FROM notes").fetchall())
con.close()`
      }
    },
    {
      title: 'A value without a trailing comma (ProgrammingError: Incorrect number of bindings)',
      md: 'In `("milk")` the parentheses do nothing: it is only the string `"milk"`. SQLite then treats the string as a **sequence of four values**, one per letter, and the statement has one `?`.',
      code: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")

con.execute("INSERT INTO tasks (title) VALUES (?)", ("milk"))`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    con.execute("INSERT INTO tasks (title) VALUES (?)", ("milk"))
    ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
sqlite3.ProgrammingError: Incorrect number of bindings supplied. The current statement uses 1, and there are 4 supplied.`,
      fix: 'Read the numbers: "uses 1, and there are 4 supplied". Four is the length of `milk`, which gives the clue. Add a **comma** to make a one-value tuple: `("milk",)`. When you have more than one value, the commas are already there: `("milk", 2)`.',
      fixed: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")

con.execute("INSERT INTO tasks (title) VALUES (?)", ("milk",))
print(con.execute("SELECT * FROM tasks").fetchall())`
      }
    },
    {
      title: 'A new in-memory database is empty (OperationalError: no such table)',
      md: 'Every `sqlite3.connect(":memory:")` creates a **new, separate** database. Here, the table is created in the first one, which is thrown away when its connection closes, and the second connection starts from nothing.',
      code: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")
con.close()

con = sqlite3.connect(":memory:")
con.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 8, in <module>
    con.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))
    ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
sqlite3.OperationalError: no such table: tasks`,
      fix: 'Keep **one** connection for the whole program, or use a **file** name such as `"todo.db"`, which survives between connections. The same message appears when you forget to run `CREATE TABLE` at all, or when you run the program from a different folder and so open a different, empty `todo.db`.',
      fixed: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")
con.execute("INSERT INTO tasks (title) VALUES (?)", ("Buy milk",))
print(con.execute("SELECT * FROM tasks").fetchall())
con.close()`
      }
    },
    {
      title: 'Using a connection after closing it (ProgrammingError: closed database)',
      md: '`con.close()` ends the connection. Any later `execute()` on it fails. This often happens when `close()` is placed too early, for example inside a function that is called more than once.',
      code: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")
con.close()

rows = con.execute("SELECT * FROM tasks").fetchall()
print(rows)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 7, in <module>
    rows = con.execute("SELECT * FROM tasks").fetchall()
           ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
sqlite3.ProgrammingError: Cannot operate on a closed database.`,
      fix: 'Move `con.close()` to the **end**, after the last use of the connection. A `with con:` block does **not** close the connection, so you still call `close()` yourself, once, when the program is finished.',
      fixed: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")

rows = con.execute("SELECT * FROM tasks").fetchall()
print(rows)
con.close()`
      }
    },
    {
      title: 'A placeholder where a table name belongs (OperationalError: syntax error)',
      md: 'Placeholders can stand in for **values** only. SQL has to know the table before it can plan the query, so a `?` in place of a table or column name is not allowed.',
      code: {
        lang: 'python',
        src: `import sqlite3

table = "tasks"
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")

rows = con.execute("SELECT * FROM ?", (table,)).fetchall()
print(rows)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 7, in <module>
    rows = con.execute("SELECT * FROM ?", (table,)).fetchall()
           ~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
sqlite3.OperationalError: near "?": syntax error`,
      fix: 'Write the table name in the SQL text yourself: `"SELECT * FROM tasks"`. If the name has to vary, choose it from names **you** wrote in your program, for example with an `if`, and never glue in text that came from a visitor.',
      fixed: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")

rows = con.execute("SELECT * FROM tasks").fetchall()
print(rows)`
      }
    },
    {
      title: 'Using the result of fetchone() when no row matched (TypeError)',
      md: '`fetchone()` returns `None` when nothing matches. Treating `None` like a row, for example with `row[0]`, fails. This is the database version of "the task does not exist".',
      code: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")

row = con.execute("SELECT title FROM tasks WHERE id = ?", (99,)).fetchone()
print(row[0])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(row[0])
          ~~~^^^
TypeError: 'NoneType' object is not subscriptable`,
      fix: 'Check for `None` before you use the row: `if row is None:` print or return a message, and `else:` use it. In a Flask route (lesson 4.7), this is the moment to call `abort(404)`.',
      fixed: {
        lang: 'python',
        src: `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT)")

row = con.execute("SELECT title FROM tasks WHERE id = ?", (99,)).fetchone()
if row is None:
    print("There is no task with that number.")
else:
    print(row[0])`
      }
    }
  ],
  project: {
    title: 'A to-do program that remembers',
    md: `Build a **command-line to-do program** whose tasks are kept in a real file, \`todo.db\`. Close it, open it tomorrow, and your tasks are still there. This is what lesson [4.7](#/lesson/m4-7)'s lists could not do.

This project is for **your own computer**. Its whole point is the file that stays after the program stops, which the practice boxes on this page cannot show. The program is checked by running it with the typed commands in the example run below.

**Plan.**

1. A \`connect()\` function opens \`todo.db\`, asks for rows that answer to column names, and creates the \`tasks\` table with \`CREATE TABLE IF NOT EXISTS\`. That statement is safe to run every time: it does nothing when the table is already there.
2. One small function for each job: \`add_task\`, \`list_tasks\`, \`mark_done\`, \`remove_task\`. Each one that changes data uses \`with con:\` (commit, or roll back on an error) and \`?\` placeholders.
3. \`mark_done\` and \`remove_task\` return \`True\` when a row changed (\`cur.rowcount == 1\`), so the program can say "No task with that number."
4. \`main()\` is a menu loop like the journal in lesson 2.9. A \`try\` ... \`finally\` makes sure \`con.close()\` always runs.

\`\`\`text
todo-app/
├── todo.py        <- the program you write
└── todo.db        <- created by SQLite the first time you run it
\`\`\`

Run it from the \`todo-app\` folder with:

\`\`\`terminal
(.venv) $ python todo.py
\`\`\`

Then run it a **second time** and type \`list\`. The tasks from the first run are still there:

\`\`\`terminal
(.venv) $ python todo.py
Command (add/list/done/remove/quit): list
[x] 1. Buy milk
Command (add/list/done/remove/quit): quit
Goodbye!
\`\`\``,
    code: {
      lang: 'python',
      file: 'todo.py',
      src: `import sqlite3

DB_FILE = "todo.db"


def connect():
    con = sqlite3.connect(DB_FILE)
    con.row_factory = sqlite3.Row
    con.execute(
        "CREATE TABLE IF NOT EXISTS tasks ("
        "id INTEGER PRIMARY KEY, "
        "title TEXT NOT NULL, "
        "done INTEGER NOT NULL DEFAULT 0)"
    )
    return con


def add_task(con, title):
    with con:
        cur = con.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
    return cur.lastrowid


def list_tasks(con):
    return con.execute("SELECT id, title, done FROM tasks ORDER BY id").fetchall()


def mark_done(con, task_id):
    with con:
        cur = con.execute("UPDATE tasks SET done = 1 WHERE id = ?", (task_id,))
    return cur.rowcount == 1


def remove_task(con, task_id):
    with con:
        cur = con.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    return cur.rowcount == 1


def show(con):
    tasks = list_tasks(con)
    if not tasks:
        print("No tasks yet.")
    for task in tasks:
        mark = "x" if task["done"] else " "
        print(f"[{mark}] {task['id']}. {task['title']}")


def main():
    con = connect()
    try:
        while True:
            command = input("Command (add/list/done/remove/quit): ").strip().lower()
            if command == "add":
                title = input("Task title: ").strip()
                if title:
                    task_id = add_task(con, title)
                    print(f"Added task {task_id}.")
            elif command == "list":
                show(con)
            elif command in ("done", "remove"):
                text = input("Task number: ").strip()
                try:
                    number = int(text)
                except ValueError:
                    print("Please type a number.")
                    continue
                action = mark_done if command == "done" else remove_task
                if action(con, number):
                    print("OK.")
                else:
                    print("No task with that number.")
            elif command == "quit":
                print("Goodbye!")
                break
            else:
                print("Unknown command. Type add, list, done, remove, or quit.")
    finally:
        con.close()


if __name__ == "__main__":
    main()`,
      notes: {
        1: ['Brings in the `sqlite3` module.', 'The only import this program needs.'],
        3: ['Stores the file name in one variable.', 'To use another database file, you change one line. This is a **real file name**, so the tasks survive.'],
        6: ['Defines a function that opens the database and prepares it.', 'Keeping this in one function means every part of the program starts the same way.'],
        7: ['Opens `todo.db`, creating the file if it does not exist.', 'The file appears in the folder you run the program from.'],
        8: ['Makes rows answer to column names as well as positions.', 'Later we write `task["title"]` instead of `task[1]`.'],
        9: ['Starts a call to `execute` with the SQL text on the next lines.', 'The SQL is written as four short pieces of text on separate lines, so that each part can be read on its own. Python joins the pieces into one string.'],
        10: ['Creates the table, only if it is missing.', '`IF NOT EXISTS` makes it safe to run on every start. On the first run it creates the table, and after that it does nothing.'],
        11: ['The primary key.', 'SQLite numbers the tasks 1, 2, 3, ...'],
        12: ['The title: text, required.', 'The database refuses a task without a title.'],
        13: ['The `done` flag: `0` or `1`, required, and `0` by default.', 'The closing parenthesis ends the column list.'],
        14: ['Ends the call to `execute`.', 'The four pieces of text above are now one statement.'],
        15: ['Gives the open connection back to the caller.', 'Every other function receives this connection as an argument.'],
        18: ['Defines `add_task`, which stores one new task.', 'It gets the connection and the title.'],
        19: ['Opens a `with con:` block.', 'The change inside is **committed** when the block finishes, or **rolled back** if an error happens. The connection stays open.'],
        20: ['Inserts the title, using a `?` placeholder and a one-value tuple.', 'Never glue the title into the SQL. A title typed by the user could contain quote marks.'],
        21: ['Returns the `id` that SQLite gave the new row.', '`lastrowid` belongs to the cursor that `execute` returned. We use it for the "Added task" message.'],
        24: ['Defines `list_tasks`.', 'It only reads, so no commit is needed.'],
        25: ['Runs the `SELECT` and returns **all** rows as a list.', '`ORDER BY id` keeps the tasks in the order they were added.'],
        28: ['Defines `mark_done`.', 'It gets the task number from the menu.'],
        29: ['Opens a `with con:` block.', 'It will commit the update.'],
        30: ['Sets `done` to 1 for the row with this id.', 'The id is passed as a placeholder value, in a tuple `(task_id,)`.'],
        31: ['Returns `True` when exactly one row changed.', '`cur.rowcount` is the "rows changed" number. It is `0` when no task has that number.'],
        34: ['Defines `remove_task`.', 'The same shape as `mark_done`.'],
        35: ['Opens a `with con:` block.', 'It will commit the delete.'],
        36: ['Deletes the row with this id.', 'The `WHERE` is essential: without it, the delete would remove every task.'],
        37: ['Returns `True` when one row was removed.', 'A wrong number removes nothing, so the answer is `False`.'],
        40: ['Defines `show`, which prints all tasks.', 'It uses `list_tasks`.'],
        41: ['Asks for the list of rows.', 'An empty list is possible.'],
        42: ['Checks whether the list is empty.', 'An empty list counts as false, so `not tasks` means "no tasks".'],
        43: ['Prints a friendly message for an empty list.', 'Better than printing nothing.'],
        44: ['Loops over the rows.', 'Each `task` is a `sqlite3.Row`.'],
        45: ['Chooses `"x"` for done tasks and a space otherwise.', 'The value `0` is false, and `1` is true.'],
        46: ['Prints one line such as `[x] 1. Buy milk`.', 'Reads the columns by **name**: `task["id"]` and `task["title"]`. Inside an f-string that uses double quotes, the keys use single quotes.'],
        49: ['Defines `main`, the menu loop.', 'Keeping the loop in a function lets the file be imported without running it.'],
        50: ['Opens the database through `connect()`.', 'The connection is used by every command.'],
        51: ['Starts a `try` block.', 'It pairs with the `finally` at the end, to close the connection however the loop ends.'],
        52: ['Repeats the menu until `quit`.', '`while True` loops until `break`.'],
        53: ['Asks for a command and cleans it.', '`.strip()` and `.lower()` accept " ADD " as "add".'],
        54: ['Handles `add`.', 'The `if`/`elif` chain picks one branch.'],
        55: ['Asks for the title and removes extra spaces.', 'The task text comes from the user.'],
        56: ['Skips empty titles.', 'An empty string counts as false.'],
        57: ['Stores the task and keeps the new number.', 'The title travels safely in a placeholder inside `add_task`.'],
        58: ['Confirms with the number.', 'The user needs this number for `done` and `remove`.'],
        59: ['Handles `list`.', 'Shows all tasks.'],
        60: ['Calls `show`.', 'It prints the tasks, or "No tasks yet."'],
        61: ['Handles `done` and `remove`, which both need a task number.', 'One branch serves both commands.'],
        62: ['Asks which task.', 'The input is text for now.'],
        63: ['Starts a `try` for the conversion.', 'Text like "abc" cannot become a number (lesson 2.10).'],
        64: ['Converts the text to a whole number.', 'On bad text, `int()` raises `ValueError`.'],
        65: ['Catches that error.', 'The user typed something that is not a number.'],
        66: ['Prints a polite message.', 'No traceback for the user.'],
        67: ['Goes back to the top of the loop.', '`continue` skips the rest of this round.'],
        68: ['Picks which function to call: `mark_done` for `done`, otherwise `remove_task`.', 'A function can be stored in a variable and called later.'],
        69: ['Calls the chosen function with the connection and the number.', 'It returns `True` when a row changed.'],
        70: ['Tells the user it worked.', 'Short and clear.'],
        71: ['Otherwise, no row matched.', 'The task number does not exist.'],
        72: ['Says so.', 'Not an error in the program, so no crash.'],
        73: ['Handles `quit`.', 'The way out of the loop.'],
        74: ['Prints a goodbye.', 'Confirms that the program ended on purpose.'],
        75: ['Leaves the loop.', 'The `finally` below still runs.'],
        76: ['Handles anything else.', 'Typos do not fail silently.'],
        77: ['Reminds the user of the valid commands.', 'Leads them back.'],
        78: ['Runs when the loop ends, whether by `quit` or by an error.', '`finally` is guaranteed to run.'],
        79: ['Closes the connection.', 'Everything was already committed inside the `with con:` blocks.'],
        82: ['Runs `main()` only when the file is started directly.', 'The usual guard.'],
        83: ['Starts the program.', 'Nothing runs before this line.']
      },
      stdin: ['add', 'Buy milk', 'add', 'Call Sam', 'list', 'done', '1', 'list', 'remove', '2', 'list', 'quit']
    },
    output: `Command (add/list/done/remove/quit): add
Task title: Buy milk
Added task 1.
Command (add/list/done/remove/quit): add
Task title: Call Sam
Added task 2.
Command (add/list/done/remove/quit): list
[ ] 1. Buy milk
[ ] 2. Call Sam
Command (add/list/done/remove/quit): done
Task number: 1
OK.
Command (add/list/done/remove/quit): list
[x] 1. Buy milk
[ ] 2. Call Sam
Command (add/list/done/remove/quit): remove
Task number: 2
OK.
Command (add/list/done/remove/quit): list
[x] 1. Buy milk
Command (add/list/done/remove/quit): quit
Goodbye!`
  },
  exercise: {
    md: `A \`books\` table is ready, and so is a list of books in Python. Finish the program in the box. The page counts are made up.

1. Insert **all four books** with **one** \`executemany\` call and \`?\` placeholders, and then commit.
2. Set \`min_pages = 400\`. Select the \`title\` and \`pages\` of the books with **at least** that many pages, **longest first**. Pass \`min_pages\` with a \`?\` placeholder, **not** an f-string, and collect the rows with \`fetchall()\`.
3. Print each row as \`Dune: 612 pages\`, reading the values **by column name**.

Do not change the first lines: they connect to a temporary database in memory and turn on \`sqlite3.Row\`.`,
    starter: {
      lang: 'python',
      src: `import sqlite3

con = sqlite3.connect(":memory:")
con.row_factory = sqlite3.Row
con.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, pages INTEGER)")

books = [("Frankenstein", 280), ("The Hobbit", 310), ("Dune", 612), ("Emma", 474)]

# 1. Insert every book with executemany and ? placeholders, then commit

# 2. Select title and pages where pages >= min_pages, longest first
min_pages = 400

# 3. Print each row like "Dune: 612 pages"

con.close()`,
      stdin: []
    },
    hints: [
      'Step 1 is one line: `con.executemany("INSERT INTO books (title, pages) VALUES (?, ?)", books)`, and then `con.commit()`. Each tuple in `books` fills the two `?`.',
      'Step 2: `rows = con.execute("SELECT title, pages FROM books WHERE pages >= ? ORDER BY pages DESC", (min_pages,)).fetchall()`. Remember the comma in `(min_pages,)`.',
      'Step 3: loop with `for row in rows:` and print an f-string that uses `row["title"]` and `row["pages"]`. Because the f-string uses double quotes, write the keys with single quotes, as in `{row[\'title\']}`.'
    ],
    solution: {
      lang: 'python',
      src: `import sqlite3

con = sqlite3.connect(":memory:")
con.row_factory = sqlite3.Row
con.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, pages INTEGER)")

books = [("Frankenstein", 280), ("The Hobbit", 310), ("Dune", 612), ("Emma", 474)]

con.executemany("INSERT INTO books (title, pages) VALUES (?, ?)", books)
con.commit()

min_pages = 400
rows = con.execute(
    "SELECT title, pages FROM books WHERE pages >= ? ORDER BY pages DESC",
    (min_pages,),
).fetchall()

for row in rows:
    print(f"{row['title']}: {row['pages']} pages")

con.close()`,
      stdin: []
    },
    solutionMd: '`executemany` runs the same `INSERT` once for each tuple in the list, and `commit()` saves them. The `SELECT` uses `?` for the limit, so the value arrives separately from the SQL, and `(min_pages,)` is a one-value tuple. `ORDER BY pages DESC` puts the longest book first. Because `row_factory` is `sqlite3.Row`, each row can be read by column name. Change `min_pages` to 300 and run it again: the output grows without any change to the SQL.',
    output: `Dune: 612 pages
Emma: 474 pages`
  },
  quiz: [
    {
      q: 'You run `INSERT INTO tasks ...` through `con.execute()` on a file database and then the program ends. You never called `commit()`. What happens to the new row?',
      answer: 1,
      options: [
        ['It is saved, because the program ended normally', 'No. Ending the program does not commit. SQLite only keeps committed changes.'],
        ['It is discarded without an error', 'Yes. Uncommitted changes are thrown away when the connection closes, and nothing warns you. Call `con.commit()` or use `with con:`.'],
        ['Python raises an error when the program ends', 'No. The loss is silent, which is why it is hard to notice.'],
        ['It is saved in a temporary file for later', 'No. Uncommitted changes are not kept anywhere.']
      ]
    },
    {
      q: 'What does `cur.fetchone()` return when the `SELECT` found no matching row?',
      answer: 2,
      options: [
        ['An empty list, `[]`', 'No. An empty list is what `fetchall()` returns. `fetchone()` returns one row, or something else when there is none.'],
        ['An empty tuple, `()`', 'No. `fetchone()` does not return an empty tuple.'],
        ['`None`', 'Yes. Always check `if row is None:` before using the row, or `row[0]` raises a `TypeError`.'],
        ['It raises `sqlite3.OperationalError`', 'No. Not finding a row is a normal result, not an error.']
      ]
    },
    {
      q: 'A visitor\'s text is in the variable `name`. Which line is the **safe** way to look up their tasks?',
      answer: 0,
      options: [
        ['`con.execute("SELECT * FROM tasks WHERE owner = ?", (name,))`', 'Yes. The `?` placeholder sends the text as a value, so it can never become SQL code.'],
        ['`con.execute(f"SELECT * FROM tasks WHERE owner = \'{name}\'")`', 'No. The f-string glues the text into the SQL, which is the door for SQL injection.'],
        ['`con.execute("SELECT * FROM tasks WHERE owner = \'" + name + "\'")`', 'No. Joining strings with `+` is the same mistake as an f-string.'],
        ['`con.execute("SELECT * FROM tasks WHERE owner = %s" % name)`', 'No. `%` formatting also builds the SQL text from the input. Only placeholders keep values separate.']
      ]
    },
    {
      q: 'What does `with con:` do for a `sqlite3` connection?',
      answer: 3,
      options: [
        ['It closes the connection when the block ends, like `with open(...)` closes a file', 'No. This is the most common surprise: `with con:` does not close the connection. You still call `con.close()`.'],
        ['It commits at the start of the block', 'No. The decision comes at the end of the block.'],
        ['It turns on foreign key checking', 'No. That needs `PRAGMA foreign_keys = ON`.'],
        ['It commits if the block ends normally, and rolls back if an error is raised inside it, and leaves the connection open', 'Yes. That is exactly its job.']
      ]
    },
    {
      q: 'After `con.row_factory = sqlite3.Row`, how can you read the `title` column of a row?',
      answer: 1,
      options: [
        ['`row.title`', 'No. A `sqlite3.Row` does not have attributes named after the columns.'],
        ['`row["title"]`', 'Yes. You can also use `row[1]` by position, `row.keys()` for the names, and `dict(row)` for a dictionary.'],
        ['`row.get("title")`', 'No. A `sqlite3.Row` is not a dictionary and has no `.get()`. Use `dict(row)` first if you need one.'],
        ['`con.title(row)`', 'No. There is no such function.']
      ]
    }
  ],
  recap: [
    'The five steps: `sqlite3.connect(...)`, get a cursor (or use `con.execute`), `execute` one SQL statement, `fetch...` or `commit()`, and `close()`. `":memory:"` gives a temporary database, and `"todo.db"` gives a file.',
    '`fetchone()` returns one tuple, or `None` when nothing is left. `fetchall()` returns a list of tuples, `[]` when empty. `sqlite3.Row` lets you read `row["title"]` by name.',
    'Changes (`INSERT`, `UPDATE`, `DELETE`) are lost unless you `commit()`. `with con:` commits on success and rolls back on an error, but **does not close** the connection.',
    'Never build SQL with f-strings or `+`. Use `?` placeholders and pass the values in a tuple (with a trailing comma for one value). That stops **SQL injection**, where typed text becomes SQL code. Placeholders work for values, not for table names.',
    'In plain SQLite, foreign keys are checked only after `PRAGMA foreign_keys = ON`. A database file is created in the folder you run the program from.'
  ]
};
