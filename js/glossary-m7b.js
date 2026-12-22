/* Extra glossary terms introduced in Module 7, lesson 2 (testing with pytest). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'automated test': {
    term: 'Test (automated test)',
    def: 'A small piece of code that runs another piece of code and checks the result. You write it once, and then the computer can repeat the check in a moment, after every change.',
    where: 'm7-2'
  },
  pytest: {
    term: 'pytest',
    def: 'The most popular Python package for running tests. It finds files named test_*.py and functions named test_*, runs them, and reports what passed and what failed. Start it with: python -m pytest',
    where: 'm7-2'
  },
  assert: {
    term: 'assert',
    def: 'A Python statement that claims something is true, for example: assert total == 5. If the claim is false, Python raises an AssertionError. In a test, that means the test has failed.',
    where: 'm7-2'
  },
  'edge case': {
    term: 'Edge case',
    def: 'An unusual but possible input at the edge of what is allowed: the smallest or largest value, the first forbidden one, an empty text, extra spaces. Many bugs hide there.',
    where: 'm7-2'
  },
  fixture: {
    term: 'Fixture',
    def: 'In pytest, a function marked with @pytest.fixture that prepares something for tests, such as a test client or an empty database. A test asks for it by using its name as a parameter, and pytest runs it again for every test.',
    where: 'm7-2'
  },
  'test client': {
    term: 'Test client',
    def: 'A pretend browser made of Python code, from app.test_client(). It hands requests directly to a Flask app and returns the responses, without a server or a network.',
    where: 'm7-2'
  },
  'in-memory database': {
    term: 'In-memory database',
    def: 'A database that is kept only in the memory of the computer and is never written to a file. It is fast and disappears when the program ends, so it is good for tests. In SQLite its address is :memory:',
    where: 'm7-2'
  },
  'regression test': {
    term: 'Regression test',
    def: 'A test written for a bug that was found, so that the bug cannot come back unnoticed. A regression is something that used to work and is broken again.',
    where: 'm7-2'
  }
});
