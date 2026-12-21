/* Module 5, lesson 2: SQLite and basic SQL. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m5-2'] = {
  id: 'm5-2',
  minutes: 45,
  goal: [
    'create a [[table]] with `CREATE TABLE`, choosing column types and rules such as `PRIMARY KEY`, `NOT NULL`, `DEFAULT`, and `UNIQUE`',
    'add rows with `INSERT` and read them back with `SELECT`, using `WHERE`, `ORDER BY`, and `LIMIT`',
    'change rows with `UPDATE` and remove rows with `DELETE`, and explain why forgetting `WHERE` is dangerous',
    'combine two tables with a basic `JOIN` that follows a [[foreign key]]',
    'read the real error messages that SQLite gives, and fix the mistake behind each one'
  ],
  analogy: {
    icon: '📝',
    md: `Think of ordering at a counter where the clerk only accepts **order slips** written in a fixed pattern.

- "Add this card to the drawer" is an **INSERT** slip.
- "Bring me these cards" is a **SELECT** slip. You can add conditions: "only the ones that are not done", "sorted by title", "no more than three".
- "Change what is written on this card" is an **UPDATE** slip.
- "Throw this card away" is a **DELETE** slip.

The clerk follows the slip **exactly**. If the slip says "throw away the cards", with no condition at all, the clerk throws away **every** card in the drawer and does not ask whether you are sure. That is why one small word, \`WHERE\`, matters so much, and why you will practice it here, in a safe box that starts fresh every time.`
  },
  explain: `In lesson [5.1](#/lesson/m5-1) you read SQL. Now you write it. Every example on this page runs in a **real SQLite database inside your browser**, so you can change anything and nothing can break.

### How the practice box works

- **Every press of Run SQL starts from an empty database.** Tables you made last time are gone. So a script that uses a table must also create it, or the lesson's hidden sample data must create it.
- Your statements run **from top to bottom**, one after another. Each statement ends with \`;\`.
- A **SELECT** prints a small text table with the column names on top and the number of rows at the bottom. \`INSERT\`, \`UPDATE\`, and \`DELETE\` print how many rows they changed. \`CREATE TABLE\` prints \`CREATE: done\`.
- Text after \`--\` on a line is a **comment**. SQL ignores it, so you can write notes to yourself.
- SQL **keywords** and the names of tables and columns do not care about capital letters: \`select * from TASKS;\` works. By habit, programmers capitalize the keywords.
- If a statement fails, the run **stops** there. The results of the statements before it are still shown, and the error message appears at the end. Errors are clues, not failures.

### The table used on this page

Most examples use a \`tasks\` table with three columns, and after the first five \`INSERT\` statements of the main example it holds these rows:

| id | title | done |
|---|---|---|
| 1 | Buy milk | 0 |
| 2 | Call Sam | 1 |
| 3 | Water plants | 0 |
| 4 | Read chapter 5 | 1 |
| 5 | Write report | 0 |

Remember: \`done\` is \`0\` for "not done" and \`1\` for "done". The main example further down creates this table and then reads, changes, and deletes rows. The sections in between explain each statement first.`,
  sections: [
    {
      h: 'CREATE TABLE: building a table',
      md: `Before you can store anything, you tell the database what a table looks like. This is the **[[schema|schema]]** of your data: the table name, its columns, and their rules.

\`\`\`sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  done INTEGER DEFAULT 0
);
\`\`\`

- \`CREATE TABLE tasks\` names the new table.
- Between the parentheses is a **list of columns separated by commas**. There is **no comma after the last column**.
- Each column is written as \`name TYPE rules\`.

**Types** you need now:

| Type | Holds | Example |
|---|---|---|
| \`INTEGER\` | whole numbers | \`42\`, \`0\`, \`-7\` |
| \`TEXT\` | text | \`'Buy milk'\` |
| \`REAL\` | numbers with decimals | \`3.5\` |

**Rules** (each one is a [[constraint]]), written after the type:

| Rule | Meaning |
|---|---|
| \`PRIMARY KEY\` | the value identifies the row and is different in every row. With \`INTEGER PRIMARY KEY\`, SQLite fills it in for you. |
| \`NOT NULL\` | a value is required. A row with no value here is refused. |
| \`DEFAULT 0\` | if you do not give a value, use this one. |
| \`UNIQUE\` | no two rows may have the same value in this column. |

:::note Running CREATE TABLE twice
A table can only be created once. A second \`CREATE TABLE tasks ...\` fails with \`table tasks already exists\`. Writing \`CREATE TABLE IF NOT EXISTS tasks ...\` means "create it only if it is not there yet", and does nothing when it is. You will use that form in lesson [5.3](#/lesson/m5-3), where the database lives in a file that survives between runs. In the practice box every run starts empty, so you will not need it here.
:::`
    },
    {
      h: 'INSERT: adding rows',
      md: `\`INSERT\` adds one row. You list the columns you are filling in, and then the values, **in the same order**:

\`\`\`sql
INSERT INTO tasks (title) VALUES ('Buy milk');
INSERT INTO tasks (title, done) VALUES ('Call Sam', 1);
\`\`\`

- The first statement gives only \`title\`. The other columns get their automatic values: \`id\` becomes the next number, and \`done\` becomes its \`DEFAULT\`, which is \`0\`.
- The second statement gives \`title\` and \`done\`, so \`done\` is \`1\`.
- **Text goes in single quotes**, numbers do not.

Both print \`INSERT: 1 row changed\`. You can also add several rows in one statement by separating the groups of values with commas:

\`\`\`sql
INSERT INTO tasks (title) VALUES ('Water plants'), ('Write report');
\`\`\`

That prints \`INSERT: 2 rows changed\`.`
    },
    {
      h: 'SELECT: reading rows',
      md: `\`SELECT\` is the statement you will use most. It never changes anything. It only looks.

\`\`\`sql
SELECT title, done FROM tasks;
\`\`\`

- After \`SELECT\` come the **columns** you want, separated by commas. A star (\`*\`) means **all columns**.
- After \`FROM\` comes the **table**.

Run on the five rows above, it prints:

\`\`\`text
title          | done
---------------+-----
Buy milk       | 0
Call Sam       | 1
Water plants   | 0
Read chapter 5 | 1
Write report   | 0
(5 rows)
\`\`\`

### WHERE: keep only some rows

\`WHERE\` adds a **condition**. A row is kept only if the condition is true for it.

| Written | Meaning |
|---|---|
| \`done = 1\` | equal to (one \`=\`, not two) |
| \`title <> 'Buy milk'\` | not equal to (\`!=\` also works) |
| \`id >= 4\` | greater than or equal to. Also \`<\`, \`>\`, \`<=\` |
| \`done = 0 AND id > 2\` | **both** conditions must be true |
| \`done = 1 OR id = 1\` | **at least one** must be true |
| \`NOT done = 1\` | the condition must be false |
| \`title LIKE 'W%'\` | text pattern: \`%\` stands for "any characters". This matches titles that start with W. |
| \`id IN (1, 3)\` | the value is one of the list |
| \`rating IS NULL\` | the value is empty (see below) |

Two examples on the five rows:

\`\`\`sql
SELECT * FROM tasks WHERE done = 0 AND title LIKE 'W%';
\`\`\`

\`\`\`text
id | title        | done
---+--------------+-----
3  | Water plants | 0
5  | Write report | 0
(2 rows)
\`\`\`

\`\`\`sql
SELECT * FROM tasks WHERE id >= 4;
\`\`\`

\`\`\`text
id | title          | done
---+----------------+-----
4  | Read chapter 5 | 1
5  | Write report   | 0
(2 rows)
\`\`\`

:::note Capital letters and text
Comparing text with \`=\` **does** care about capital letters: \`title = 'buy milk'\` finds nothing, because the title is stored as \`Buy milk\`. \`LIKE\` ignores the difference between capital and small English letters.
:::

:::warn NULL is not equal to anything
\`NULL\` means "no value". It is not zero and it is not an empty text. **\`WHERE rating = NULL\` never matches any row**, even rows whose rating is empty, and it gives no error. Write \`WHERE rating IS NULL\` (or \`IS NOT NULL\`) instead. The project at the end of this lesson uses it.
:::

### ORDER BY, LIMIT, and counting

- \`ORDER BY title\` sorts the result by a column, from smallest to largest (A to Z, or 1 to 9). Add \`DESC\` for the opposite order. **Without \`ORDER BY\`, the database does not promise any particular order.**
- \`LIMIT 2\` keeps only the first two rows of the result.
- \`COUNT(*)\` is a different kind of answer: not the rows, but **how many** there are.

\`\`\`sql
SELECT * FROM tasks ORDER BY title DESC LIMIT 2;
\`\`\`

\`\`\`text
id | title        | done
---+--------------+-----
5  | Write report | 0
3  | Water plants | 0
(2 rows)
\`\`\`

\`\`\`sql
SELECT COUNT(*) AS open_tasks FROM tasks WHERE done = 0;
\`\`\`

\`\`\`text
open_tasks
----------
3
(1 row)
\`\`\`

\`AS open_tasks\` gives the answer column a name of your choice. Without it, the column would be called \`COUNT(*)\`. The clauses always come in the same order: \`SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT ...\`.`
    },
    {
      h: 'UPDATE: changing rows',
      md: `\`UPDATE\` changes values in rows that already exist:

\`\`\`sql
UPDATE tasks SET done = 1 WHERE id = 1;
\`\`\`

- \`UPDATE tasks\` names the table.
- \`SET done = 1\` says which column gets which new value. To change two columns, separate them with a comma: \`SET title = 'Buy oat milk', done = 1\`.
- \`WHERE id = 1\` says **which rows**. Using the primary key is the safest way to name exactly one row.

The result is \`UPDATE: 1 row changed\`. If the \`WHERE\` condition matches nothing, you get \`UPDATE: 0 rows changed\`. That is **not** an error. It only means no row matched, so check your condition.`
    },
    {
      h: 'DELETE: removing rows',
      md: `\`DELETE\` removes rows:

\`\`\`sql
DELETE FROM tasks WHERE id = 2;
\`\`\`

The result is \`DELETE: 1 row changed\`.

:::warn Without WHERE, every row is affected
\`DELETE FROM tasks;\` has no condition, so it deletes **every row** of the table. \`UPDATE tasks SET done = 1;\` with no \`WHERE\` changes **every row**. SQL does not ask "are you sure?". Once the change is committed (lesson 5.3), there is no undo button.

A good habit: before you run an \`UPDATE\` or \`DELETE\`, write the same \`WHERE\` in a \`SELECT\` first, such as \`SELECT * FROM tasks WHERE done = 1;\`. Check that those are exactly the rows you mean to change. Then replace \`SELECT *\` with \`DELETE\`, and keep the \`WHERE\` part exactly as it was.
:::`
    },
    {
      h: 'JOIN: using two tables at once',
      md: `In lesson 5.1 you learned to split data into tables and link them with a foreign key. A **[[join|join]]** puts them back together **in a result**, without changing the tables. The project below has two tables: \`authors\` and \`books\`, where \`books.author_id\` is a foreign key that points at \`authors.id\`.

\`\`\`sql
SELECT books.title, authors.name
FROM books
JOIN authors ON books.author_id = authors.id;
\`\`\`

- \`books.title\` means "the \`title\` column **of the \`books\` table**". Writing the table name first removes any doubt about which table a column belongs to.
- \`FROM books JOIN authors\` says "take rows from both tables".
- \`ON books.author_id = authors.id\` is the matching rule: **pair** each book with the author whose \`id\` equals the book's \`author_id\`.

The result has one row per book, with the author's name next to it, and the name is stored in only one place. It looks like this, using the project data:

\`\`\`text
title                | name
---------------------+------------------
Frankenstein         | Mary Shelley
The Hobbit           | J. R. R. Tolkien
A Wizard of Earthsea | Ursula K. Le Guin
The Dispossessed     | Ursula K. Le Guin
(4 rows)
\`\`\`

A foreign key can also be **checked**. The practice box turns checking on, so a book whose \`author_id\` matches no author is refused with \`sqlite3.IntegrityError: FOREIGN KEY constraint failed\`. SQLite itself leaves the checking off until your program asks for it. Lesson 5.3 shows how.`
    }
  ],
  code: {
    lang: 'sql',
    run: true,
    src: `CREATE TABLE tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  done INTEGER DEFAULT 0
);

INSERT INTO tasks (title) VALUES ('Buy milk');
INSERT INTO tasks (title, done) VALUES ('Call Sam', 1);
INSERT INTO tasks (title) VALUES ('Water plants');
INSERT INTO tasks (title, done) VALUES ('Read chapter 5', 1);
INSERT INTO tasks (title) VALUES ('Write report');

SELECT * FROM tasks;

SELECT title FROM tasks WHERE done = 0 ORDER BY title;

UPDATE tasks SET done = 1 WHERE title = 'Buy milk';

DELETE FROM tasks WHERE title = 'Call Sam';

SELECT id, title, done FROM tasks;`,
    notes: {
      1: ['Starts creating a table called `tasks`.', 'Every run starts with an empty database, so the table must be created first.'],
      2: ['A column `id` for whole numbers, and the primary key.', 'SQLite chooses the numbers 1, 2, 3, ... for you.'],
      3: ['A column `title` for text, which is required.', '`NOT NULL` makes SQLite refuse a task without a title.'],
      4: ['A column `done` for whole numbers. If no value is given, it is `0`.', '`DEFAULT 0` means "not done" unless we say otherwise. This is the last column, so there is no comma.'],
      5: ['Closes the column list and ends the statement.', 'The `;` is required.'],
      7: ['Adds a task and gives only the title.', '`id` becomes 1 and `done` becomes its default, `0`.'],
      8: ['Adds a task with a title **and** a `done` value.', 'This task starts as done.'],
      9: ['Adds "Water plants" (not done).', 'It gets `id` 3.'],
      10: ['Adds "Read chapter 5" as done.', 'It gets `id` 4.'],
      11: ['Adds "Write report" (not done).', 'It gets `id` 5. The table now has five rows.'],
      13: ['Reads every column of every row.', 'This is how you check what is in a table. It prints `(5 rows)`.'],
      15: ['Reads only the titles of tasks that are not done, sorted from A to Z.', '`WHERE` filters the rows and `ORDER BY` sorts what is left. Three tasks match.'],
      17: ['Changes the `done` column to `1` in the row whose title is "Buy milk".', '`WHERE` names the row. It prints `UPDATE: 1 row changed`.'],
      19: ['Deletes the row whose title is "Call Sam".', '`WHERE` names the row. Without it, **every** row would go. It prints `DELETE: 1 row changed`.'],
      21: ['Reads three columns of every remaining row.', 'You should see four rows: "Call Sam" is gone, and "Buy milk" now has `done` equal to 1.']
    }
  },
  walkthrough: `Press **Run SQL** in the box and SQLite runs the script from top to bottom. Here is the trace:

1. A new, empty database is created in memory.
2. \`CREATE TABLE tasks (...)\` makes the table with its three columns. The box prints \`CREATE: done\`.
3. The five \`INSERT\` statements each add one row. Each prints \`INSERT: 1 row changed\`. The ids are 1 to 5, and \`done\` is 0 wherever no value was given.
4. \`SELECT * FROM tasks;\` prints all five rows: \`(5 rows)\`.
5. \`SELECT title FROM tasks WHERE done = 0 ORDER BY title;\` keeps the rows with \`done = 0\` (Buy milk, Water plants, Write report), sorts them by title, and prints \`(3 rows)\`.
6. \`UPDATE ... WHERE title = 'Buy milk';\` finds one matching row and sets its \`done\` to 1: \`UPDATE: 1 row changed\`.
7. \`DELETE ... WHERE title = 'Call Sam';\` finds one matching row and removes it: \`DELETE: 1 row changed\`.
8. The last \`SELECT\` shows what is left: four rows. Buy milk now has \`done\` equal to 1, and Call Sam is gone.
9. The database is thrown away when the run ends. Nothing is saved between runs. Saving to a file comes in lesson [5.3](#/lesson/m5-3).

Try it: change \`'Call Sam'\` to \`'Nobody'\` and run again. The \`DELETE\` now matches no row and prints \`DELETE: 0 rows changed\`, with no error.`,
  output: `CREATE: done

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

id | title          | done
---+----------------+-----
1  | Buy milk       | 0
2  | Call Sam       | 1
3  | Water plants   | 0
4  | Read chapter 5 | 1
5  | Write report   | 0
(5 rows)

title
------------
Buy milk
Water plants
Write report
(3 rows)

UPDATE: 1 row changed

DELETE: 1 row changed

id | title          | done
---+----------------+-----
1  | Buy milk       | 1
3  | Water plants   | 0
4  | Read chapter 5 | 1
5  | Write report   | 0
(4 rows)`,
  mistakes: [
    {
      title: 'A missing semicolon between two statements (syntax error)',
      md: 'When the first statement has no `;`, SQLite does not know where it ends. It reads the next statement as part of it. The error points at the first word it could not understand. (Imagine the `tasks` table from this lesson is already there.)',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);
INSERT INTO tasks (title) VALUES ('Buy milk');`,
        src: `SELECT * FROM tasks
SELECT title FROM tasks;`
      },
      error: `sqlite3.OperationalError: near "SELECT": syntax error`,
      fix: 'Read the word in quotes: `near "SELECT"` means "the trouble starts at this word", and the missing `;` is usually right **before** it. Add the semicolon at the end of the previous statement. If the **last** statement of a script has no semicolon, the practice box says `incomplete input: is a semicolon (;) missing at the end of a statement?`.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);
INSERT INTO tasks (title) VALUES ('Buy milk');`,
        src: `SELECT * FROM tasks;
SELECT title FROM tasks;`
      }
    },
    {
      title: 'Using a table that was never created (no such table)',
      md: 'Every run of the practice box starts with an **empty** database. A script that uses `tasks` without creating it first has no table to work with.',
      code: {
        lang: 'sql',
        src: `INSERT INTO tasks (title) VALUES ('Buy milk');`
      },
      error: `sqlite3.OperationalError: no such table: tasks`,
      fix: 'Put the `CREATE TABLE` statement **above** the `INSERT` in the same script. The same message also appears for a typo in the table name, so compare the name in the message with the name you meant.',
      fixed: {
        lang: 'sql',
        run: true,
        src: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);
INSERT INTO tasks (title) VALUES ('Buy milk');`
      }
    },
    {
      title: 'Naming a column that does not exist (no column named)',
      md: 'The `tasks` table has `title`, not `name`. For an `INSERT`, SQLite words the message a little differently from a `SELECT`, but the cause is the same.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (name) VALUES ('Buy milk');`
      },
      error: `sqlite3.OperationalError: table tasks has no column named name`,
      fix: 'Use a column name that exists in the table: `title`. When you are not sure, run `SELECT * FROM tasks;` and read the column names on top of the result. A `SELECT` or `WHERE` with a wrong name says `no such column: name`.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title) VALUES ('Buy milk');`
      }
    },
    {
      title: 'Leaving out a required value (NOT NULL constraint failed)',
      md: 'The `title` column was created with `NOT NULL`, so every row must have a title. This statement fills in only `done`.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (done) VALUES (1);`
      },
      error: `sqlite3.IntegrityError: NOT NULL constraint failed: tasks.title`,
      fix: 'The message names the table and the column: `tasks.title`. Add a value for that column. This is the database doing its job: it refuses a row that breaks a rule, so bad data never gets in.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title, done) VALUES ('Buy milk', 1);`
      }
    },
    {
      title: 'Adding the same value twice to a UNIQUE column (UNIQUE constraint failed)',
      md: 'The `email` column is `UNIQUE`, so no two rows can share an address. The second `INSERT` repeats the first one.',
      code: {
        lang: 'sql',
        src: `CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE);

INSERT INTO users (email) VALUES ('ada@example.com');
INSERT INTO users (email) VALUES ('ada@example.com');`
      },
      error: `sqlite3.IntegrityError: UNIQUE constraint failed: users.email`,
      fix: 'The earlier statements did run (the first `INSERT` is saved), and the failing one is refused. Decide what you want: a different value, or to update the existing row instead of adding a new one. In a web app you would catch this error and tell the visitor "that email is already registered".',
      fixed: {
        lang: 'sql',
        run: true,
        src: `CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE);

INSERT INTO users (email) VALUES ('ada@example.com');
INSERT INTO users (email) VALUES ('grace@example.com');`
      }
    },
    {
      title: 'An apostrophe inside text, and double quotes around text (quote mix-ups)',
      md: 'Text goes in **single quotes**. If the text itself contains an apostrophe, SQL thinks the text ends there, and the rest of the line makes no sense. The box then never sees the end of the statement.',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title) VALUES ('It's done');`
      },
      error: `sqlite3.OperationalError: incomplete input: is a semicolon (;) missing at the end of a statement?`,
      fix: 'Write the apostrophe **twice** inside the text: `\'It\'\'s done\'`. SQL reads the pair as one apostrophe. (In a plain `sqlite3` call from Python, the message is different, `near "s": syntax error`, but the cause is the same.) Also avoid **double** quotes around text. Standard SQL uses double quotes for the names of tables and columns, and some builds of SQLite quietly accept `"Buy milk"` as text when no such column exists. That can hide a mistake, so use single quotes for text every time.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);`,
        src: `INSERT INTO tasks (title) VALUES ('It''s done');
SELECT title FROM tasks;`
      }
    },
    {
      title: 'Forgetting WHERE on DELETE or UPDATE (no error, every row changes)',
      md: 'This is the most expensive mistake in SQL, because **SQLite does not complain**. Without `WHERE`, the statement applies to every row. (Imagine the five tasks of this lesson are in the table.)',
      code: {
        lang: 'sql',
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);
INSERT INTO tasks (title) VALUES ('Buy milk'), ('Call Sam'), ('Water plants'), ('Read chapter 5'), ('Write report');`,
        src: `DELETE FROM tasks;`
      },
      error: `(no error: the box prints  DELETE: 5 rows changed  and the table is now empty. Look at that number: you meant to delete one row.)`,
      fix: 'Add a `WHERE` that names the row, preferably by its primary key: `DELETE FROM tasks WHERE id = 2;`. Get into the habit of reading the "rows changed" number after every `UPDATE` and `DELETE`. If it is bigger than you expected, something is wrong.',
      fixed: {
        lang: 'sql',
        run: true,
        setup: `CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER DEFAULT 0);
INSERT INTO tasks (title) VALUES ('Buy milk'), ('Call Sam'), ('Water plants'), ('Read chapter 5'), ('Write report');`,
        src: `DELETE FROM tasks WHERE id = 2;`
      }
    }
  ],
  project: {
    title: 'A reading list in SQL',
    md: `Build the database for a **reading list**: who wrote each book, how many pages it has, whether you have read it, and what you thought of it. It uses everything from this lesson, including a foreign key and a join.

**Plan.**

1. Two tables: \`authors\` (an author can write many books) and \`books\`, which points at its author with the foreign key \`author_id\`.
2. \`authors.name\` is \`UNIQUE\`, so the same author is never stored twice.
3. \`books.status\` is \`NOT NULL\` with the \`DEFAULT\` \`'to read'\`, so a new book starts on the "to read" shelf unless you say otherwise.
4. \`books.rating\` is allowed to be empty (\`NULL\`): a book you have not finished has no rating.
5. The script then reads, changes, and deletes, so you can practice every statement.

The page counts are made up for practice.

\`\`\`text
reading-list/
└── reading.sql        <- the whole script, saved as a text file
\`\`\`

The project is one file of SQL. You do not need to save it to run it: the practice box below the code runs it for you. In lesson [5.3](#/lesson/m5-3) you will run SQL from Python on your own computer.

**Try this.** Run it, then change the ratings, add a book, or change the \`DELETE\` condition. Predict the result before you press **Run SQL**.`,
    code: {
      lang: 'sql',
      run: true,
      file: 'reading.sql',
      src: `CREATE TABLE authors (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author_id INTEGER NOT NULL REFERENCES authors(id),
  pages INTEGER,
  status TEXT NOT NULL DEFAULT 'to read',
  rating INTEGER
);

INSERT INTO authors (name) VALUES ('Mary Shelley'), ('J. R. R. Tolkien'), ('Ursula K. Le Guin');

INSERT INTO books (title, author_id, pages, status, rating) VALUES ('Frankenstein', 1, 280, 'finished', 5);
INSERT INTO books (title, author_id, pages, status, rating) VALUES ('The Hobbit', 2, 310, 'finished', 4);
INSERT INTO books (title, author_id, pages, status) VALUES ('A Wizard of Earthsea', 3, 183, 'reading');
INSERT INTO books (title, author_id, pages) VALUES ('The Dispossessed', 3, 387);

SELECT books.title, authors.name FROM books JOIN authors ON books.author_id = authors.id;

SELECT title, status FROM books WHERE rating IS NULL ORDER BY title;

UPDATE books SET status = 'finished', rating = 5 WHERE title = 'A Wizard of Earthsea';

DELETE FROM books WHERE status = 'to read';

SELECT title, pages, status, rating FROM books ORDER BY rating DESC, title;

SELECT COUNT(*) AS books_left FROM books;`,
      notes: {
        1: ['Creates the `authors` table.', 'Authors get their own table, so each name is stored once.'],
        2: ['The primary key.', 'SQLite numbers the authors 1, 2, 3.'],
        3: ['The author\'s name: text, required, and **unique**.', '`NOT NULL UNIQUE` means two rules on one column: a value must be given, and no two authors share it.'],
        4: ['Ends the statement.', 'The `;` is required.'],
        6: ['Creates the `books` table.', 'Each book is one row.'],
        7: ['The primary key of `books`.', 'Each book gets its own number.'],
        8: ['The title: text, required.', 'Every book must have a title.'],
        9: ['The **foreign key** to the author: a whole number that is required and must match an `id` in `authors`.', '`REFERENCES authors(id)` names the table and column it points at. `NOT NULL` means that no book may be without an author.'],
        10: ['The page count: a whole number, optional.', 'No rules, so it may stay empty.'],
        11: ['The status, as text. It is required, and `\'to read\'` is used when none is given.', '`DEFAULT` with text needs single quotes too.'],
        12: ['The rating: a whole number, optional.', 'No `NOT NULL`, so a book without a rating has `NULL` here.'],
        13: ['Closes the column list and ends the statement.', 'Both tables now exist.'],
        15: ['Adds three authors in one statement.', 'They get ids 1, 2 and 3 in order. The output says `INSERT: 3 rows changed`.'],
        17: ['Adds Frankenstein by author 1 (Mary Shelley), finished, rated 5.', 'All five columns after `id` are given.'],
        18: ['Adds The Hobbit by author 2 (Tolkien), finished, rated 4.', 'Same shape.'],
        19: ['Adds A Wizard of Earthsea by author 3, with the status "reading" and no rating.', '`rating` is left out, so it is `NULL`.'],
        20: ['Adds The Dispossessed by author 3, with no status and no rating.', '`status` is left out, so the `DEFAULT` gives it `\'to read\'`.'],
        22: ['A **join**: each book next to the name of its author.', '`ON books.author_id = authors.id` pairs a book with the author whose `id` matches its `author_id`.'],
        24: ['The books that have no rating, sorted by title.', '`IS NULL` is the correct test for "empty". `= NULL` would find nothing.'],
        26: ['Updates one book: marks it finished and rates it 5.', '`SET` changes two columns at once, and `WHERE` limits the change to one title.'],
        28: ['Deletes every book still on the "to read" shelf.', 'The `WHERE` matters: without it every book would go. Here it removes The Dispossessed.'],
        30: ['Shows the remaining books, highest rating first.', '`ORDER BY rating DESC, title` sorts by rating, and uses the title to order books with the same rating.'],
        32: ['Counts the remaining books and names the column `books_left`.', '`COUNT(*)` gives a number, not rows.']
      }
    },
    output: `CREATE: done

CREATE: done

INSERT: 3 rows changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

INSERT: 1 row changed

title                | name
---------------------+------------------
Frankenstein         | Mary Shelley
The Hobbit           | J. R. R. Tolkien
A Wizard of Earthsea | Ursula K. Le Guin
The Dispossessed     | Ursula K. Le Guin
(4 rows)

title                | status
---------------------+--------
A Wizard of Earthsea | reading
The Dispossessed     | to read
(2 rows)

UPDATE: 1 row changed

DELETE: 1 row changed

title                | pages | status   | rating
---------------------+-------+----------+-------
A Wizard of Earthsea | 183   | finished | 5
Frankenstein         | 280   | finished | 5
The Hobbit           | 310   | finished | 4
(3 rows)

books_left
----------
3
(1 row)`
  },
  exercise: {
    md: `A small **movies** table has been loaded for you (open **Show the sample data that is loaded first** to see its columns). Write the statements for the five jobs below, in this order, in the box:

1. **Add** the movie \`'Spirited Away'\`, released in \`2001\`. Give only \`title\` and \`year\`.
2. **Show** the \`title\` and \`year\` of the movies that have **not** been watched (\`watched = 0\`), **newest first**, and **only the first two**.
3. **Mark** the movie \`Casablanca\` as watched, with the rating \`5\`. Use its \`id\`, which is \`2\`.
4. **Delete** every movie released **before 1930**.
5. **Show** every column of every movie, ordered by year, from the oldest.

Remember a semicolon after each statement, and a \`WHERE\` on the \`UPDATE\` and the \`DELETE\`.`,
    starter: {
      lang: 'sql',
      run: true,
      setup: `CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER, watched INTEGER DEFAULT 0, rating INTEGER);
INSERT INTO movies (title, year, watched, rating) VALUES ('Metropolis', 1927, 1, 4), ('Casablanca', 1942, 0, NULL), ('My Neighbor Totoro', 1988, 1, 5), ('Parasite', 2019, 0, NULL), ('Arrival', 2016, 0, NULL);`,
      src: `-- 1. Add Spirited Away (2001)

-- 2. The two newest movies that are not watched yet (title and year)

-- 3. Mark Casablanca (id 2) as watched with rating 5

-- 4. Delete the movies released before 1930

-- 5. Show every movie, oldest first
`
    },
    hints: [
      'Job 1 follows the pattern `INSERT INTO movies (title, year) VALUES (...);`. Put the title in single quotes and leave the year as a plain number.',
      'Job 2: `SELECT title, year FROM movies WHERE watched = 0 ORDER BY year DESC LIMIT 2;`. `DESC` puts the newest year first, and `LIMIT 2` keeps two rows.',
      'Job 3: `UPDATE movies SET watched = 1, rating = 5 WHERE id = 2;`. Two columns are changed, separated by a comma.',
      'Job 4: `DELETE FROM movies WHERE year < 1930;`. Check the number after "rows changed": it should be 1.',
      'Job 5: `SELECT * FROM movies ORDER BY year;`. Without `DESC`, sorting goes from smallest to largest.'
    ],
    solution: {
      lang: 'sql',
      run: true,
      setup: `CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER, watched INTEGER DEFAULT 0, rating INTEGER);
INSERT INTO movies (title, year, watched, rating) VALUES ('Metropolis', 1927, 1, 4), ('Casablanca', 1942, 0, NULL), ('My Neighbor Totoro', 1988, 1, 5), ('Parasite', 2019, 0, NULL), ('Arrival', 2016, 0, NULL);`,
      src: `INSERT INTO movies (title, year) VALUES ('Spirited Away', 2001);

SELECT title, year FROM movies WHERE watched = 0 ORDER BY year DESC LIMIT 2;

UPDATE movies SET watched = 1, rating = 5 WHERE id = 2;

DELETE FROM movies WHERE year < 1930;

SELECT * FROM movies ORDER BY year;`
    },
    solutionMd: 'Each job uses one statement from the lesson. The `INSERT` lists the two columns it fills in, so `watched` takes its default `0`. The `SELECT` combines `WHERE`, `ORDER BY ... DESC`, and `LIMIT`, always in that order. The `UPDATE` and the `DELETE` both have a `WHERE`, so only the intended rows change: the box prints `UPDATE: 1 row changed` and `DELETE: 1 row changed`. If either said a bigger number, the condition would be wrong.',
    output: `INSERT: 1 row changed

title    | year
---------+-----
Parasite | 2019
Arrival  | 2016
(2 rows)

UPDATE: 1 row changed

DELETE: 1 row changed

id | title              | year | watched | rating
---+--------------------+------+---------+-------
2  | Casablanca         | 1942 | 1       | 5
3  | My Neighbor Totoro | 1988 | 1       | 5
6  | Spirited Away      | 2001 | 0       | NULL
5  | Arrival            | 2016 | 0       | NULL
4  | Parasite           | 2019 | 0       | NULL
(5 rows)`
  },
  quiz: [
    {
      q: 'Which statement adds a new row to the `tasks` table (columns `id`, `title`, `done`)?',
      answer: 2,
      options: [
        ['`ADD INTO tasks VALUE Buy milk;`', 'No. SQL has no `ADD`. The word is `INSERT`, and text needs single quotes.'],
        ['`SELECT INTO tasks (title) VALUES (\'Buy milk\');`', 'No. `SELECT` only reads. It never adds rows.'],
        ['`INSERT INTO tasks (title) VALUES (\'Buy milk\');`', 'Yes. It names the table and the column, and gives the value in single quotes. `id` and `done` are filled in automatically.'],
        ['`UPDATE tasks SET title = \'Buy milk\';`', 'No. `UPDATE` changes rows that already exist. Worse, with no `WHERE` it would change every row.']
      ]
    },
    {
      q: 'What does `SELECT title FROM tasks WHERE done = 0 ORDER BY title LIMIT 2;` return?',
      answer: 1,
      options: [
        ['All the tasks, because `LIMIT` is ignored', 'No. `LIMIT 2` keeps only the first two rows of the result.'],
        ['The titles of tasks that are not done, sorted from A to Z, and no more than two of them', 'Yes. First `WHERE` filters, then `ORDER BY` sorts, then `LIMIT` keeps the first two.'],
        ['Two random tasks', 'No. With `ORDER BY`, the order is defined, so the first two are always the same.'],
        ['The number of tasks that are not done', 'No. That is `SELECT COUNT(*) ... WHERE done = 0`. This query returns the titles themselves.']
      ]
    },
    {
      q: 'You run `DELETE FROM tasks;` on a table with 200 rows, forgetting the `WHERE`. What happens?',
      answer: 0,
      options: [
        ['All 200 rows are deleted, and SQLite prints `DELETE: 200 rows changed` without asking', 'Yes. Without `WHERE`, the statement applies to every row. That is why you check the "rows changed" number, and why you test the `WHERE` in a `SELECT` first.'],
        ['SQLite shows an error and deletes nothing', 'No. The statement is valid SQL, so it runs.'],
        ['Only the first row is deleted', 'No. `DELETE` has no "first row" rule. It removes every row that matches, and with no condition, all rows match.'],
        ['SQLite asks "Are you sure?"', 'No. SQL never asks. There is no confirmation, and once the change is saved there is no undo.']
      ]
    },
    {
      q: 'You want the books that have no rating yet. Which condition is correct?',
      answer: 3,
      options: [
        ['`WHERE rating = 0`', 'No. A rating of 0 is a value. An empty rating is `NULL`, which is a different thing.'],
        ['`WHERE rating = NULL`', 'No. Nothing is ever equal to `NULL`, so this finds no rows, and it gives no error to warn you.'],
        ['`WHERE rating = \'\'`', 'No. An empty text is a value, too. It is not `NULL`.'],
        ['`WHERE rating IS NULL`', 'Yes. `IS NULL` is the way to test for "no value".']
      ]
    },
    {
      q: 'An `INSERT` fails with `sqlite3.IntegrityError: NOT NULL constraint failed: tasks.title`. What does it mean?',
      answer: 2,
      options: [
        ['The table `tasks` does not exist', 'No. That would be `no such table: tasks`.'],
        ['The `title` text contains a forbidden character', 'No. Any text is allowed. The problem is a missing value.'],
        ['The row was refused because the `title` column requires a value and the statement gave none', 'Yes. The message names the table and the column. Add a value for `title`.'],
        ['The `title` value is already in the table', 'No. That is `UNIQUE constraint failed`, and it needs a `UNIQUE` column.']
      ]
    }
  ],
  recap: [
    '`CREATE TABLE name (column TYPE rules, ...);` builds a table. Types: `INTEGER`, `TEXT`, `REAL`. Rules: `PRIMARY KEY`, `NOT NULL`, `DEFAULT value`, `UNIQUE`. Text always goes in **single quotes**.',
    '`INSERT INTO table (columns) VALUES (values);` adds a row. `SELECT columns FROM table WHERE condition ORDER BY column LIMIT n;` reads rows, and the clauses always come in that order.',
    '`UPDATE table SET column = value WHERE condition;` changes rows and `DELETE FROM table WHERE condition;` removes them. **Without `WHERE`, every row is affected**, with no error. Read the "rows changed" number.',
    'Use `IS NULL`, never `= NULL`. Text comparison with `=` cares about capital letters.',
    'A `JOIN ... ON books.author_id = authors.id` shows rows of two tables side by side by matching a foreign key to a primary key.',
    'SQLite error messages name the problem: `no such table`, `no such column`, `NOT NULL constraint failed: table.column`, `UNIQUE constraint failed: table.column`. Errors are clues, not failures.'
  ]
};
