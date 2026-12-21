/* Extra glossary terms introduced in Module 4, lessons 1 to 4 (Flask basics, routes, templates). */
window.GLOSSARY = window.GLOSSARY || {};
Object.assign(window.GLOSSARY, {
  'view function': {
    term: 'View function',
    def: 'An ordinary Python function that Flask calls when a request matches its route. It returns what the visitor should see, usually a string of HTML or the result of render_template().',
    where: 'm4-1'
  },
  'decorator': {
    term: 'Decorator',
    def: 'A line that starts with @ and sits right above a function. It hands the function to another tool before the function is ever used. In Flask, @app.route("/") hands the function to Flask and says "run this for the path /".',
    where: 'm4-2'
  },
  'django': {
    term: 'Django',
    def: 'A large, "batteries included" Python web framework. It comes with a database layer, user accounts, and an admin site, and expects you to follow its project layout.',
    where: 'm4-1'
  },
  'fastapi': {
    term: 'FastAPI',
    def: 'A modern Python web framework that is especially good for building APIs that return JSON. It uses Python type hints to check data and writes interactive documentation for you.',
    where: 'm4-1'
  },
  'werkzeug': {
    term: 'Werkzeug',
    def: 'The low-level toolkit under Flask. It reads HTTP requests, matches URLs to routes, and builds responses. It is installed automatically when you install Flask.',
    where: 'm4-1'
  },
  'jinja2': {
    term: 'Jinja2',
    def: 'The template engine that Flask uses. It fills in HTML templates with your data using {{ }} for values and {% %} for if and for.',
    where: 'm4-1'
  },
  'template engine': {
    term: 'Template engine',
    def: 'A tool that takes a template (HTML with blanks) and your data, and produces finished HTML. Flask uses the Jinja2 template engine.',
    where: 'm4-1'
  },
  'development server': {
    term: 'Development server',
    def: 'The small web server that Flask starts on your own computer for testing. It is convenient to work with, but it is not meant for real visitors on the internet.',
    where: 'm4-2'
  },
  'debug mode': {
    term: 'Debug mode',
    def: 'A Flask setting for development. It restarts the app automatically when you save a file and shows detailed error pages. Never turn it on for a real, public website.',
    where: 'm4-2'
  },
  'auto-reload': {
    term: 'Auto-reload',
    def: 'When the development server notices that you saved a changed file and restarts your app by itself, so you do not have to stop and start it by hand.',
    where: 'm4-2'
  },
  'localhost': {
    term: 'localhost',
    def: 'A name that always means "this computer". The address 127.0.0.1 and the name localhost both reach a server running on your own machine, and nobody else can reach it.',
    where: 'm4-2'
  },
  'ip address': {
    term: 'IP address',
    def: 'A number such as 127.0.0.1 that identifies a computer on a network. 127.0.0.1 is special: it always points back to the computer you are using.',
    where: 'm4-2'
  },
  'endpoint': {
    term: 'Endpoint',
    def: 'In Flask, the name that identifies a route. By default it is the name of the view function, so the function home has the endpoint "home". url_for() takes an endpoint name and gives back the URL.',
    where: 'm4-3'
  },
  'url_for': {
    term: 'url_for()',
    def: 'A Flask function that builds a URL from a view function\'s name, such as url_for("home"). Using it means a link keeps working even if you later change the path in the route.',
    where: 'm4-3'
  },
  'url variable': {
    term: 'URL variable',
    def: 'A part of a route written in angle brackets, such as <name> in /user/<name>. Flask matches whatever the visitor typed there and passes it to your view function as an argument.',
    where: 'm4-3'
  },
  'converter': {
    term: 'Converter',
    def: 'A word before the colon in a URL variable, such as int in <int:post_id>. It tells Flask what kind of value to accept and converts it to that type before calling your function.',
    where: 'm4-3'
  },
  'trailing slash': {
    term: 'Trailing slash',
    def: 'A / at the very end of a URL path, as in /blog/. In Flask, a route written with a trailing slash also answers without it (by redirecting), but a route written without one gives 404 when a visitor adds it.',
    where: 'm4-3'
  },
  'render': {
    term: 'Render',
    def: 'To fill in a template with data and produce finished HTML. In Flask you do it with render_template().',
    where: 'm4-4'
  },
  'template inheritance': {
    term: 'Template inheritance',
    def: 'A way to share one page layout between many templates. A base template defines {% block %} slots; each child template says {% extends "base.html" %} and fills in only the blocks it wants to change.',
    where: 'm4-4'
  },
  'jinja filter': {
    term: 'Filter',
    def: 'A small tool in a template, written after a pipe |, that changes a value before it is shown. For example {{ name|upper }} shows the name in capital letters.',
    where: 'm4-4'
  },
  'jinja block': {
    term: 'Block (template)',
    def: 'A named slot in a template, written {% block content %}...{% endblock %}. A base template defines the slots, and each child template fills in the ones it wants to change. Anything a child writes outside its blocks is ignored.',
    where: 'm4-4'
  },
  'escaping': {
    term: 'Escaping',
    def: 'Changing characters that have a special meaning in HTML (like < and &) into harmless text (&lt; and &amp;) so that user-supplied text is shown as text and never treated as page code. Jinja2 does this automatically in Flask templates.',
    where: 'm4-4'
  }
});
