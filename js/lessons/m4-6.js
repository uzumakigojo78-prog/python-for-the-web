/* Module 4, lesson 6: Forms, GET vs POST, and validating input. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-6'] = {
  id: 'm4-6',
  minutes: 40,
  goal: [
    'explain the difference between a [[GET|http method]] form and a [[POST|http method]] form, and pick the right one',
    'build an HTML [[form]] with the `method`, `action`, and `name` attributes, and say what each one does',
    'read what a visitor sent with [[request.args]] (GET) and [[request.form]] (POST), using `.get()` with a default value',
    'accept both methods on one [[route]] with `methods=["GET", "POST"]`, and recognize a `405 Method Not Allowed`',
    '[[validate|validation]] input on the server (required, length, number range), show error messages, and keep what the visitor typed',
    'explain why a browser check such as `required` is never enough on its own'
  ],
  analogy: {
    icon: '📮',
    md: `Picture a post office with a clerk behind a window.

- **A GET form is a question asked out loud.** You say, "Do you have any stamps with cheese on them?" The clerk answers, and nothing in the post office changes. Anyone standing nearby heard your question, and you could write it on a sticky note for a friend who wants to ask the same thing. That is a **GET** request: the details travel in the address, and it is meant for *looking things up*.
- **A POST form is a sealed envelope slid through the window.** You hand over a registration form, and the clerk *does something* with it: files it, stamps it, and gives you a receipt. The address bar does not show what was inside. That is a **POST** request: the details travel in the body, and it is meant for *sending something that changes things*.

Now think about the clerk **checking your form**. A good clerk does not file a form with the name box empty. They hand it back with a sticky note, "Please fill in your name", and everything you already wrote is still on the form, so you only fix the one box.

There is one more twist. Some forms have a printed reminder on them, "fill in every box", which is a polite hint, like the \`required\` attribute in a browser. But a cheeky visitor can bring a homemade form without that reminder. So the clerk must **always check at the window**, whatever the paper said. That is **server-side [[validation]]**, and it is the main idea of this lesson.`
  },
  explain: `In Lesson [3.2](#/lesson/m3-2) you wrote HTML [[forms|form]]: boxes to type in and a button to press. Back then the button went nowhere, because there was no server to receive anything. Now your Flask app is the server, so **forms come alive**: a visitor types, presses the button, and your Python code reads what they typed.

This lesson answers four questions:

1. How does a form send its data? (With \`GET\` or \`POST\`.)
2. How does Flask hand that data to your code?
3. How can one route both show a form and handle it?
4. What should happen when the visitor types something that is not acceptable?

### What happens when you press Submit

When the visitor presses the submit button, the browser does three things:

1. It **collects every field that has a \`name\`** and its current value.
2. It builds a request using the form's **\`method\`** and sends it to the address in the form's **\`action\`**.
3. It shows whatever the server sends back.

There is nothing new about the conversation. It is the request and [[response]] from Lesson [0.2](#/lesson/m0-2), with the data attached. Here is a small form, so we can look at the attributes one by one:

\`\`\`html
<form method="post" action="/join">
  <label for="name">Your name</label>
  <input type="text" id="name" name="name">
  <button type="submit">Join</button>
</form>
\`\`\`

### Three attributes that matter

| Attribute | What it does | If you leave it out |
|---|---|---|
| \`method\` on the \`<form>\` | Chooses the [[HTTP method|http method]]: \`get\` or \`post\`. | The browser uses \`get\`. |
| \`action\` on the \`<form>\` | The address that receives the request. | The browser sends it to the address of the current page. |
| \`name\` on each input | The **label the value travels under**. Your Python code looks the value up by this name. | The field is **not sent at all**. |

:::warn id and name are different jobs
Beginners often mix them up. The \`id\` is for the browser and your CSS: a \`<label for="name">\` finds its input by \`id\`. The \`name\` is for your Python code: \`request.form.get("name")\` finds the value by \`name\`. An input with an \`id\` but no \`name\` looks perfect on the page, and its value is silently left out of the request.
:::

### GET: the data rides in the address

With \`method="get"\`, the browser attaches the fields to the end of the address, after a question mark:

\`\`\`text
/?q=four+cheese
\`\`\`

This part is called the [[query string|query string]] (you met it in Lesson [3.1](#/lesson/m3-1)). It is a list of \`name=value\` pairs joined with \`&\`. Spaces become \`+\`, and special characters are replaced with a percent code, such as \`%26\` for \`&\`. You do not decode anything: Flask does it for you.

In your view function, the query string arrives as [[request.args]]. It behaves like a dictionary:

\`\`\`python
query = request.args.get("q", "")
\`\`\`

Use **GET** when the visitor is only *looking something up*: a search, a filter, a sort order, a page number. GET has nice side effects, because the whole request lives in the address. You can bookmark it, send the link to a friend, and refresh the page safely, since asking the same question twice changes nothing.

:::warn Never send a password with GET
Anything in the address is saved in the browser history, written to server logs, and copied when someone shares the link. Passwords and private details never belong in a query string.
:::

### POST: the data rides in the body

With \`method="post"\`, the browser puts the fields in the **body** of the request. The address stays a clean \`/join\`. (The picture after this section shows both ways.) In your view function, the body fields arrive as [[request.form]]:

\`\`\`python
name = request.form.get("name", "")
\`\`\`

Use **POST** when the request *changes something*: signing up, posting a comment, placing an order, logging in. Private values also belong in a POST body, because they stay out of the address, the history, and shared links. (The body is not secret on its own. Protecting it from people on the network needs HTTPS, which lesson [7.5](#/lesson/m7-5) covers.)

| | GET form | POST form |
|---|---|---|
| Where the data travels | In the address (\`/?q=pizza\`) | In the body of the request |
| Flask reads it from | [[request.args]] | [[request.form]] |
| Typical use | Search, filter, sort | Sign up, comment, order, login |
| Changes something on the server? | Should not | Usually yes |
| Safe to refresh and bookmark? | Yes | No: a refresh sends the data again |
| Fine for passwords? | Never | Yes (over HTTPS) |

### Reading values safely: .get()

Both \`request.args\` and \`request.form\` give you two ways to read a value:

\`\`\`python
name = request.form["name"]            # raises an error if "name" is missing
name = request.form.get("name", "")    # gives "" if "name" is missing
\`\`\`

With square brackets, a missing field makes Flask answer **\`400 Bad Request\`**, and your function stops. With \`.get()\`, you choose a **default value** to use instead. A field can be missing for many reasons: the input has no \`name\`, a checkbox was left unchecked (browsers do not send unchecked boxes), or someone sent a hand-made request. So the habit is: **read with \`.get(name, "")\`**, then check the value yourself.

Two more facts about what arrives:

- **Everything arrives as text.** A visitor who types \`28\` in an age box sends the string \`"28"\`. To compare it with numbers, convert it with \`int()\` (Lesson [2.3](#/lesson/m2-3)).
- **Visitors type extra spaces.** The string method \`.strip()\` removes spaces from both ends, so \`"  Ada "\` becomes \`"Ada"\`.`,
  diagram: 'http-methods',
  sections: [
    {
      h: 'One route, two methods (and the 405)',
      md: `A form needs **two** things from your app: a page that *shows* the form (a GET request) and code that *receives* it (a POST request). The tidy way is to give both jobs to the **same route**:

\`\`\`python
@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        # the visitor pressed Join: read the form, check it
        ...
    # a GET request, or a POST that needs another try: show the form
    return render_template("join.html")
\`\`\`

Two new pieces are in that snippet:

- **\`methods=["GET", "POST"]\`** is a list of the HTTP methods this route accepts. Without it, a route accepts only \`GET\`. (Flask also adds \`HEAD\` and \`OPTIONS\` for you, which browsers and tools use behind the scenes. You do not need to think about them.)
- **\`request.method\`** is a string, \`"GET"\` or \`"POST"\`, saying which kind of request is being handled right now. It lets one function behave differently for the two.

This is the standard shape of a form route in Flask: **GET shows the form, POST handles it**.

### The 405 error: wrong method for this route

What if a form sends a POST to a route that only accepts GET? Flask refuses, with the status [[status code|status code]] \`405 Method Not Allowed\`:

\`\`\`text
POST /join  →  405 METHOD NOT ALLOWED
\`\`\`

The page says: *"Method Not Allowed. The method is not allowed for the requested URL."* The response also carries an \`Allow\` [[header|header]] that lists what the route *does* accept, for example \`Allow: GET, OPTIONS, HEAD\`. That header is a handy clue: it tells you the route forgot \`"POST"\`.

:::tip Reading a 405
A \`405\` always means "the address exists, but not for this method". Compare the form's \`method\` with the route's \`methods\` list. One of them needs to change.
:::`
    },
    {
      h: 'Validation: never trust what arrives',
      md: `[[Validation|validation]] means checking that what a visitor sent is acceptable *before* your code uses it. Visitors make typing mistakes, and a few visitors try to break things on purpose. Either way, your app should answer politely and never crash.

Almost every form needs some of these three checks:

| Check | Question it answers | Example |
|---|---|---|
| **Required** | Did they fill it in? | \`if not name:\` |
| **Length** | Is the text too short or too long? | \`len(name) < 2 or len(name) > 30\` |
| **Number range** | Is it a number, and is it in a sensible range? | \`int(age)\`, then \`10 <= age <= 120\` |

### The pattern: collect errors, then decide

Do not stop at the first problem. Collect **every** problem in a list, so the visitor can fix all of them in one go:

1. Start with an empty list: \`errors = []\`.
2. For each rule that fails, add a friendly sentence to the list: \`errors.append("Please enter your name.")\`.
3. When all checks are done, look at the list. **If it is empty**, the input is good: use it. **If it has messages**, show the form again with the messages above it.

A good error message says *what is wrong* and *how to fix it*: "Age must be between 10 and 120", and never only "Invalid".

### Turning text into a number safely

\`int("abc")\` raises a \`ValueError\`, and an uncaught error would give the visitor a \`500\` page. You met \`try\` and \`except\` in Lesson [2.10](#/lesson/m2-10), and this is a perfect use for them:

\`\`\`python
try:
    age_number = int(age)
    if age_number < 10 or age_number > 120:
        errors.append("Age must be between 10 and 120.")
except ValueError:
    errors.append("Age must be a whole number, like 25.")
\`\`\`

\`int("")\`, \`int("abc")\`, and \`int("2.5")\` all raise \`ValueError\`, so the \`except\` branch covers an empty box, letters, and decimals in one place.

:::tip A shortcut you may meet
\`request.args.get("page", 1, type=int)\` converts for you and quietly uses the default \`1\` when the text is not a whole number. That is handy for optional values such as a page number. For a form where you want to tell the visitor what went wrong, the \`try\` and \`except\` version above gives you the chance to write a message.
:::

### Keep what the visitor typed

Nothing is more annoying than fixing one mistake and finding that the whole form has been wiped. When you show the form again, put the visitor's values back into the inputs with the \`value\` attribute:

\`\`\`html
<input type="text" id="name" name="name" value="{{ name }}">
\`\`\`

Two details make this safe and tidy:

- On the first visit (GET), \`name\` is an empty string, so the box is empty.
- Jinja's [[autoescaping|escaping]] (Lesson [4.4](#/lesson/m4-4)) turns a typed quote into \`&#34;\` and \`<\` into \`&lt;\`, so a visitor cannot break out of the \`value="..."\` attribute or inject HTML into your page.

Showing the messages is a loop in the template:

\`\`\`html
{% if errors %}
<div class="errors" role="alert">
  <p>Please fix these problems:</p>
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}
\`\`\`

The attribute \`role="alert"\` tells screen readers to announce the box when it appears.`
    },
    {
      h: 'Browser checks help, but they are not enough',
      md: `HTML has built-in checks you can add to inputs. A browser enforces them *before* it sends the form:

\`\`\`html
<input type="text" name="name" required minlength="2" maxlength="30">
<input type="number" name="age" required min="10" max="120">
\`\`\`

| Attribute | What the browser does |
|---|---|
| \`required\` | Refuses to send the form while the box is empty, and shows a small message. |
| \`minlength\`, \`maxlength\` | Checks (or limits) how many characters the text has. |
| \`type="number"\` with \`min\` and \`max\` | Only accepts numbers in that range. |

These are **worth adding**: the visitor gets instant feedback, with no round trip to your server. But they are a convenience, **not a protection**. Anyone can skip them:

- A visitor can open the browser's developer tools (F12) and delete the \`required\` attribute from the page they are looking at.
- A visitor can use an old or unusual browser that ignores the attributes. (Switching off JavaScript does not remove these checks, because they are part of HTML.)
- A script or command-line tool (such as \`curl\`) can send a \`POST\` request directly to \`/join\` without ever loading your form.

The server cannot tell the difference between "a browser that checked" and "a program that did not". So the rule is:

> **Browser checks make the experience nicer. Server checks make the app correct. You need the server checks every time.**

You can try this in the practice area below: type \`/join\` in the address bar, change the method box from \`GET\` to \`POST\`, and press **Go**. That sends a POST with no fields at all, exactly what a script could do, and your server still answers politely with error messages.

### Two safety notes

1. **A hostile page can try to send a POST for your visitor.** This attack is called CSRF (cross-site request forgery). The usual defense is a secret token inside every form, which is added for you by extensions such as Flask-WTF. We will not add it in this lesson, because the practice apps here have no logins to protect. Lesson [7.4](#/lesson/m7-4) explains it properly, and you should use it before any real site with accounts.
2. **Validation checks the shape of the data. Escaping protects the page.** Jinja escapes everything you print with \`{{ ... }}\` (Lesson [4.4](#/lesson/m4-4)). Keep using \`{{ ... }}\` and never build HTML by gluing visitor text into strings.`
    },
    {
      h: 'The project folder',
      md: `Here is the project you will build and run in this lesson, a tiny pizza club site. Notice that everything you learned in Lessons 4.4 and 4.5 is reused: templates that extend \`base.html\`, and a stylesheet in \`static/\`.

\`\`\`text
pizza-club/
├── app.py                  <- the routes: a search (GET) and a sign-up (GET and POST)
├── templates/
│   ├── base.html           <- the shared page frame
│   ├── home.html           <- the search form (GET)
│   ├── join.html           <- the sign-up form (POST) with error messages
│   └── welcome.html        <- shown after a good sign-up
└── static/
    └── style.css
\`\`\`

There are two features:

- **\`/\`** shows a menu search. The form uses **GET**, and the route reads \`request.args\`.
- **\`/join\`** is a sign-up form. It uses **POST**, and the route reads \`request.form\`, validates the name and the age, and either welcomes the visitor or shows the form again with error messages.`
    },
    {
      h: 'Running it on your own computer',
      md: `On your computer, open a terminal in the folder that holds \`app.py\`, activate your virtual environment (Lesson [1.5](#/lesson/m1-5)), and start the app:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
127.0.0.1 - - [21/Dec/2026 10:12:41] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 10:12:41] "GET /static/style.css HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 10:12:58] "GET /?q=cheese HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 10:13:20] "GET /join HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 10:13:35] "POST /join HTTP/1.1" 200 -
\`\`\`

- \`flask --app app run --debug\` is the same command as in Lesson [4.2](#/lesson/m4-2): \`--app app\` names the file \`app.py\`, \`run\` starts the development [[server]], and \`--debug\` turns on [[debug mode|debug mode]].
- Look at the line for the search, \`GET /?q=cheese\`: it shows \`?q=cheese\`, because the data is **part of the address**.
- Look at the last line: the POST shows only \`/join\`. The fields the visitor typed are **not** in the log. (The practice area below prints them as \`form: {...}\` to help you learn. Your real terminal does not.)
- Both requests have status \`200\`: a page was sent back. A form that failed validation still gets \`200\`, because the page that shows the error messages was delivered successfully.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, render_template, request

app = Flask(__name__)

PIZZAS = ["Margherita", "Pepperoni", "Hawaiian", "Veggie Supreme", "Four Cheese"]


@app.route("/")
def home():
    query = request.args.get("q", "").strip()
    matches = []
    if query:
        for pizza in PIZZAS:
            if query.lower() in pizza.lower():
                matches.append(pizza)
    return render_template("home.html", query=query, matches=matches)


@app.route("/join", methods=["GET", "POST"])
def join():
    errors = []
    name = ""
    age = ""

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        age = request.form.get("age", "").strip()

        if not name:
            errors.append("Please enter your name.")
        elif len(name) < 2 or len(name) > 30:
            errors.append("Your name must have between 2 and 30 characters.")

        try:
            age_number = int(age)
            if age_number < 10 or age_number > 120:
                errors.append("Age must be between 10 and 120.")
        except ValueError:
            errors.append("Age must be a whole number, like 25.")

        if not errors:
            return render_template("welcome.html", name=name)

    return render_template("join.html", errors=errors, name=name, age=age)


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Pizza Club{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('home') }}">Menu</a>
    <a href="{{ url_for('join') }}">Join the club</a>
  </nav>
  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      'templates/home.html': `{% extends "base.html" %}
{% block title %}Pizza menu{% endblock %}
{% block content %}
<h1>Pizza menu</h1>

<form method="get" action="{{ url_for('home') }}">
  <label for="q">Search for a pizza</label>
  <input type="text" id="q" name="q" value="{{ query }}">
  <button type="submit">Search</button>
</form>

{% if query %}
  {% if matches %}
  <p>Found {{ matches|length }} for "{{ query }}":</p>
  <ul>
    {% for pizza in matches %}
    <li>{{ pizza }}</li>
    {% endfor %}
  </ul>
  {% else %}
  <p>No pizza matches "{{ query }}". Try "cheese" or "pep".</p>
  {% endif %}
{% else %}
<p>Type part of a pizza name, such as "cheese".</p>
{% endif %}
{% endblock %}
`,
      'templates/join.html': `{% extends "base.html" %}
{% block title %}Join the Pizza Club{% endblock %}
{% block content %}
<h1>Join the Pizza Club</h1>

{% if errors %}
<div class="errors" role="alert">
  <p>Please fix these problems:</p>
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ url_for('join') }}">
  <label for="name">Your name</label>
  <input type="text" id="name" name="name" value="{{ name }}">

  <label for="age">Your age</label>
  <input type="text" id="age" name="age" value="{{ age }}">

  <button type="submit">Join</button>
</form>
{% endblock %}
`,
      'templates/welcome.html': `{% extends "base.html" %}
{% block title %}Welcome{% endblock %}
{% block content %}
<h1>Welcome, {{ name }}!</h1>
<p>You are in the Pizza Club. Your first slice is on us.</p>
<p><a href="{{ url_for('join') }}">Add another member</a></p>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #2b2118;
  background: #fffaf3;
}

nav {
  display: flex;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #d96c2c;
}

nav a {
  color: #a8431a;
  font-weight: 600;
}

h1 {
  color: #a8431a;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 14rem;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #d96c2c;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.4rem 1rem;
  margin: 1rem 0;
}
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Pizza menu', 'name="q"', 'method="get"'] } },
      { method: 'GET', path: '/?q=cheese', expect: { status: 200, contains: ['Found 1 for', 'Four Cheese'] } },
      { method: 'GET', path: '/?q=zzz', expect: { status: 200, contains: 'No pizza matches' } },
      { method: 'GET', path: '/join', expect: { status: 200, contains: ['Join the Pizza Club', 'method="post"', 'name="name"'] } },
      { method: 'POST', path: '/join', data: { name: '', age: 'abc' }, expect: { status: 200, contains: ['Please enter your name.', 'Age must be a whole number'] } },
      { method: 'POST', path: '/join', data: { name: 'Ada', age: '150' }, expect: { status: 200, contains: ['Age must be between 10 and 120.', 'value="Ada"', 'value="150"'] } },
      { method: 'POST', path: '/join', data: { name: 'Ada', age: '28' }, expect: { status: 200, contains: 'Welcome, Ada!' } },
      { method: 'POST', path: '/', data: { q: 'cheese' }, expect: { status: 405 } }
    ],
    notes: {
      1: ['Imports `Flask`, `render_template`, and `request`.', '`request` is new: it is the object that holds everything the browser sent with the current request, including `args` (the query string) and `form` (the POST body).'],
      3: ['Creates the app.', 'As before, this also tells Flask where `templates/` and `static/` live.'],
      5: ['A list of pizza names that the search looks through.', 'Putting the data at the top of the file keeps the route code short. A database replaces this list in Module 5.'],
      8: ['Registers the home page. It has no `methods=` list, so it accepts only `GET`.', 'A search form with `method="get"` sends a GET request, which this route accepts.'],
      9: ['Defines the view function `home()`.', 'It handles both the empty page and the page after a search, because both are GET requests to `/`.'],
      10: ['Reads `q` from the query string, with an empty string as the default, and removes extra spaces.', '`request.args.get("q", "")` never raises an error: the first visit has no `?q=` at all, and the call gives `""`.'],
      11: ['Starts an empty list for the results.', 'If nothing matches, the list stays empty and the template shows a "no matches" message.'],
      12: ['Runs the search only if the visitor typed something.', 'An empty string counts as false. Without this check, an empty search would match every pizza.'],
      13: ['Loops over every pizza name.', 'A `for` loop (Lesson 2.6) lets you test each one.'],
      14: ['Checks whether the search text appears inside the pizza name, ignoring capital letters.', '`.lower()` makes both sides lowercase, so "CHEESE" finds "Four Cheese".'],
      15: ['Adds the matching pizza to the results.', '`append()` puts one more item at the end of the list.'],
      16: ['Renders `home.html` with the query and the results.', 'The template shows the search box (with the old query kept in it) and the list of matches.'],
      19: ['Registers `/join` for **both** `GET` and `POST`.', 'GET shows the empty form. POST receives the filled-in form. Without `"POST"` here, submitting the form would give `405 Method Not Allowed`.'],
      20: ['Defines the view function `join()`.', 'One function handles both methods, and `request.method` tells them apart.'],
      21: ['Starts an empty list for error messages.', 'It collects every problem, so the visitor can fix them all at once.'],
      22: ['Starts `name` as an empty string.', 'On the first visit (GET) there is nothing typed yet, so the form box stays empty.'],
      23: ['Starts `age` as an empty string.', 'Same idea: these two variables will hold the visitor\'s input so we can put it back in the form.'],
      25: ['Runs the next block only for a POST request.', 'A GET request skips straight to the last line and shows the empty form.'],
      26: ['Reads the `name` field from the form, with `""` as the default, and removes extra spaces.', 'The key `"name"` must match the `name="name"` attribute in `join.html`. `.get()` means a missing field gives `""` instead of an error.'],
      27: ['Reads the `age` field in the same way.', 'It arrives as text, even when the visitor types digits.'],
      29: ['Required check: is the name empty?', 'An empty string is false, so `not name` is true when the box was left blank.'],
      30: ['Adds a friendly message to `errors`.', 'The message says what to do, not only that something went wrong.'],
      31: ['Length check, which runs only if the name was not empty (`elif`).', 'It stops one-letter names and very long ones. `or` is true when either side is true.'],
      32: ['Adds a second kind of message.', 'The visitor sees exactly which rule they broke.'],
      34: ['Starts a `try` block to convert the age safely.', '`int()` can fail on text like "abc". The `try` lets us handle that without crashing.'],
      35: ['Turns the text into a whole number.', 'On bad text, Python raises `ValueError` here and jumps to the `except` line.'],
      36: ['Range check: is the number below 10 or above 120?', 'The number is valid as a number, but not as an age for this club.'],
      37: ['Adds the range message.', 'Notice the message mentions the allowed range, so the visitor knows what to type.'],
      38: ['Catches the `ValueError` from `int()`.', 'This covers an empty box, letters, and decimals such as "2.5".'],
      39: ['Adds the "not a number" message.', 'Giving an example ("like 25") helps people fix it.'],
      41: ['If the list of errors is empty, the input is good.', 'An empty list counts as false, so `not errors` means "no problems found".'],
      42: ['Shows the welcome page and stops here.', 'It returns early, so the form is not shown again.'],
      44: ['Shows the form: the first visit (GET), or a POST that had errors.', 'It passes the errors and the values the visitor typed, so the page can show the messages and keep the input.'],
      47: ['Runs only when you start the file with `python app.py`.', 'The usual guard from Lesson 4.2. The practice area skips it.'],
      48: ['Starts the development server with debug mode on.', 'Debug mode is for your own computer only.']
    }
  },
  walkthrough: `Press **Run app** below and try these steps in order. After each one, read the **server log** under the practice browser.

1. Type \`cheese\` in the search box and press **Search**. The address becomes \`/?q=cheese\` and the page lists "Four Cheese". (You can also type \`/?q=cheese\` into the address bar yourself.)
2. Click **Join the club**, leave both boxes empty, and press **Join**. You see two messages, and the form is shown again.
3. Type \`Ada\` as the name and \`150\` as the age, and press **Join**. You see the range message, and **Ada and 150 are still in the boxes**.
4. Change the age to \`28\` and press **Join**. The welcome page appears.
5. Set the method box in the address bar to **POST**, change the path to \`/\`, and press **Go**. You get a \`405\`, because \`/\` accepts only GET.

Here is what Flask does for the most interesting request, a POST to \`/join\` with the name \`Ada\` and the age \`150\`:

1. The browser sends \`POST /join\` with the body \`name=Ada&age=150\`.
2. Flask looks through its routes, finds \`@app.route("/join", methods=["GET", "POST"])\`, and sees that \`POST\` is in the list, so the route matches.
3. Flask calls \`join()\`. The variables \`errors\`, \`name\`, and \`age\` start empty.
4. \`request.method == "POST"\` is true, so the function reads the body: \`name\` becomes \`"Ada"\` and \`age\` becomes \`"150"\`.
5. The name passes both checks. \`int("150")\` works and gives \`150\`, but \`150 > 120\`, so the range message is added to \`errors\`.
6. \`errors\` is not empty, so the function skips the welcome page and reaches the last line.
7. \`render_template("join.html", ...)\` runs. Jinja prints the error box, because \`errors\` has one message, and writes \`value="Ada"\` and \`value="150"\` into the inputs.
8. Flask sends the page back with status \`200\`, and the visitor fixes the age.

A \`GET /join\` takes the same route, but step 4 finds \`request.method == "GET"\`, so the function jumps straight to the last line and shows an empty form. A \`POST /\` fails at step 2: the route for \`/\` lists no \`POST\`, so Flask answers \`405 Method Not Allowed\` without calling \`home()\`.`,
  output: `Practice browser, in order:

/ : "Pizza menu", a search box, and the hint "Type part of a pizza name, such as "cheese"."
/?q=cheese : "Found 1 for "cheese":" and a list with "Four Cheese"
/join : "Join the Pizza Club" with two boxes (name and age)
POST /join with an empty name and age "abc": a red box with two messages: "Please enter your name." and "Age must be a whole number, like 25."
POST /join with name "Ada" and age "150": a red box with "Age must be between 10 and 120.", and the boxes still contain Ada and 150
POST /join with name "Ada" and age "28": "Welcome, Ada!"

Server log (practice area):
GET /  →  200 OK
GET /?q=cheese  →  200 OK
GET /join  →  200 OK
POST /join  form: {"name":"","age":"abc"}  →  200 OK
POST /join  form: {"name":"Ada","age":"150"}  →  200 OK
POST /join  form: {"name":"Ada","age":"28"}  →  200 OK
POST /  →  405 METHOD NOT ALLOWED`,
  mistakes: [
    {
      title: 'The route does not list "POST" (405 Method Not Allowed)',
      md: 'The form says `method="post"`, but the route has no `methods=` list, so it accepts only `GET`. The page loads fine, and the error appears only when you press the button. The `if request.method == "POST":` branch never gets a chance to run.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)

PAGE = """<form method="post" action="/join">
  <label>Your name <input type="text" name="name"></label>
  <button type="submit">Join</button>
</form>"""


@app.route("/join")
def join():
    if request.method == "POST":
        name = request.form.get("name", "")
        return f"Welcome, {escape(name)}!"
    return PAGE`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { name: 'Ada' }, expect: { status: 405 } }
        ]
      },
      error: `POST /join  form: {"name":"Ada"}  →  405 METHOD NOT ALLOWED
(The browser shows: "Method Not Allowed. The method is not allowed for the requested URL."
The response header says: Allow: GET, OPTIONS, HEAD)`,
      fix: 'Read the `Allow` header as a clue: this route accepts `GET`, `OPTIONS`, and `HEAD`, but not `POST`. Add `methods=["GET", "POST"]` to the `@app.route` line.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)

PAGE = """<form method="post" action="/join">
  <label>Your name <input type="text" name="name"></label>
  <button type="submit">Join</button>
</form>"""


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        name = request.form.get("name", "")
        return f"Welcome, {escape(name)}!"
    return PAGE`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { name: 'Ada' }, expect: { status: 200, contains: 'Welcome, Ada!' } }
        ]
      }
    },
    {
      title: 'Writing methods="POST" instead of a list (TypeError)',
      md: '`methods` wants a **list** of method names, even when there is only one. A bare string is a common slip, and Flask stops while the app starts, before any visitor arrives.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/join", methods="POST")
def join():
    return "Welcome!"`,
        requests: [{ method: 'GET', path: '/join' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 6, in <module>
    @app.route("/join", methods="POST")
  ...
TypeError: Allowed methods must be a list of strings, for example: @app.route(..., methods=["POST"])`,
      fix: 'The message even shows the right shape. Put the names in square brackets: `methods=["POST"]`, or `methods=["GET", "POST"]` for a form route.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/join", methods=["GET", "POST"])
def join():
    return "Welcome!"`,
        requests: [{ method: 'GET', path: '/join', expect: { status: 200, contains: 'Welcome!' } }]
      }
    },
    {
      title: 'Reading a missing field with square brackets (400 Bad Request)',
      md: 'The input in this form has an `id` but **no `name`**, so the browser sends nothing for it. Then `request.form["name"]` looks for a key that is not there. (The practice area shows the same thing: the box is on the page, but nothing arrives.)',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)

PAGE = """<form method="post" action="/join">
  <label for="name">Your name</label>
  <input type="text" id="name">
  <button type="submit">Join</button>
</form>"""


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        name = request.form["name"]
        return f"Welcome, {escape(name)}!"
    return PAGE`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: {}, expect: { status: 400 } }
        ]
      },
      error: `With --debug on your own computer, the debugger page ends with:
werkzeug.exceptions.BadRequestKeyError: 400 Bad Request: The browser (or proxy) sent a request that this server could not understand.
KeyError: 'name'

Without debug mode (and in the practice area), the server log shows:
POST /join  →  400 BAD REQUEST
and the browser shows: "Bad Request. The browser (or proxy) sent a request that this server could not understand."`,
      fix: 'Two fixes, and you should do both. **(1)** Add `name="name"` to the input, because a field with no `name` is never sent. **(2)** Read with `request.form.get("name", "")`, so a missing field gives an empty string you can validate instead of ending the request. The `KeyError: \'name\'` line tells you which key was missing.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)

PAGE = """<form method="post" action="/join">
  <label for="name">Your name</label>
  <input type="text" id="name" name="name">
  <button type="submit">Join</button>
</form>"""


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        name = request.form.get("name", "")
        return f"Welcome, {escape(name)}!"
    return PAGE`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: 'name="name"' } },
          { method: 'POST', path: '/join', data: { name: 'Ada' }, expect: { status: 200, contains: 'Welcome, Ada!' } },
          { method: 'POST', path: '/join', data: {}, expect: { status: 200, contains: 'Welcome, !' } }
        ]
      }
    },
    {
      title: 'Reading a POST from request.args (the value is always empty)',
      md: 'Data from a POST form lives in `request.form`. The query string, `request.args`, holds only what follows the `?` in the address, and a POST to `/join` has nothing there. Nothing crashes. The code finds an empty value every time, so the page keeps saying the name is missing even though the visitor typed one.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        name = request.args.get("name", "")
        if not name:
            return "Please enter your name."
        return f"Welcome, {escape(name)}!"
    return '<form method="post"><input type="text" name="name"><button>Join</button></form>'`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { name: 'Ada' }, expect: { status: 200, contains: 'Please enter your name.' } }
        ]
      },
      error: `(no error: the visitor types "Ada" and presses Join, and the page still says "Please enter your name.")`,
      fix: 'Match the place to the method: a **POST** form is read from `request.form`, and a **GET** form is read from `request.args`. When a value is mysteriously empty, check this first, and check that the input has a `name`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request
from markupsafe import escape

app = Flask(__name__)


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        name = request.form.get("name", "")
        if not name:
            return "Please enter your name."
        return f"Welcome, {escape(name)}!"
    return '<form method="post"><input type="text" name="name"><button>Join</button></form>'`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { name: 'Ada' }, expect: { status: 200, contains: 'Welcome, Ada!' } },
          { method: 'POST', path: '/join', data: { name: '' }, expect: { status: 200, contains: 'Please enter your name.' } }
        ]
      }
    },
    {
      title: 'Converting with int() without a try (ValueError, then a 500 page)',
      md: 'The visitor typed letters in the age box. `int("abc")` cannot make a number, and because nothing catches the error, Flask gives the visitor a `500 Internal Server Error` page. A form should never crash on bad input: bad input is normal.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        age = int(request.form.get("age", ""))
        return "You are " + str(age) + " years old."
    return '<form method="post"><input type="text" name="age"><button>Send</button></form>'`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { age: 'abc' } }
        ]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 9, in join
    age = int(request.form.get("age", ""))
ValueError: invalid literal for int() with base 10: 'abc'`,
      fix: 'The last line names the culprit: `int()` received `\'abc\'`. Wrap the conversion in `try` and `except ValueError`, and add a friendly message to your error list in the `except` branch, as in the lesson\'s main example. An empty box also raises this error (`invalid literal for int() with base 10: \'\'`), so the same `except` covers it.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, request

app = Flask(__name__)


@app.route("/join", methods=["GET", "POST"])
def join():
    if request.method == "POST":
        try:
            age = int(request.form.get("age", ""))
        except ValueError:
            return "Age must be a whole number, like 25."
        return "You are " + str(age) + " years old."
    return '<form method="post"><input type="text" name="age"><button>Send</button></form>'`,
        requests: [
          { method: 'GET', path: '/join', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/join', data: { age: 'abc' }, expect: { status: 200, contains: 'whole number' } },
          { method: 'POST', path: '/join', data: { age: '30' }, expect: { status: 200, contains: 'You are 30 years old.' } }
        ]
      }
    }
  ],
  project: {
    title: 'A feedback wall with a validated form',
    md: `Build a small **feedback site**. Visitors rate your site from 1 to 5 and leave a comment. The site checks the input, shows one error message **next to the field that caused it**, and keeps what the visitor typed. Good feedback appears on a "wall" page.

**Plan.**
1. Put the validation in its own function, \`check_feedback(form)\`. It returns the cleaned values and a **dictionary** of errors, with one entry per field that has a problem. Keeping validation apart from the route makes both easier to read.
2. The route \`/\` shows the form (GET) and handles it (POST). On success it stores the feedback in a list and shows a thank-you page.
3. The route \`/wall\` lists everything that was stored.
4. The form also has browser checks (\`required\`, \`min\`, \`max\`). They are helpful, but the server does not rely on them.

\`\`\`text
feedback-wall/
├── app.py
├── templates/
│   ├── base.html
│   ├── feedback.html
│   ├── thanks.html
│   └── wall.html
└── static/
    └── style.css
\`\`\`

**Two honest limits.** The list lives in your app's memory, so it is **empty again after a restart**. Module 5 replaces it with a database. And after a good submit the browser is showing the result of a POST, so a refresh would send the form again. Lesson [4.7](#/lesson/m4-7) fixes that with a redirect.

**Try this.** Press **Run app**. The browser's own \`required\` check stops an empty form before it reaches your server. To see your server checks at work, use the address bar: pick **POST**, keep the path \`/\`, and press **Go** (an empty POST). Or open \`templates/feedback.html\`, delete the word \`required\` from the inputs, press **Run app** again, and submit mistakes on purpose.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)

FEEDBACK = []


def check_feedback(form):
    """Return (values, errors). errors is empty when everything is fine."""
    name = form.get("name", "").strip()
    rating = form.get("rating", "").strip()
    comment = form.get("comment", "").strip()
    errors = {}

    if len(name) > 40:
        errors["name"] = "Keep your name to 40 characters or fewer."

    try:
        rating_number = int(rating)
        if rating_number < 1 or rating_number > 5:
            errors["rating"] = "Choose a rating from 1 to 5."
    except ValueError:
        errors["rating"] = "The rating must be a whole number."

    if len(comment) < 10:
        errors["comment"] = "Please write at least 10 characters."
    elif len(comment) > 200:
        errors["comment"] = "Please keep it to 200 characters or fewer (you wrote " + str(len(comment)) + ")."

    values = {"name": name, "rating": rating, "comment": comment}
    return values, errors


@app.route("/", methods=["GET", "POST"])
def feedback():
    values = {"name": "", "rating": "", "comment": ""}
    errors = {}

    if request.method == "POST":
        values, errors = check_feedback(request.form)
        if not errors:
            FEEDBACK.append(values)
            return render_template("thanks.html", name=values["name"] or "friend")

    return render_template("feedback.html", values=values, errors=errors)


@app.route("/wall")
def wall():
    return render_template("wall.html", entries=FEEDBACK)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Feedback{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('feedback') }}">Send feedback</a>
    <a href="{{ url_for('wall') }}">Feedback wall</a>
  </nav>
  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
        'templates/feedback.html': `{% extends "base.html" %}
{% block title %}Send feedback{% endblock %}
{% block content %}
<h1>Send us feedback</h1>

<form method="post" action="{{ url_for('feedback') }}">
  <label for="name">Name (optional)</label>
  <input type="text" id="name" name="name" value="{{ values.name }}" maxlength="40">
  {% if errors.name %}<p class="error">{{ errors.name }}</p>{% endif %}

  <label for="rating">Rating (1 to 5)</label>
  <input type="number" id="rating" name="rating" value="{{ values.rating }}" min="1" max="5" required>
  {% if errors.rating %}<p class="error">{{ errors.rating }}</p>{% endif %}

  <label for="comment">Comment</label>
  <textarea id="comment" name="comment" rows="4" required minlength="10" maxlength="200">{{ values.comment }}</textarea>
  {% if errors.comment %}<p class="error">{{ errors.comment }}</p>{% endif %}

  <button type="submit">Send</button>
</form>
{% endblock %}
`,
        'templates/thanks.html': `{% extends "base.html" %}
{% block title %}Thank you{% endblock %}
{% block content %}
<h1>Thank you, {{ name }}!</h1>
<p>Your feedback was saved.</p>
<p><a href="{{ url_for('wall') }}">See the feedback wall</a></p>
{% endblock %}
`,
        'templates/wall.html': `{% extends "base.html" %}
{% block title %}Feedback wall{% endblock %}
{% block content %}
<h1>What people said</h1>

{% if entries %}
  {% for entry in entries %}
  <blockquote>
    <p>{{ entry.comment }}</p>
    <footer>{{ entry.rating }} out of 5, from {{ entry.name or "someone who preferred not to say" }}</footer>
  </blockquote>
  {% endfor %}
{% else %}
  <p>No feedback yet. <a href="{{ url_for('feedback') }}">Be the first.</a></p>
{% endif %}
{% endblock %}
`,
        'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2a37;
  background: #f4f8ff;
}

nav {
  display: flex;
  gap: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #3b6fd4;
}

nav a {
  color: #2a52a3;
  font-weight: 600;
}

h1 {
  color: #2a52a3;
}

label {
  display: block;
  margin-top: 0.9rem;
  font-weight: 600;
}

input, textarea {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1.2rem;
  font-size: 1rem;
  background: #3b6fd4;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

.error {
  margin: 0.3rem 0 0;
  color: #b3261e;
  font-weight: 600;
}

blockquote {
  margin: 1rem 0;
  padding: 0.2rem 1rem;
  background: white;
  border-left: 5px solid #3b6fd4;
}

blockquote footer {
  color: #5a6678;
  font-style: italic;
  padding-bottom: 0.6rem;
}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Send us feedback', 'method="post"', 'name="comment"'] } },
        { method: 'GET', path: '/wall', expect: { status: 200, contains: 'No feedback yet.' } },
        { method: 'POST', path: '/', data: { name: '', rating: '9', comment: 'short' }, expect: { status: 200, contains: ['Choose a rating from 1 to 5.', 'Please write at least 10 characters.', '>short</textarea>'] } },
        { method: 'POST', path: '/', data: { name: 'Sam', rating: 'five', comment: 'Lovely site, thank you!' }, expect: { status: 200, contains: ['The rating must be a whole number.', 'value="Sam"', 'Lovely site, thank you!'] } },
        { method: 'POST', path: '/', data: { name: 'Sam', rating: '5', comment: 'Lovely site, thank you!' }, expect: { status: 200, contains: 'Thank you, Sam!' } },
        { method: 'GET', path: '/wall', expect: { status: 200, contains: ['Lovely site, thank you!', '5 out of 5, from Sam'] } }
      ],
      notes: {
        1: ['Imports `Flask`, `render_template`, and `request`.', 'The same three tools as in the main example.'],
        3: ['Creates the app.', 'Every route attaches to it.'],
        5: ['An empty list that will hold the feedback.', 'It lives in memory while the app runs, so it is emptied when the app restarts. A database (Module 5) fixes that.'],
        8: ['Defines a **helper function** that takes the form data and checks it.', 'Keeping the checks in one place leaves the route short and readable, and lets you reuse the checks later.'],
        9: ['A docstring: a one-line description of the function.', 'It tells the reader what comes back: the cleaned values and a dictionary of errors.'],
        10: ['Reads `name`, with `""` as the default, and removes extra spaces.', 'The optional name may be empty, so there is no "required" check for it.'],
        11: ['Reads `rating` as text.', 'It is still a string here, because everything from a form arrives as text.'],
        12: ['Reads `comment` the same way.', '`.get()` means a missing field gives `""`, never an error.'],
        13: ['Starts an empty dictionary of errors.', 'The keys will be field names, so each message can be shown next to its own field.'],
        15: ['Length check on the optional name.', 'Only names that are too long are a problem.'],
        16: ['Stores a message under the key `"name"`.', 'The template looks it up as `errors.name`.'],
        18: ['Starts a `try` block for the rating.', '`int()` raises `ValueError` for text that is not a whole number.'],
        19: ['Turns the text into a whole number.', 'On "five" or "", Python jumps to the `except` line.'],
        20: ['Range check: is the rating below 1 or above 5?', 'Allowed ratings are 1, 2, 3, 4, and 5.'],
        21: ['Stores the range message under `"rating"`.', 'The message states the allowed range.'],
        22: ['Catches the `ValueError`.', 'This covers an empty box, letters, and decimals.'],
        23: ['Stores the "not a number" message under `"rating"`.', 'Only one of the two rating messages can happen at a time.'],
        25: ['Required and minimum-length check for the comment.', 'An empty comment has length 0, so it also fails this check.'],
        26: ['Stores the message under `"comment"`.', 'It says what to do: write at least 10 characters.'],
        27: ['Maximum-length check, run only when the first check passed (`elif`).', 'A hand-made request can send a very long comment even though the browser limits typing.'],
        28: ['Stores a message that includes how many characters were sent.', '`str(len(comment))` turns the number into text so it can be joined to the sentence.'],
        30: ['Builds a dictionary of the cleaned values.', 'These are what we will save, and what we put back into the form after an error.'],
        31: ['Returns the values and the errors as a pair.', 'The caller unpacks them into two variables.'],
        34: ['Registers `/` for both GET and POST.', 'GET shows the form, POST handles it. The same shape as in the main example.'],
        35: ['Defines the view function `feedback()`.', 'Its name is the endpoint that `url_for("feedback")` uses.'],
        36: ['Starts with empty values.', 'A first visit shows an empty form.'],
        37: ['Starts with no errors.', 'An empty dictionary counts as false.'],
        39: ['Runs for a POST request only.', 'GET skips straight to showing the form.'],
        40: ['Calls the helper and unpacks the pair.', '`values` and `errors` are replaced by the checked results.'],
        41: ['If the `errors` dictionary is empty, everything passed.', 'Any message in it would make it true.'],
        42: ['Adds the good feedback to the list.', 'The wall page will show it.'],
        43: ['Shows the thank-you page and stops.', '`values["name"] or "friend"` uses "friend" when the name is empty. The `or` picks the first value that is not empty.'],
        45: ['Shows the form again, with the values and the errors.', 'On GET it is an empty form. After a failed POST it keeps the input and shows the messages.'],
        48: ['Registers the `/wall` page (GET only).', 'This page only displays things, so GET is right.'],
        49: ['Defines the view function `wall()`.', 'A different function name from `feedback`.'],
        50: ['Shows every saved entry.', 'The list is passed to the template under the name `entries`.'],
        53: ['The main guard.', 'Runs only for `python app.py`.'],
        54: ['Starts the development server with debug mode on.', 'Skipped by the practice area.']
      }
    },
    output: `Practice browser:
/ : "Send us feedback" with a name box, a rating box, and a comment box
After an empty POST: a red message under each broken field ("The rating must be a whole number." for an empty rating, "Please write at least 10 characters." for an empty comment), and anything typed is still in the boxes
After a good POST (name Sam, rating 5, a comment of at least 10 characters): "Thank you, Sam!"
/wall : the comment in a block, with "5 out of 5, from Sam" under it

Server log:
GET /  →  200 OK
POST /  form: {"name":"Sam","rating":"5","comment":"Lovely site, thank you!"}  →  200 OK
GET /wall  →  200 OK`
  },
  exercise: {
    md: `The picnic RSVP page below shows a form and has a template that already prints \`errors\` and keeps the typed \`name\` and \`guests\`. The **checking code** is missing, so every submit shows the form again, whatever was typed.

Your task, in **\`app.py\`**, inside the \`if request.method == "POST":\` block:

1. Read \`name\` and \`guests\` from \`request.form\` with \`.get()\` and \`""\` as the default, and remove extra spaces with \`.strip()\`.
2. If \`name\` is empty, add \`"Please enter your name."\` to \`errors\`.
3. Convert \`guests\` with \`int()\` inside \`try\`. If it raises \`ValueError\`, add \`"Guests must be a whole number."\`. If the number is below 1 or above 8, add \`"Guests must be between 1 and 8."\`
4. If \`errors\` is empty, return \`render_template("thanks.html", name=name, guests=guests_number)\`.

Press **Run app**, then submit the form empty, with \`abc\`, with \`12\`, and finally with a good name and \`3\`.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def rsvp():
    errors = []
    name = ""
    guests = ""

    if request.method == "POST":
        # Your code goes here (see the four steps above).
        pass

    return render_template("rsvp.html", errors=errors, name=name, guests=guests)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/rsvp.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Picnic RSVP</title>
</head>
<body>
  <h1>Picnic RSVP</h1>

  {% if errors %}
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
  {% endif %}

  <form method="post" action="{{ url_for('rsvp') }}">
    <p><label>Your name <input type="text" name="name" value="{{ name }}"></label></p>
    <p><label>Guests (1 to 8) <input type="text" name="guests" value="{{ guests }}"></label></p>
    <button type="submit">Send RSVP</button>
  </form>
</body>
</html>
`,
        'templates/thanks.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>See you there</title>
</head>
<body>
  <h1>See you there, {{ name }}!</h1>
  <p>We saved {{ guests }} seat(s) for you.</p>
  <p><a href="{{ url_for('rsvp') }}">Back to the form</a></p>
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Picnic RSVP' } }
      ]
    },
    hints: [
      'Read the two fields first: `name = request.form.get("name", "").strip()`, and the same for `guests`. These must be assigned to the **existing** variables, so the template can show them again.',
      'The required check is `if not name:` followed by `errors.append(...)`. The number check goes inside `try:`, with `except ValueError:` below it, exactly like the age check in the lesson.',
      'The final check is `if not errors:`. An empty list is false, so `not errors` is true when no rule failed. Return the thank-you page there. Remember that `guests_number` only exists if `int()` worked, which is the case when `errors` is empty.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def rsvp():
    errors = []
    name = ""
    guests = ""

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        guests = request.form.get("guests", "").strip()

        if not name:
            errors.append("Please enter your name.")

        try:
            guests_number = int(guests)
            if guests_number < 1 or guests_number > 8:
                errors.append("Guests must be between 1 and 8.")
        except ValueError:
            errors.append("Guests must be a whole number.")

        if not errors:
            return render_template("thanks.html", name=name, guests=guests_number)

    return render_template("rsvp.html", errors=errors, name=name, guests=guests)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/rsvp.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Picnic RSVP</title>
</head>
<body>
  <h1>Picnic RSVP</h1>

  {% if errors %}
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
  {% endif %}

  <form method="post" action="{{ url_for('rsvp') }}">
    <p><label>Your name <input type="text" name="name" value="{{ name }}"></label></p>
    <p><label>Guests (1 to 8) <input type="text" name="guests" value="{{ guests }}"></label></p>
    <button type="submit">Send RSVP</button>
  </form>
</body>
</html>
`,
        'templates/thanks.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>See you there</title>
</head>
<body>
  <h1>See you there, {{ name }}!</h1>
  <p>We saved {{ guests }} seat(s) for you.</p>
  <p><a href="{{ url_for('rsvp') }}">Back to the form</a></p>
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Picnic RSVP' } },
        { method: 'POST', path: '/', data: { name: '', guests: 'abc' }, expect: { status: 200, contains: ['Please enter your name.', 'Guests must be a whole number.'] } },
        { method: 'POST', path: '/', data: { name: 'Sam', guests: '12' }, expect: { status: 200, contains: ['Guests must be between 1 and 8.', 'value="Sam"', 'value="12"'] } },
        { method: 'POST', path: '/', data: { name: '  Sam  ', guests: '3' }, expect: { status: 200, contains: ['See you there, Sam!', '3 seat(s)'] } }
      ]
    },
    solutionMd: 'The route follows the same shape as the lesson: **read** both fields with `.get()` and `.strip()`, **check** each rule and collect messages in `errors`, and **decide** at the end. If `errors` is empty, the thank-you page is returned straight away. If not, the function falls through to the last line, which shows the form again with the messages, and with `name` and `guests` still filled in because they were assigned before the checks. The conversion sits inside `try` so that text such as `abc` becomes a friendly message and not a `ValueError` and a `500` page.',
    output: `Practice browser:
An empty name and "abc": "Please enter your name." and "Guests must be a whole number."
Name "Sam" and "12": "Guests must be between 1 and 8.", with Sam and 12 still in the boxes
Name "Sam" and "3": "See you there, Sam!" and "We saved 3 seat(s) for you."`
  },
  quiz: [
    {
      q: 'A page has one text box where visitors search for a recipe. Which `method` should the form use?',
      answer: 0,
      options: [
        ['`get`, because a search only looks things up and the result can be bookmarked and shared', 'Yes. The search words go into the address (`?q=soup`), the page is safe to refresh, and a friend can open the same link.'],
        ['`post`, because search words are private', 'No. Search words are not secrets, and POST would give up bookmarks and shareable links. Use POST when the request changes something.'],
        ['Either one, because they work identically', 'They both send data, but they differ in where it travels and in what it is meant for. Searches belong to GET.'],
        ['Neither, because forms cannot search', 'Forms can. A GET form is how most search boxes on the web work.']
      ]
    },
    {
      q: 'A POST form has `<input type="text" name="email">`. Which line reads it safely in Flask?',
      answer: 2,
      options: [
        ['`request.args.get("email", "")`', 'No. `request.args` holds the query string of the address. A POST sends its fields in the body, which is `request.form`.'],
        ['`request.form("email")`', 'No. `request.form` is not a function. You look a key up with `[ ]` or `.get(...)`.'],
        ['`request.form.get("email", "")`', 'Yes. It looks in the POST body and gives an empty string if the field is missing, so your code can check it without crashing.'],
        ['`request.email`', 'No. Flask does not create an attribute for each field. Look in `request.form` for the key.']
      ]
    },
    {
      q: 'Your form has `<input name="age" type="number" min="10" max="120" required>`. Why must the server still check the age?',
      answer: 1,
      options: [
        ['Because browsers ignore `min` and `max` on every page', 'Browsers do enforce them. But they are only there while a visitor uses that browser and that page.'],
        ['Because anyone can bypass the browser (developer tools, a script, a direct POST), and the server cannot tell the difference', 'Yes. Browser checks are a convenience for honest visitors. Only the server can guarantee that the data it uses is acceptable.'],
        ['Because Flask refuses to read an input that has `required`', 'No. Flask reads the field like any other. `required` is for the browser only.'],
        ['Because `int()` cannot read numbers from a form', 'It can, once you convert the text. The point is that bad or missing values can still arrive.']
      ]
    },
    {
      q: 'You submit a form and the page shows "Method Not Allowed. The method is not allowed for the requested URL." What should you check first?',
      answer: 3,
      options: [
        ['That the server is plugged in', 'The server answered, which is how you got this message. Nothing is wrong with the connection.'],
        ['That the template file exists', 'A missing template gives a different error (`TemplateNotFound`) and a `500`. This message is a `405`.'],
        ['That the visitor typed something in every box', 'Empty boxes are a validation matter. A `405` is about the method, not the content.'],
        ['That the route\'s `methods=` list includes the method the form uses, such as `"POST"`', 'Yes. A `405` means the address exists but does not accept that method. The `Allow` header lists what it does accept.']
      ]
    },
    {
      q: 'A visitor submits the sign-up form with an invalid age. What is the best thing for your app to do?',
      answer: 0,
      options: [
        ['Show the form again with a clear message, and with their other answers still filled in', 'Yes. The visitor sees what to fix and does not have to retype everything.'],
        ['Show a blank form with no explanation', 'This makes people guess what went wrong, and they have to retype everything.'],
        ['Let the app crash with a 500 error, so the mistake is obvious', 'A crash helps nobody. Bad input is normal, so your code should handle it politely.'],
        ['Save the form anyway and fix the data later', 'Bad data in your records is much harder to clean up later. Check before you save.']
      ]
    }
  ],
  recap: [
    'A form sends a request: **`method`** picks `GET` or `POST`, **`action`** says where, and every input needs a **`name`**, or its value is not sent.',
    '**GET** puts the data in the address (read it from `request.args`) and suits searches and lookups. **POST** puts it in the body (read it from `request.form`) and suits anything that changes something or is private.',
    'Read values with `.get("name", "")` so a missing field gives a default and not a `400` error. Everything arrives as **text**, so convert with `int()` inside `try` and `except ValueError`.',
    'One route can show and handle a form: `methods=["GET", "POST"]` plus `if request.method == "POST":`. A POST to a route without `"POST"` gives `405 Method Not Allowed`.',
    '**Validate on the server**: collect every problem in `errors`, show the form again with the messages, and keep what the visitor typed with `value="{{ name }}"`.',
    '**Browser checks** (`required`, `min`, `max`) are a convenience, never a protection. Anyone can skip them, so the server must always check. CSRF protection comes in lesson 7.4.'
  ]
};
