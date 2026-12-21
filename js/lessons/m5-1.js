/* Module 5, lesson 1: What a database is. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m5-1'] = {
  id: 'm5-1',
  minutes: 30,
  goal: [
    'explain why a list in memory is not enough for a real app, and what a [[database]] adds',
    'name the parts of a database: [[table]], [[row]], [[column]], [[record]], [[primary key]], and [[foreign key]]',
    'say how a database table is like a spreadsheet, and three ways it is different',
    'explain what [[SQLite|sqlite]] is, and how it differs from server databases such as PostgreSQL and MySQL',
    'read a short [[SQL|sql]] statement such as `SELECT title FROM tasks WHERE done = 0;` and say what it asks for'
  ],
  analogy: {
    icon: '🗄️',
    md: `Think about the difference between a **whiteboard** and a **filing cabinet**.

- **A whiteboard** is quick. You write on it, you read it, you rub things out. But at the end of the day someone wipes it clean. In Module 4, your guestbook kept its entries in a Python list. That list is a whiteboard: when the app stops, the list is wiped.
- **A filing cabinet** keeps its papers for years. Each **drawer** holds one kind of paper: one drawer for tasks, one for users. Inside a drawer, every card has the **same boxes to fill in**, and every card has its own **number**, so you can find one without reading all the others.
- **A clerk** looks after the cabinet. You do not walk in and rummage. You hand the clerk a written request, such as "Bring me every card in the tasks drawer that is not done yet", and the clerk brings back the matching cards. That written request is **SQL**, and the clerk is the **database program**.

In this lesson you meet the cabinet, the drawers, the cards, and the language of the written requests.`
  },
  explain: `### The problem: lists vanish

At the end of lesson [4.7](#/lesson/m4-7) the guestbook stored its entries in a list called \`ENTRIES\`. A list in a running program lives in the computer's short-term memory. When the app stops, that memory is cleared:

\`\`\`text
1. You start the app.                    ENTRIES = []
2. Visitors sign the guestbook.          ENTRIES = [{"name": "Ada", ...}, {"name": "Sam", ...}]
3. You stop the app, and start it again. ENTRIES = []    <- every entry is gone
\`\`\`

A real app needs a place to keep data that:

- **survives** when the app stops, restarts, or moves to a new computer,
- can be **searched** quickly, even with thousands of items,
- lets many visitors read and write **at the same time** without wrecking each other's changes,
- can **enforce rules**, such as "every task must have a title".

That place is a **[[database]]**: a program, together with the files it manages, that stores data in an organized way and answers questions about it.

### Tables, columns, and rows

A database holds one or more **[[tables|table]]**. A table stores one kind of thing: a \`tasks\` table stores tasks, a \`users\` table stores users. A table looks like a spreadsheet:

| id | title | done | user_id |
|---|---|---|---|
| 1 | Buy milk | 0 | 1 |
| 2 | Call Sam | 1 | 1 |
| 3 | Water plants | 0 | 2 |

- Each **[[column]]** (going down) is one kind of fact that every task has. This table has four columns: \`id\`, \`title\`, \`done\`, and \`user_id\`. A column has a **name** and a **type** (for example whole numbers, or text).
- Each **[[row]]** (going across) is one task. A row is also called a **[[record]]**. This table has three rows, so three tasks.
- Where a row and a column cross there is one **value**, such as \`Buy milk\`.

:::note Where is true and false?
SQLite has no separate true/false type. The \`done\` column holds \`0\` for "not done" and \`1\` for "done". You will see this pattern often.
:::

The picture below shows the same table, with the two special kinds of column (the **primary key** and the **foreign key**) that the next two sections explain.`,
  diagram: 'db-table',
  sections: [
    {
      h: 'Why not a text file or a spreadsheet?',
      md: `You already know ways to keep data. Here is how they compare for a web app:

- **A Python list** (lesson [2.7](#/lesson/m2-7)) is wiped when the app stops. Fine for practice, not for real data.
- **A text file** (lesson [2.9](#/lesson/m2-9)) survives a restart. But to find one task, your code must read the file line by line and cut each line apart. If two visitors save at the same moment, their writes can collide. And nothing stops a misspelled or half-written line from being saved.
- **A spreadsheet file** is great for people to look at. A web app would have to open the whole file, change one cell, and save the whole file again, and the same collision problem applies.
- **A database** is built for exactly this job. You ask for what you want ("the tasks that are not done"), and the database program does the searching, makes saves safe, and refuses data that breaks your rules.

None of the other options is wrong for small personal projects. A database is the right tool once an app has real visitors and data that matters.`
    },
    {
      h: 'A table is like a spreadsheet, with stricter rules',
      md: `The spreadsheet picture is a good start. Here is where it stops being true:

1. **Every column has a name and a type, and every row has the same columns.** There is no row that has an extra column, and the header is not a row of data.
2. **Rows are found by their values, not by their position.** You never ask for "cell B7". You ask for "the tasks where done is 0", or "the task with id 2".
3. **The order of rows is not promised.** A database may hand rows back in any order unless you ask for one. Lesson [5.2](#/lesson/m5-2) shows \`ORDER BY\`.
4. **A table can have rules.** A column can be marked \`NOT NULL\` ("a value is required") or \`UNIQUE\` ("no two rows may share a value"). A rule that the database enforces is called a **[[constraint]]**. A spreadsheet lets you type anything anywhere.
5. **Programs, not people, usually edit it.** There are no formulas and no colors. A table only stores values, and your program talks to it using SQL.

:::note SQLite is relaxed about column types
Other databases refuse text in a whole-number column. SQLite is more forgiving: it will often accept it anyway. So treat the type as a promise that **you** keep, not as a guard that protects you.
:::`
    },
    {
      h: 'The primary key: one number per row',
      md: `Suppose two tasks are both called "Call Sam". Which one do you mean when you say "mark Call Sam as done"? You need a way to point at **exactly one row**.

The answer is a **[[primary key|primary key]]**: a column whose value is **different in every row**. Almost every table has one, and it is almost always a whole number called \`id\`. In SQL you write it as \`id INTEGER PRIMARY KEY\`. When you add a row without giving an \`id\`, SQLite picks the next number for you.

You have already seen why this is useful. In lesson [4.3](#/lesson/m4-3) a route like \`/plant/<int:plant_id>\` used a number to say which plant to show. With a database, that number is the primary key: \`/task/2\` means "the row whose id is 2".

The rules of thumb:

- Give every table an \`id INTEGER PRIMARY KEY\`.
- Never use a person's name or a title as the primary key. Names repeat and change.`
    },
    {
      h: 'The foreign key: pointing at a row in another table',
      md: `Each task belongs to a user. How do we record that? We could type the user's name into every task. That goes wrong quickly: one row says \`Ada\`, another says \`ada\`, another says \`Ada L.\`, and if Ada changes her name, you must find and fix every task.

The better way is to keep the users in their **own table**, and let each task **point** at its user by number:

**users**

| id | name |
|---|---|
| 1 | Ada |
| 2 | Grace |

**tasks**

| id | title | done | user_id |
|---|---|---|---|
| 1 | Buy milk | 0 | 1 |
| 2 | Call Sam | 1 | 1 |
| 3 | Water plants | 0 | 2 |

The \`user_id\` column holds a number from \`users.id\`. Such a column is called a **[[foreign key|foreign key]]**: it holds the primary key of a row in **another** table. Reading the tables: "Buy milk" and "Call Sam" belong to Ada (user 1), and "Water plants" belongs to Grace (user 2).

This is called a **one-to-many** link: one user can have many tasks, and each task has one user. The name now lives in **one place**. To rename Ada, you change one row.

A foreign key can also be empty (written \`NULL\`, which means "no value"). A task that nobody owns yet would have \`NULL\` in \`user_id\`. And the database can be asked to **check** foreign keys: it will then refuse a task whose \`user_id\` does not match any user. You will see that happen in lesson 5.2.`
    },
    {
      h: 'SQLite, PostgreSQL, and MySQL',
      md: `"Database" names the idea. The program that does the work is a **database engine**, and there are many. Three you will hear about:

| | SQLite | PostgreSQL and MySQL |
|---|---|---|
| Where the data lives | In **one file**, such as \`todo.db\` | Managed by a **separate server program** that runs all the time |
| How you get it | Comes with Python (the \`sqlite3\` module) | You install and run a server, and create users with passwords |
| How your app connects | It opens the file | It connects over the network with a name and a password |
| A good fit for | Learning, small and medium sites, apps that run on one computer | Large sites, and apps that run on several computers at once |

**[[SQLite|sqlite]]** is the one you will use in this course, because there is nothing to install and nothing to configure. Your whole database is a file you can copy, like a document. It is also real: a great many apps use it.

The good news is that the language you will learn, SQL, is **almost the same** in all of them. The basics you learn on SQLite carry over, with small differences in the extras. Lesson [5.4](#/lesson/m5-4) also shows a tool that works with all of them.`
    },
    {
      h: 'SQL: the language of databases',
      md: `You talk to a database in **[[SQL|sql]]** (often said "sequel" or "S-Q-L"), the *Structured Query Language*. SQL is **not Python**. It is a small, separate language made only for asking databases things. Each request is a **statement**, and it ends with a semicolon (\`;\`). A request that asks a question is a **[[query]]**.

Read this statement slowly, one word at a time:

\`\`\`sql
SELECT title FROM tasks WHERE done = 0;
\`\`\`

- \`SELECT title\`: "show me the **title** column."
- \`FROM tasks\`: "from the **tasks** table."
- \`WHERE done = 0\`: "but only the rows where **done** equals 0."
- \`;\`: "that is the end of my request."

Put together: *"Show me the titles of the tasks that are not done."* It reads almost like English, which is on purpose.

A few facts that help from the start:

- **Text goes in single quotes** (\`'Ada'\`). **Numbers do not** (\`0\`).
- **Keywords can be written in capital letters or small ones.** Programmers capitalize them (\`SELECT\`, \`FROM\`) so they stand out from table and column names. It is a habit, not a rule.
- A single \`=\` means "equals" in SQL, not "assign". (SQLite also accepts \`==\`, but standard SQL does not, so write \`=\`.)

There are four everyday things you do with data, and each one has a SQL word. You may remember them as [[CRUD|crud]]:

| CRUD | Meaning | SQL word |
|---|---|---|
| **C**reate | add new data | \`INSERT\` |
| **R**ead | look at data | \`SELECT\` |
| **U**pdate | change data | \`UPDATE\` |
| **D**elete | remove data | \`DELETE\` |

Lesson [5.2](#/lesson/m5-2) teaches all four.`
    },
    {
      h: 'The road ahead in Module 5',
      md: `1. **This lesson (5.1):** the ideas.
2. **Lesson [5.2](#/lesson/m5-2):** write SQL yourself in a practice box.
3. **Lesson [5.3](#/lesson/m5-3):** run SQL from Python with the \`sqlite3\` module.
4. **Lesson [5.4](#/lesson/m5-4):** use Flask-SQLAlchemy, which lets a Flask app talk to a database using Python classes.
5. **Lesson [5.5](#/lesson/m5-5):** put it all together into create, read, update, and delete pages whose data is still there after a restart.

Below is your first look at SQL. You do not need to write any yet. Read it, run it, and change a number to see what happens.`
    }
  ],
  code: {
    lang: 'sql',
    run: true,
    setup: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0, user_id INTEGER REFERENCES users(id));
INSERT INTO users (id, name) VALUES (1, 'Ada'), (2, 'Grace');
INSERT INTO tasks (id, title, done, user_id) VALUES (1, 'Buy milk', 0, 1), (2, 'Call Sam', 1, 1), (3, 'Water plants', 0, 2);`,
    src: `SELECT * FROM tasks;

SELECT title FROM tasks WHERE done = 0;

SELECT * FROM users;`,
    notes: {
      1: ['Asks for **every column** (`*` means "all") of **every row** of the `tasks` table.', 'This is the quickest way to look at a whole table. The hidden sample data has already put three tasks in it.'],
      3: ['Asks for only the `title` column, and only for rows where `done` is `0`.', '`WHERE` filters the rows. The two tasks that are not done come back, and the finished one is left out.'],
      5: ['Asks for everything in the `users` table.', 'A database can hold many tables. This is the second one, and `tasks.user_id` points at its `id` column.']
    }
  },
  walkthrough: `Press **Run SQL** in the box below the example, and this is what happens, step by step:

1. SQLite creates a **brand-new, empty database** in your browser's memory. Every press of the button starts from empty, so nothing you do can break anything.
2. The **hidden sample data** runs first. It creates the \`users\` and \`tasks\` tables, and then adds two users and three tasks. (Open "Show the sample data that is loaded first" to read it.)
3. Your first statement, \`SELECT * FROM tasks;\`, runs. SQLite finds the \`tasks\` table, collects every row, and the practice box prints them as a text table, with the column names on top and \`(3 rows)\` at the bottom.
4. The second statement runs. SQLite looks at each task and keeps only those where \`done\` equals \`0\`: "Buy milk" and "Water plants". "Call Sam" has \`done = 1\`, so it is skipped. Only the \`title\` column is printed: \`(2 rows)\`.
5. The third statement prints the whole \`users\` table: \`(2 rows)\`.

Each result is separated by a blank line. Try changing \`0\` to \`1\` in the second statement, predict the answer, and run it again.`,
  output: `id | title        | done | user_id
---+--------------+------+--------
1  | Buy milk     | 0    | 1
2  | Call Sam     | 1    | 1
3  | Water plants | 0    | 2
(3 rows)

title
------------
Buy milk
Water plants
(2 rows)

id | name
---+------
1  | Ada
2  | Grace
(2 rows)`,
  mistakes: [
    {
      title: 'A typo in the table name (no such table)',
      md: 'The table is called `tasks`, with an **s**. SQLite does not guess what you meant. It looks for a table with exactly the name you wrote. (Imagine the `tasks` table from this lesson is already there.)',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT * FROM task;`
      },
      error: `sqlite3.OperationalError: no such table: task`,
      fix: 'The message names the table it could not find: `task`. Compare it with the real name. If you forget what the tables are called, this statement lists them: `SELECT name FROM sqlite_master WHERE type = \'table\';`.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT * FROM tasks;`
      }
    },
    {
      title: 'Asking for a column the table does not have (no such column)',
      md: 'The `tasks` table has a `title` column, but no `name` column. The `name` column belongs to the `users` table. Each table has its own list of columns.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT name FROM tasks;`
      },
      error: `sqlite3.OperationalError: no such column: name`,
      fix: 'Run `SELECT * FROM tasks;` to see which columns the table really has, then use one of those names. Here the column is `title`.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT title FROM tasks;`
      }
    },
    {
      title: 'Forgetting the semicolon',
      md: 'Every SQL statement ends with `;`. The practice box reads your SQL statement by statement, so a statement without its semicolon is never finished.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT * FROM tasks`
      },
      error: `sqlite3.OperationalError: incomplete input: is a semicolon (;) missing at the end of a statement?`,
      fix: 'Add `;` at the end of the statement. The message itself suggests this. When you write several statements, each one needs its own semicolon.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `SELECT * FROM tasks;`
      }
    },
    {
      title: 'Putting a whole list into one cell (no error, but a bad design)',
      md: 'This mistake is different: SQLite accepts it without complaint. The problem shows up later. A cell should hold **one** value. If you cram three tasks into one cell, you cannot mark one of them done, delete one, or search for one.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title) VALUES ('Buy milk, Call Sam, Water plants');`
      },
      error: `(no error: SQLite saves it as one row with one long title. Later you cannot mark "Call Sam" as done without touching the other two tasks.)`,
      fix: 'Use **one row per item**. Each task gets its own row, and its own `id`, so you can change or remove it alone. When one thing really has many parts (a user with many tasks), use a second table and a foreign key, as in this lesson.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title) VALUES ('Buy milk');
INSERT INTO tasks (title) VALUES ('Call Sam');
INSERT INTO tasks (title) VALUES ('Water plants');`
      }
    }
  ],
  project: {
    title: 'Design a pet shelter database',
    md: `A pet shelter wants to keep track of its animals and the people who have adopted them. You will **design on paper first**, then see the design run in the practice box. Designing first is how real projects start.

**Plan.** Answer these questions in order:

1. **What are the "things"?** Pets, and owners. Each kind of thing gets its **own table**: \`pets\` and \`owners\`.
2. **What facts does each thing have?** A pet has a name, a species (cat, dog, ...), and an age. An owner has a name. Each fact becomes a **column**.
3. **How do we point at one row?** Every table gets \`id INTEGER PRIMARY KEY\`.
4. **How are the things connected?** One owner can have many pets, so each pet row holds an \`owner_id\`: a **foreign key** that points at \`owners.id\`. A pet that nobody has adopted yet has an empty (\`NULL\`) \`owner_id\`.

On paper, the design looks like this:

\`\`\`text
owners                      pets
------                      ----
id    (primary key)         id        (primary key)
name  (required)            name      (required)
                            species   (required)
                            age
                            owner_id  (foreign key -> owners.id, may be empty)
\`\`\`

There are no files to save for this project. The practice box builds the whole database in memory each time. The next lesson explains every word of the SQL below, so for now **read it, run it, and compare it with the paper design**.

Below the code, **press Run SQL**, and then try these changes: add a fifth pet, give \`Bean\` the \`owner_id\` \`2\`, or add a third owner.`,
    code: {
      lang: 'sql',
      run: true,
      src: `CREATE TABLE owners (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE pets (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  species TEXT NOT NULL,
  age INTEGER,
  owner_id INTEGER REFERENCES owners(id)
);

INSERT INTO owners (name) VALUES ('Sam');
INSERT INTO owners (name) VALUES ('Priya');

INSERT INTO pets (name, species, age, owner_id) VALUES ('Miso', 'cat', 3, 1);
INSERT INTO pets (name, species, age, owner_id) VALUES ('Rex', 'dog', 5, 1);
INSERT INTO pets (name, species, age, owner_id) VALUES ('Pip', 'bird', 1, 2);
INSERT INTO pets (name, species, age) VALUES ('Bean', 'dog', 2);

SELECT * FROM pets;`,
      notes: {
        1: ['Creates a new table called `owners`.', '`CREATE TABLE` defines a table: its name, its columns, and their rules.'],
        2: ['A column called `id` that holds whole numbers and is the primary key.', 'SQLite fills in `id` itself (1, 2, 3, ...) when you do not give one.'],
        3: ['A column called `name` that holds text, and must not be empty.', '`NOT NULL` is a rule: a row without a name is refused.'],
        4: ['Closes the column list and ends the statement.', 'The `;` is required at the end of every statement.'],
        6: ['Creates a second table called `pets`.', 'A database holds many tables, one for each kind of thing.'],
        7: ['The primary key of `pets`.', 'Every pet gets its own number.'],
        8: ['The pet\'s name: text, required.', 'Same idea as for owners.'],
        9: ['The species: text, required.', 'This is what you will filter on in the exercise.'],
        10: ['The age: a whole number, and optional because there is no `NOT NULL`.', 'If you add a pet without an age, SQLite stores `NULL` (no value).'],
        11: ['The **foreign key**: a whole number that must match an `id` in the `owners` table.', '`REFERENCES owners(id)` says which table and column it points at. It may stay empty for a pet with no owner.'],
        12: ['Closes the column list and ends the statement.', 'Both tables now exist, and both are empty.'],
        14: ['Adds one row to `owners`. Only `name` is given, so SQLite chooses `id` 1.', '`INSERT INTO table (columns) VALUES (values)` adds a row. The order of the values matches the order of the columns.'],
        15: ['Adds a second owner, who gets `id` 2.', 'The text is in single quotes.'],
        17: ['Adds Miso the cat, age 3, owned by owner 1 (Sam).', 'The last value, `1`, is the foreign key. It points at the row of `owners` with `id` 1.'],
        18: ['Adds Rex the dog, age 5, also owned by Sam.', 'One owner can have many pets, which is the one-to-many link.'],
        19: ['Adds Pip the bird, age 1, owned by owner 2 (Priya).', 'Priya has the second owner id.'],
        20: ['Adds Bean the dog, age 2, with **no** owner.', '`owner_id` is left out of the column list, so it is `NULL`: Bean has not been adopted yet.'],
        22: ['Shows every column of every pet.', 'You should see four rows, with `NULL` in the `owner_id` of Bean.']
      }
    },
    output: `CREATE: done

CREATE: done

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

id | name | species | age | owner_id
---+------+---------+-----+---------
1  | Miso | cat     | 3   | 1
2  | Rex  | dog     | 5   | 1
3  | Pip  | bird    | 1   | 2
4  | Bean | dog     | 2   | NULL
(4 rows)`
  },
  exercise: {
    md: `The shelter database from the project has been loaded for you, with one more pet (so it now has five pets). Press **Show the sample data that is loaded first** to see how it was built.

Write **three queries**, one after another, using the pattern \`SELECT columns FROM table WHERE condition;\` from this lesson:

1. Show **every column** of **every row** of the \`pets\` table.
2. Show **only the \`name\` column** of the \`pets\` table.
3. Show the **\`name\` and \`age\`** of the pets whose **\`species\` is \`'cat'\`**. (Text goes in single quotes.)

Remember the semicolon after each statement.`,
    starter: {
      lang: 'sql',
      run: true,
      setup: `CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT NOT NULL, species TEXT NOT NULL, age INTEGER, owner_id INTEGER REFERENCES owners(id));
INSERT INTO owners (name) VALUES ('Sam'), ('Priya');
INSERT INTO pets (name, species, age, owner_id) VALUES ('Miso', 'cat', 3, 1), ('Rex', 'dog', 5, 1), ('Pip', 'bird', 1, 2), ('Luna', 'cat', 7, 2);
INSERT INTO pets (name, species, age) VALUES ('Bean', 'dog', 2);`,
      src: `-- 1. Every column of every pet

-- 2. Only the names of the pets

-- 3. The name and age of the cats
`
    },
    hints: [
      'Query 1 uses the star: `SELECT * FROM pets;`. The star means "all columns".',
      'Query 2 names one column instead of the star: `SELECT name FROM pets;`.',
      'Query 3 lists two columns separated by a comma, and filters with `WHERE`: `SELECT name, age FROM pets WHERE species = \'cat\';`. The single quotes around `cat` are required.'
    ],
    solution: {
      lang: 'sql',
      run: true,
      setup: `CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT NOT NULL, species TEXT NOT NULL, age INTEGER, owner_id INTEGER REFERENCES owners(id));
INSERT INTO owners (name) VALUES ('Sam'), ('Priya');
INSERT INTO pets (name, species, age, owner_id) VALUES ('Miso', 'cat', 3, 1), ('Rex', 'dog', 5, 1), ('Pip', 'bird', 1, 2), ('Luna', 'cat', 7, 2);
INSERT INTO pets (name, species, age) VALUES ('Bean', 'dog', 2);`,
      src: `SELECT * FROM pets;

SELECT name FROM pets;

SELECT name, age FROM pets WHERE species = 'cat';`
    },
    solutionMd: 'The three statements use the same pattern with small changes. `SELECT *` means every column, and naming columns (`name`, or `name, age`) keeps only those. `WHERE species = \'cat\'` keeps only rows where the species column equals the text `cat`, and the single quotes tell SQL that `cat` is text, not the name of a column.',
    output: `id | name | species | age | owner_id
---+------+---------+-----+---------
1  | Miso | cat     | 3   | 1
2  | Rex  | dog     | 5   | 1
3  | Pip  | bird    | 1   | 2
4  | Luna | cat     | 7   | 2
5  | Bean | dog     | 2   | NULL
(5 rows)

name
----
Miso
Rex
Pip
Luna
Bean
(5 rows)

name | age
-----+----
Miso | 3
Luna | 7
(2 rows)`
  },
  quiz: [
    {
      q: 'Your Flask guestbook stores its entries in a Python list called `ENTRIES`. You stop the app and start it again. What happens to the entries?',
      answer: 2,
      options: [
        ['They stay, because Python saves lists automatically', 'No. Python does not save anything on its own. A list lives in memory only while the program runs.'],
        ['They move into a database automatically', 'No. A database is something you set up and write code for. It is not created for you.'],
        ['They are gone, because the list lives in memory and is rebuilt empty at start-up', 'Yes. That is the problem a database solves: it keeps data safely outside the running program.'],
        ['They are saved in a file named after the app', 'No. Nothing is written to disk unless your code writes it.']
      ]
    },
    {
      q: 'In a table called `tasks` with the columns `id`, `title`, and `done`, what is one **row**?',
      answer: 1,
      options: [
        ['The `title` column, which holds all the titles', 'No. That is a **column**: one kind of fact, going down the table.'],
        ['One task: a single record with a value for `id`, for `title`, and for `done`', 'Yes. Rows go across the table, and each row is one record.'],
        ['The whole `tasks` table', 'No. The whole thing is the **table**. It is made of many rows.'],
        ['The name of the database', 'No. A row is a piece of a table, not a name.']
      ]
    },
    {
      q: 'What is a **primary key** for?',
      answer: 0,
      options: [
        ['It identifies exactly one row, because its value is different in every row', 'Yes. That is why tables usually have `id INTEGER PRIMARY KEY`, and why a URL like `/task/2` can name one task.'],
        ['It is a password that protects the database', 'No. A primary key has nothing to do with security. It is only an identifier.'],
        ['It lists all the columns of a table', 'No. The column names are part of the table definition. A primary key is one column.'],
        ['It points at a row in another table', 'No. That is a **foreign key**. A primary key identifies a row in its own table.']
      ]
    },
    {
      q: 'The `tasks` table has a column `user_id` that holds numbers from the `id` column of the `users` table. What is `user_id`?',
      answer: 3,
      options: [
        ['A primary key of the `tasks` table', 'No. The primary key of `tasks` is `id`. `user_id` repeats: many tasks can belong to one user.'],
        ['A copy of the user\'s name', 'No. It stores the user\'s **number**. The name is stored once, in the `users` table.'],
        ['A constraint that makes values unique', 'No. A user can own many tasks, so the same `user_id` appears in many rows.'],
        ['A foreign key that points at a row of the `users` table', 'Yes. It links each task to its user, so the user\'s details are stored in only one place.']
      ]
    },
    {
      q: 'Which sentence about SQLite is true?',
      answer: 1,
      options: [
        ['It needs a separate server program, like PostgreSQL', 'No. That describes PostgreSQL and MySQL. SQLite needs no server.'],
        ['It keeps the whole database in one file, and it comes with Python as the `sqlite3` module', 'Yes. That is why it is a good first database: nothing to install, and the database file can be copied like a document.'],
        ['It uses a different language from the other databases, so SQL knowledge does not carry over', 'No. The basics of SQL are almost the same in all of them.'],
        ['It can only be used for practice and never for real apps', 'No. Many real apps use SQLite. Very large sites often choose a server database instead.']
      ]
    }
  ],
  recap: [
    'A Python list lives in memory and is wiped when the app stops. A **database** keeps data safely, lets you search it, and enforces rules.',
    'A database holds **tables**. Each table has **columns** (the kinds of facts, with a name and a type) and **rows** (one **record** each).',
    'A **primary key** (usually `id INTEGER PRIMARY KEY`) identifies exactly one row. A **foreign key** (such as `user_id`) holds the primary key of a row in another table.',
    '**SQLite** keeps everything in one file and comes with Python. **PostgreSQL** and **MySQL** are server programs for bigger sites. The basics of SQL are almost the same in all of them.',
    '**SQL** is a separate language: `SELECT title FROM tasks WHERE done = 0;` means "show the titles of the tasks that are not done". Its four everyday verbs are `INSERT`, `SELECT`, `UPDATE`, and `DELETE`, which match **CRUD**.'
  ]
};
