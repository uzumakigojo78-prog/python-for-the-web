/* Extra glossary terms introduced in Module 8, lesson 1 (FastAPI and Django). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'type hint': {
    term: 'Type hint',
    def: 'A note in Python code that says which type a value should have, for example pages: int. Python itself does not check it, but code editors and tools such as FastAPI read it and use it.',
    where: 'm8-1'
  },
  'pydantic': {
    term: 'Pydantic',
    def: 'A Python package that checks data against a class with type hints. FastAPI uses it: you write a class that inherits from BaseModel, and data that does not fit is refused with a list of the problems.',
    where: 'm8-1'
  },
  'path operation': {
    term: 'Path operation',
    def: 'FastAPI\'s name for one address together with one HTTP method, such as POST /api/books. It is the same idea as a route in Flask. The function below it is the path operation function.',
    where: 'm8-1'
  },
  '422 unprocessable content': {
    term: '422 Unprocessable Content',
    def: 'A status code that means: the server could read the request, but the values in it do not fit. FastAPI sends it when incoming data breaks a type hint or a rule. Older texts call it Unprocessable Entity.',
    where: 'm8-1'
  },
  'asgi': {
    term: 'ASGI',
    def: 'Asynchronous Server Gateway Interface: the younger relative of WSGI. It is also an agreement between a web server and a Python app, and it covers async code as well. FastAPI follows it, and Django can.',
    where: 'm8-1'
  },
  'uvicorn': {
    term: 'Uvicorn',
    def: 'A web server for Python apps that follow ASGI, such as FastAPI apps. The command fastapi dev starts it for you.',
    where: 'm8-1'
  },
  'django project': {
    term: 'Project (Django)',
    def: 'A whole Django website with its settings and its list of addresses. You create it with django-admin startproject. A project contains one or more Django apps.',
    where: 'm8-1'
  },
  'django app': {
    term: 'App (Django)',
    def: 'One part of a Django website, in its own folder with its own models and views, for example books or members. You create it with python manage.py startapp and add its name to INSTALLED_APPS.',
    where: 'm8-1'
  },
  'batteries included': {
    term: 'Batteries included',
    def: 'A saying about tools that bring everything you usually need, like a toy that is sold with its batteries. People say it about Django, because it includes a database layer, user accounts, forms and admin pages.',
    where: 'm8-1'
  }
});
