/* Extra glossary terms introduced in Module 5, lessons 1 to 3 (databases, SQL, SQLite from Python).
   "database", "sql" and "crud" already exist in js/glossary.js and are not repeated here. */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'table': {
    term: 'Table',
    def: 'One named collection of the same kind of thing inside a database, drawn like a spreadsheet. A tasks table has one column for each fact about a task (id, title, done) and one row for each task.',
    where: 'm5-1'
  },
  'row': {
    term: 'Row',
    def: 'One line of a database table: a single item, such as one task, with a value in every column. Another word for a row is a record.',
    where: 'm5-1'
  },
  'column': {
    term: 'Column',
    def: 'One named kind of fact that every row of a table has, such as title or done. A column has a name, a type (such as INTEGER or TEXT), and sometimes rules (such as NOT NULL).',
    where: 'm5-1'
  },
  'record': {
    term: 'Record',
    def: 'One complete item stored in a database, such as one task with its id, title, and done value. In a table, a record is a row.',
    where: 'm5-1'
  },
  'primary key': {
    term: 'Primary key',
    def: 'A column whose value is different in every row, so it identifies exactly one row. Most tables use a number called id, written INTEGER PRIMARY KEY, and SQLite fills it in for you when you add a row.',
    where: 'm5-1'
  },
  'foreign key': {
    term: 'Foreign key',
    def: 'A column that holds the primary key of a row in another table. A user_id column in a tasks table, for example, says which row of the users table owns each task.',
    where: 'm5-1'
  },
  'sqlite': {
    term: 'SQLite',
    def: 'A database that keeps everything in one ordinary file (such as todo.db) and needs no separate server program. Python includes it in the sqlite3 module, which makes it a good first database.',
    where: 'm5-1'
  },
  'query': {
    term: 'Query',
    def: 'A request you send to a database, written in SQL. A query that starts with SELECT asks for data. People also use the word for any SQL statement.',
    where: 'm5-2'
  },
  'schema': {
    term: 'Schema',
    def: 'The design of a database: which tables exist, which columns each table has, their types, and their rules. CREATE TABLE statements are what define it.',
    where: 'm5-2'
  },
  'constraint': {
    term: 'Constraint',
    def: 'A rule that the database enforces on a column or table, such as NOT NULL (a value is required) or UNIQUE (no two rows may share a value). Breaking a rule makes the statement fail with an error.',
    where: 'm5-2'
  },
  'join': {
    term: 'Join',
    def: 'A SELECT that combines rows from two tables by matching a foreign key to a primary key, so one result table can show, for example, each task next to the name of its user.',
    where: 'm5-2'
  },
  'connection': {
    term: 'Connection',
    def: 'In Python\'s sqlite3 module, the object that represents your open link to one database, made with sqlite3.connect(). You use it to run SQL, save changes with commit(), and close the link when you are done.',
    where: 'm5-3'
  },
  'cursor': {
    term: 'Cursor',
    def: 'In Python\'s sqlite3 module, the object you get from a connection to run SQL with execute() and to collect the results with fetchone() or fetchall(). It remembers where you are in the results.',
    where: 'm5-3'
  },
  'commit': {
    term: 'Commit',
    def: 'To save the changes you made (INSERT, UPDATE, DELETE) permanently in the database. In Python you call connection.commit(). Changes that are not committed are lost when the connection closes.',
    where: 'm5-3'
  },
  'rollback': {
    term: 'Rollback',
    def: 'To throw away the changes made since the last commit, so the database goes back to how it was. Python\'s sqlite3 does this for you when a with connection: block ends with an error.',
    where: 'm5-3'
  },
  'placeholder': {
    term: 'Placeholder',
    def: 'A question mark (?) written inside a SQL statement where a value will go. You pass the real values separately, and the database fills the gaps in safely.',
    where: 'm5-3'
  },
  'parameterized query': {
    term: 'Parameterized query',
    def: 'A SQL statement that uses placeholders (?) for values, with the values handed over separately, as in execute("... WHERE id = ?", (5,)). It is the safe way to put user input into SQL.',
    where: 'm5-3'
  },
  'sql injection': {
    term: 'SQL injection',
    def: 'An attack in which someone types SQL code into a form, and the app glues it into a query by string formatting, so the database runs the attacker\'s code. Placeholders prevent it.',
    where: 'm5-3'
  }
});
