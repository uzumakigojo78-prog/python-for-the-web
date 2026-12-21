/* Extra glossary terms introduced in Module 5, lessons 4 and 5 (Flask-SQLAlchemy and CRUD pages). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'orm': {
    term: 'ORM (Object-Relational Mapper)',
    def: 'A tool that lets you work with a database using Python classes and objects instead of writing SQL. A class stands for a table, an object stands for a row, and the ORM writes and runs the SQL for you. SQLAlchemy is the best-known ORM for Python.',
    where: 'm5-4'
  },
  'sqlalchemy': {
    term: 'SQLAlchemy',
    def: 'The most widely used Python ORM. It builds SQL statements, runs them, and turns the rows that come back into Python objects. It works with many databases, including SQLite.',
    where: 'm5-4'
  },
  'flask-sqlalchemy': {
    term: 'Flask-SQLAlchemy',
    def: 'A small extension that connects SQLAlchemy to Flask. It gives you one db object, reads the database address from app.config, and tidies up the database session after every request.',
    where: 'm5-4'
  },
  'model': {
    term: 'Model',
    def: 'A Python class that describes one database table. In Flask-SQLAlchemy it inherits from db.Model, each db.Column attribute becomes a column, and each object made from the class stands for one row.',
    where: 'm5-4'
  },
  'application context': {
    term: 'Application context',
    def: 'The "I am working for this particular Flask app right now" setting that some tools need, such as Flask-SQLAlchemy. Flask sets it up for you while it handles a request. Outside a request you open one yourself with: with app.app_context():',
    where: 'm5-4'
  },
  'instance folder': {
    term: 'Instance folder',
    def: 'A folder named instance next to app.py, for data that belongs to one installation of your app rather than to the shared code. Flask-SQLAlchemy puts a SQLite file there when the database path is relative, such as sqlite:///todo.db. Keep it out of Git.',
    where: 'm5-4'
  },
  'db.session': {
    term: 'db.session',
    def: 'Your working area for talking to the database during a request. You add objects to it, change or delete them, and nothing reaches the database until you call db.session.commit(). Anything never committed is thrown away at the end of the request.',
    where: 'm5-4'
  },
  'get_or_404': {
    term: 'db.get_or_404()',
    def: 'A Flask-SQLAlchemy shortcut: db.get_or_404(Task, 5) returns the row whose primary key is 5, or stops the view and answers 404 NOT FOUND when there is no such row. It replaces a lookup followed by an if-None check.',
    where: 'm5-4'
  },
  'relationship': {
    term: 'Relationship',
    def: 'A Python-only link between two models, made with db.relationship(). It lets you write project.tasks or task.project instead of looking up ids yourself. It is not a column: the real link in the database is the foreign key.',
    where: 'm5-4'
  },
  'one-to-many': {
    term: 'One-to-many',
    def: 'A link where one row of a table can be connected to many rows of another: one project has many tasks. The foreign key goes in the "many" table, so each task stores the id of its one project.',
    where: 'm5-4'
  },
  'migration': {
    term: 'Migration',
    def: 'A small script that changes the shape of an existing database table (for example, adds a column) step by step without losing the rows. db.create_all() only creates missing tables and never changes existing ones, which is why real projects use migrations. Flask-Migrate is the usual tool.',
    where: 'm5-4'
  },
  'safe method': {
    term: 'Safe method',
    def: 'An HTTP method that only reads and never changes anything on the server. GET is safe. Browsers, search engines, and link-preview tools call GET addresses freely, so a GET address must never delete or change data. Changes belong to POST.',
    where: 'm5-5'
  }
});
