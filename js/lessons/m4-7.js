/* Module 4, lesson 7: Redirects, flash messages, and error pages. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-7'] = {
  id: 'm4-7',
  minutes: 40,
  goal: [
    'explain why refreshing the page after a form submit repeats the form, and fix it with the [[Post/Redirect/Get|post/redirect/get]] pattern',
    'send a [[redirect]] with `redirect(url_for(...))`, and say which [[status code]] Flask uses by default',
    'show a one-time [[flash message|flash message]] with `flash()` and `get_flashed_messages()`, with categories such as `success` and `error`',
    'explain what the [[secret key|secret key]] and the [[session]] are, and load a real key from an [[environment variable]]',
    'stop a request with [[abort|abort]](404) and build your own 404 and 500 pages with [[error handlers|error handler]]'
  ],
  analogy: {
    icon: '🏨',
    md: `Picture the front desk of a hotel.

- **You hand the clerk a form** to book a room. The clerk files it and, instead of reading out the whole booking again, says, "All done. Please go to the lounge, and my colleague will welcome you." You walk to the lounge. That clerk's instruction is a **redirect**. If you later press "repeat" on that moment, you do not book a second room. You only walk to the lounge again.
- Without the instruction, you would **stand at the desk** holding the receipt. If you pressed "repeat" now, the clerk would file your form a **second time**: two rooms, two charges. That is what happens when a web page answers a form directly, and the visitor refreshes.
- On the way to the lounge, the clerk slips a **sticky note** into your pocket: "Your booking is confirmed." The lounge host reads it out once, and then it is gone. That is a **flash message**: a note that travels between two requests and is shown a single time.
- If you ask for a room that does not exist, the clerk does not shrug and walk away. A good hotel hands you a **friendly card**: "We have no room 999. Here is where the lobby is." That is an **error page**.

Today you build all three: the instruction, the sticky note, and the friendly card.`
  },
  explain: `In lesson [4.6](#/lesson/m4-6) your forms worked, but there was a loose end. After a good submit, the app answered the \`POST\` request **directly** with a "Welcome" page. That looks fine, until the visitor presses the refresh button. This lesson fixes that loose end, and then makes your app feel finished by adding messages and proper error pages.

### The refresh problem

When a browser shows a page that was the answer to a \`POST\`, the browser remembers *how it got there*: "I sent this form data to \`/\`." If the visitor presses refresh (or F5), the browser asks whether to send the form data **again**. Most browsers show a warning such as "Confirm Form Resubmission" (the exact words differ between browsers). Many visitors click "Continue" without thinking, and the app handles the same \`POST\` a second time:

- a guestbook gets two copies of the same entry,
- an order form places two orders,
- a "delete" is repeated.

The cause is that the browser's *current page* is the result of a POST. We want the opposite: the current page should be a harmless **GET**, so that refreshing it only *looks again*.

### A redirect is a response that says "go there instead"

A [[redirect]] is a response that carries no page. It says: "I handled your request. Now please ask for **this other address**." The browser obeys by sending a **new request** to that address. For the redirects in this lesson, that request is always a \`GET\`. In Flask you write:

\`\`\`python
return redirect(url_for("home"))
\`\`\`

Two functions are involved:

- \`url_for("home")\` builds the address of the route whose view function is named \`home\` (lesson [4.3](#/lesson/m4-3)). It gives \`"/"\`.
- \`redirect("/")\` builds the redirect response. Its raw form looks like this:

\`\`\`http
HTTP/1.1 302 FOUND
Location: /
\`\`\`

The [[status code|status code]] says it is a redirect, and the \`Location\` [[header|header]] says where to go. (Flask also adds a short body with a link, for browsers that cannot follow redirects.)

Why \`url_for\` instead of typing \`"/"\`? Same reason as in lesson [4.5](#/lesson/m4-5): if you move or rename a route later, \`url_for\` follows the view function's name, while a typed address silently breaks.

### Which status code? 302 by default

| Code | Name | Meaning |
|---|---|---|
| \`302\` | FOUND | "Go to this other address." This is what \`redirect()\` sends **by default**. Browsers follow it with a GET. |
| \`303\` | SEE OTHER | "Go to this other address **and use GET**." Written \`redirect(url, code=303)\`. It says the same thing more precisely, and it also works. |

Both work for the pattern below. Other codes exist too, such as \`301\` for "this page moved permanently", but for form handling you will nearly always use the default \`302\`.

### The Post/Redirect/Get pattern

Putting the pieces together gives the standard way to handle a form that changes something. It has three steps, which is why it is called **[[Post/Redirect/Get|post/redirect/get]]**:

\`\`\`text
1. POST /      the browser sends the form
                -> your code saves the data, then answers: 302, Location: /
2. (the browser sees the redirect and does not show anything)
3. GET /       the browser asks for the page the redirect named
                -> your code shows the page, with status 200
\`\`\`

Now the page on screen is the result of a **GET**. Pressing refresh repeats step 3 and nothing else: the form is not sent twice. The address bar also shows the clean address, not the one that handled the form.

The rule of thumb:

> **If a POST succeeds and changed something, redirect. If a POST fails validation, show the form again** (as in lesson 4.6), so the visitor's input is not lost.

A small problem remains. The old code said "Welcome, Ada!" right after the POST. With a redirect, that sentence cannot travel in the same response, because the response carries no page. How does the next page know to say "Thanks, your entry was saved"? The answer is the flash message, coming up next.`,
  diagram: 'request-response',
  sections: [
    {
      h: 'Flash messages: a note that shows once',
      md: `A **[[flash message|flash message]]** is a short note, such as "Saved!", that your code stores in one request and that the **next** page shows once. Flask gives you two functions:

- \`flash("Saved!", "success")\` stores a message. The second value is a **category**, a label you choose. Common ones are \`success\`, \`info\`, \`warning\`, and \`error\`. If you leave it out, Flask uses the category \`"message"\`.
- \`get_flashed_messages(with_categories=true)\` fetches the waiting messages, **and removes them**. A message is shown once. Refresh the page and it is gone.

You write \`flash(...)\` in your view function, **right before the redirect**:

\`\`\`python
flash("Thanks for signing the guestbook!", "success")
return redirect(url_for("home"))
\`\`\`

and you show the messages in your **base template**, so that every page can display them without repeating code (template inheritance, lesson [4.4](#/lesson/m4-4)):

\`\`\`html
{% for category, text in get_flashed_messages(with_categories=true) %}
<p class="flash {{ category }}" role="status">{{ text }}</p>
{% endfor %}
\`\`\`

Read it from the top: the loop runs once for each waiting message. With \`with_categories=true\`, each message arrives as a **pair**, the category and the text, which the loop unpacks into two names. The category becomes a CSS class (\`flash success\`, \`flash error\`), so your stylesheet can color successes green and errors red. The \`get_flashed_messages\` function is available in every template, so you import nothing.

:::tip A message waits until some page asks for it
\`flash()\` only stores the message. It is shown by the first page that calls \`get_flashed_messages()\`. If your base template forgets the loop, the message sits in storage and may appear on a different page later. When a flash message never shows up, check the loop in \`base.html\`.
:::

### How does a message travel between two requests?

HTTP is [[stateless|stateless]] (lesson [3.1](#/lesson/m3-1)): the server forgets everything after answering. So Flask needs somewhere to keep the note while the browser is on its way to the second request. It uses the **[[session|session]]**: a small dictionary of information about one visitor, stored in a [[cookie|cookie]] in the visitor's browser. After \`flash()\` and \`redirect()\`, the redirect response carries a header like this:

\`\`\`text
Set-Cookie: session=eyJfZmxhc2hlcyI6W3siIHQiOlsic3VjY2VzcyIs...; HttpOnly; Path=/
\`\`\`

The browser stores the cookie and sends it back with the next request, \`GET /\`. Flask reads the note from it, shows it, and removes it. That is the whole journey.

What is inside the cookie? Flask writes the session as a text (JSON) and encodes it. Decoded, the first part looks like this, and anyone can decode it:

\`\`\`json
{"_flashes": [{" t": ["success", "Thanks for signing the guestbook!"]}]}
\`\`\`

So the cookie is **readable but protected from changes**: Flask adds a **signature**, a code worked out from the contents and from a private value that only your server knows. If a visitor edits the text, the signature no longer matches and Flask ignores the cookie. That private value is the secret key.`
    },
    {
      h: 'The secret key, and why it comes from the environment',
      md: `The signature needs a private value, and Flask will refuse to use the session without one. You give it with \`app.secret_key\`:

\`\`\`python
app.secret_key = "dev-only-change-me"
\`\`\`

Without it, \`flash()\` stops with \`RuntimeError: The session is unavailable because no secret key was set.\` (you will see the full message in the mistakes section).

A [[secret key|secret key]] is like the stamp a bank uses on its checks. Anyone can look at a check, but only the bank owns the stamp, so a forged check stands out. If someone learned your key, they could **create cookies that your server would trust**: they could pretend to be any visitor.

That is why the **real** key must never be written in a file you share. The usual rule is:

- On your own computer, a plain placeholder in the code is fine while you learn.
- On a real website, the key comes from an **[[environment variable|environment variable]]**: a named value stored in the computer's settings, outside your code, so it never lands in Git or on GitHub.

Python reads an environment variable with \`os.environ.get\`:

\`\`\`python
import os

app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")
\`\`\`

- \`import os\` brings in Python's module for talking to the operating system (lesson [2.11](#/lesson/m2-11)).
- \`os.environ\` is a dictionary of all the environment variables.
- \`.get("SECRET_KEY", "dev-only-change-me")\` looks up \`SECRET_KEY\`, and uses the placeholder if no such variable exists. On your laptop, you set nothing, and the placeholder is used. On a real host, you set \`SECRET_KEY\`, and the real value wins, with no code change.

:::warn Placeholders must never reach a live site
If a real site accidentally runs with \`"dev-only-change-me"\`, anyone who reads this lesson could forge its cookies. Deployment (lesson [7.5](#/lesson/m7-5)) sets a real value, and security basics (lesson [7.4](#/lesson/m7-4)) show how to make the app refuse to start without one.
:::

### Making and setting a real key

A good key is long and random. Python can make one for you. The command prints 64 random characters, different every time:

\`\`\`terminal
(.venv) $ python -c 'import secrets; print(secrets.token_hex(32))'
7a92b6bdcff7f833730a5ac31dc06db808fb4c14a067ad6bfcb3e39723d755a8
\`\`\`

- \`python -c '...'\` runs the short piece of Python code between the quotes, and then exits. The \`-c\` flag means "the next thing is code, not a file name".
- \`secrets\` is Python's module for random values that are safe to use for security. \`token_hex(32)\` makes 32 random bytes and writes them as 64 hexadecimal characters.

Then you hand the key to your app **in the terminal where you start it**. Pick the tab for your computer:`,
      tabs: [
        {
          label: 'Windows (PowerShell)',
          md: `\`\`\`terminal
PS C:\\Users\\sam\\guestbook> $env:SECRET_KEY = "paste-your-long-random-text-here"
PS C:\\Users\\sam\\guestbook> flask --app app run --debug
\`\`\`

- \`$env:SECRET_KEY = "..."\` creates an environment variable named \`SECRET_KEY\`, for this PowerShell window only. Closing the window forgets it, so set it again in a new window.
- The second line starts the app as before. Python now finds \`SECRET_KEY\` in \`os.environ\`.`
        },
        {
          label: 'macOS and Linux',
          md: `\`\`\`terminal
$ export SECRET_KEY="paste-your-long-random-text-here"
$ flask --app app run --debug
\`\`\`

- \`export SECRET_KEY="..."\` creates an environment variable named \`SECRET_KEY\` for this terminal window and for the programs it starts. Closing the window forgets it.
- The second line starts the app as before. Python now finds \`SECRET_KEY\` in \`os.environ\`.`
        }
      ]
    },
    {
      h: 'Error pages: abort, 404, and 500',
      md: `Errors are clues, not failures, and a good app turns them into helpful pages. You already know that visiting a path that matches no route gives Flask's plain \`404 Not Found\` page. This section shows how to **trigger** an error on purpose and how to **design** the page that appears.

### abort(): stop and report an error

Imagine the route \`/entry/<int:number>\` from lesson [4.3](#/lesson/m4-3). The path \`/entry/99\` matches the route, but there is no entry 99. Your view function should say so. The [[abort|abort]] function stops the function immediately and answers with the status you give:

\`\`\`python
from flask import abort

if number < 1 or number > len(ENTRIES):
    abort(404)
\`\`\`

Nothing after \`abort(404)\` runs. Flask answers \`404 NOT FOUND\`. The code looks the same for other statuses, such as \`abort(403)\` for "you are not allowed".

### An error handler: your own page for an error

By default, \`abort(404)\` shows Flask's plain page. To show **your own** page, register an **[[error handler|error handler]]**: a function that Flask calls when a given status happens.

\`\`\`python
@app.errorhandler(404)
def page_not_found(error):
    return render_template("error.html", code=404, title="Page not found"), 404
\`\`\`

- \`@app.errorhandler(404)\` is a decorator, like \`@app.route\`. It says: "when a 404 happens, call the function below."
- The function receives one argument, the error object. You must accept it, even if you do not use it.
- The \`return\` has **two** values: the page, and then the **status code** \`404\`. Flask turns the pair into a response.

:::warn Do not forget the number after the comma
If you write \`return render_template("error.html")\` with no \`, 404\`, Flask sends your friendly page with status \`200 OK\`, as if it were a normal page. Visitors may not notice, but browsers, search engines, and tools such as link checkers believe the page exists. The mistakes section shows this.
:::

### A 500 page for crashes

A \`500 Internal Server Error\` means your own code raised an error that nothing caught, such as a \`ZeroDivisionError\`. You can register a handler for it too, with the same shape:

\`\`\`python
@app.errorhandler(500)
def server_error(error):
    return render_template("error.html", code=500, title="Something went wrong"), 500
\`\`\`

Keep that page short and calm: say it is not the visitor's fault, and never show Python error details on it.

:::note Debug mode shows the debugger, not your 500 page
While \`--debug\` is on, Flask lets the crash through to the **interactive debugger page** (lesson [4.2](#/lesson/m4-2)), because while you are building, you want to see the real error. Your 500 handler is used only when debug mode is **off**, which is how a real site runs. The practice area works similarly: it shows you the traceback in the server log and does not call your 500 handler. To see your 500 page on your own computer, add a temporary route that divides by zero and start the app **without** \`--debug\`: \`flask --app app run\`. The terminal still prints the traceback, and the browser shows your page. 404 handlers work the same with or without debug mode.
:::

### One template for all errors

Notice that both handlers render the same template, \`error.html\`, with different words. The template extends \`base.html\`, so errors keep the site's look and navigation:

\`\`\`html
{% extends "base.html" %}
{% block title %}{{ code }} {{ title }}{% endblock %}
{% block content %}
<h1>{{ code }}: {{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('home') }}">Back to the guestbook</a></p>
{% endblock %}
\`\`\`

Always include a link back to somewhere useful. An error page with no way out is a dead end.`
    },
    {
      h: 'The project folder',
      md: `Here is the project you will run in this lesson, a small guestbook. It uses everything from this lesson, plus the form from lesson 4.6.

\`\`\`text
guestbook/
├── app.py                  <- routes, flash, redirects, error handlers
├── templates/
│   ├── base.html           <- the page frame, and the flash message loop
│   ├── home.html           <- the form and the list of entries
│   ├── entry.html          <- one entry (abort(404) when it does not exist)
│   └── error.html          <- shared by the 404 and 500 handlers
└── static/
    └── style.css
\`\`\`

The features:

- **\`/\`** shows the list and a sign-in form. A bad submit shows the form again with errors (lesson 4.6). A good submit saves the entry, flashes a green note, and **redirects** to \`/\`.
- **\`/clear\`** (POST only) empties the list, flashes a blue note, and redirects.
- **\`/entry/<number>\`** shows one entry, or answers \`404\` with your own error page.`
    },
    {
      h: 'Running it on your own computer',
      md: `Start the app the usual way. The log shows the two-step dance of a redirect, a \`302\` for the POST and then a \`200\` for the GET that follows it:

\`\`\`terminal
(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
127.0.0.1 - - [21/Dec/2026 11:02:05] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:10] "POST / HTTP/1.1" 302 -
127.0.0.1 - - [21/Dec/2026 11:02:10] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 11:02:31] "GET /entry/99 HTTP/1.1" 404 -
\`\`\`

- The \`POST /\` line ends in \`302\`: the visitor's browser got a redirect, and no page.
- The very next line, \`GET /\`, has the **same time**. That is the browser following the redirect on its own.
- If you refresh the page now, you will only add one more \`GET /\` line. The \`POST\` is not repeated.
- \`GET /entry/99\` ends in \`404\`, and the visitor sees your friendly error page.

If you have set \`SECRET_KEY\` as shown above, the app uses it. If not, it uses the placeholder, and everything works for learning.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `import os

from flask import Flask, abort, flash, redirect, render_template, request, url_for

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")

ENTRIES = []


@app.route("/", methods=["GET", "POST"])
def home():
    errors = []
    name = ""
    message = ""

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        message = request.form.get("message", "").strip()

        if not name:
            errors.append("Please enter your name.")
        if len(message) < 3:
            errors.append("Your message must have at least 3 characters.")

        if not errors:
            ENTRIES.append({"name": name, "message": message})
            flash("Thanks for signing the guestbook!", "success")
            return redirect(url_for("home"))

    return render_template("home.html", entries=ENTRIES, errors=errors, name=name, message=message)


@app.route("/clear", methods=["POST"])
def clear():
    ENTRIES.clear()
    flash("The guestbook is empty again.", "info")
    return redirect(url_for("home"))


@app.route("/entry/<int:number>")
def show_entry(number):
    if number < 1 or number > len(ENTRIES):
        abort(404)
    return render_template("entry.html", number=number, entry=ENTRIES[number - 1])


@app.errorhandler(404)
def page_not_found(error):
    text = "That page does not exist. Check the address, or go back to the guestbook."
    return render_template("error.html", code=404, title="Page not found", message=text), 404


@app.errorhandler(500)
def server_error(error):
    text = "Our app made a mistake. It is not your fault. Please try again later."
    return render_template("error.html", code=500, title="Something went wrong", message=text), 500


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Guestbook{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('home') }}">Guestbook</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
      'templates/home.html': `{% extends "base.html" %}
{% block title %}Guestbook{% endblock %}
{% block content %}
<h1>Guestbook</h1>

{% if errors %}
<div class="errors" role="alert">
  <ul>
    {% for error in errors %}
    <li>{{ error }}</li>
    {% endfor %}
  </ul>
</div>
{% endif %}

<form method="post" action="{{ url_for('home') }}">
  <label for="name">Your name</label>
  <input type="text" id="name" name="name" value="{{ name }}">

  <label for="message">Your message</label>
  <input type="text" id="message" name="message" value="{{ message }}">

  <button type="submit">Sign the guestbook</button>
</form>

<h2>Entries</h2>
{% if entries %}
<ol>
  {% for entry in entries %}
  <li><a href="{{ url_for('show_entry', number=loop.index) }}">{{ entry.name }}</a>: {{ entry.message }}</li>
  {% endfor %}
</ol>

<form method="post" action="{{ url_for('clear') }}">
  <button type="submit" class="secondary">Clear the guestbook</button>
</form>
{% else %}
<p>No entries yet. Be the first!</p>
{% endif %}
{% endblock %}
`,
      'templates/entry.html': `{% extends "base.html" %}
{% block title %}Entry {{ number }}{% endblock %}
{% block content %}
<h1>Entry {{ number }}</h1>
<p><strong>{{ entry.name }}</strong> wrote:</p>
<blockquote>{{ entry.message }}</blockquote>
<p><a href="{{ url_for('home') }}">Back to the guestbook</a></p>
{% endblock %}
`,
      'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ code }} {{ title }}{% endblock %}
{% block content %}
<h1>{{ code }}: {{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('home') }}">Back to the guestbook</a></p>
{% endblock %}
`,
      'static/style.css': `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1e2a24;
  background: #f6fbf7;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #2e8b57;
}

nav a {
  color: #1f6b41;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #1f6b41;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #2e8b57;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.secondary {
  background: #6b7a72;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #dff3e6;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e1eefb;
  border-left: 5px solid #2f6db5;
}

.flash.error {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
}

.errors {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
  padding: 0.2rem 1rem;
  margin: 1rem 0;
}

blockquote {
  margin: 1rem 0;
  padding: 0.4rem 1rem;
  background: white;
  border-left: 5px solid #2e8b57;
}
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Guestbook', 'No entries yet', 'method="post"'] } },
      { method: 'POST', path: '/', data: { name: '', message: 'hi' }, expect: { status: 200, contains: ['Please enter your name.', 'at least 3 characters'] } },
      { method: 'POST', path: '/', data: { name: 'Ada', message: 'Hello there!' }, expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Thanks for signing the guestbook!', 'class="flash success"', 'Ada', 'Hello there!'] } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Ada', 'Hello there!'] } },
      { method: 'GET', path: '/entry/1', expect: { status: 200, contains: ['Entry 1', 'Hello there!'] } },
      { method: 'GET', path: '/entry/99', expect: { status: 404, contains: ['Page not found', 'Back to the guestbook'] } },
      { method: 'POST', path: '/clear', expect: { status: 302, location: '/' } },
      { method: 'GET', path: '/', expect: { status: 200, contains: ['The guestbook is empty again.', 'class="flash info"', 'No entries yet'] } },
      { method: 'GET', path: '/clear', expect: { status: 405 } }
    ],
    notes: {
      1: ['Imports Python\'s `os` module, which talks to the operating system.', 'We need it for `os.environ`, the dictionary of environment variables.'],
      3: ['Imports the Flask tools this lesson uses: `abort`, `flash`, `redirect`, and `url_for` are new.', 'You need each of them in the file where you call it. A missing import gives a `NameError`.'],
      5: ['Creates the app.', 'Everything attaches to it.'],
      6: ['Sets the **secret key** that Flask uses to sign the session cookie. It reads `SECRET_KEY` from the environment, and falls back to the placeholder when it is not set.', 'Flash messages travel in the session, and the session needs a key. On a real site, you set `SECRET_KEY` outside the code, and the placeholder is never used.'],
      8: ['An empty list that holds the guestbook entries.', 'It lives in memory, so it is emptied when the app restarts. Module 5 adds a database.'],
      11: ['Registers `/` for both GET and POST.', 'GET shows the page. POST receives the form, as in lesson 4.6.'],
      12: ['Defines the view function `home()`.', 'Its name is the endpoint that `url_for("home")` finds.'],
      13: ['Starts an empty list for error messages.', 'It collects every problem with a submit.'],
      14: ['Starts `name` as an empty string.', 'It will hold what the visitor typed, so the form can keep it after an error.'],
      15: ['Starts `message` as an empty string.', 'The same idea for the second box.'],
      17: ['Runs the block only for a POST.', 'A GET request skips straight to showing the page.'],
      18: ['Reads the name, with `""` as the default, and removes extra spaces.', 'Reading with `.get()` means a missing field is an empty string, never a crash.'],
      19: ['Reads the message in the same way.', 'The keys must match the `name=` attributes in `home.html`.'],
      21: ['Required check for the name.', 'An empty string counts as false.'],
      22: ['Adds a friendly message.', 'It says what to do.'],
      23: ['Length check for the message.', 'A message shorter than 3 characters is rejected.'],
      24: ['Adds the message for that rule.', 'Both rules are checked, so the visitor can see every problem at once.'],
      26: ['If there are no errors, the input is good.', 'An empty list counts as false, so `not errors` means "no problems".'],
      27: ['Saves the entry as a dictionary in the list.', 'This is the step that **changes something**, which is why this POST must end with a redirect.'],
      28: ['Stores a one-time message with the category `"success"`.', 'It goes into the session, and the next page will show it once. This line is what needs the secret key.'],
      29: ['Sends a **redirect** to the address of `home`, which is `/`, with status `302 FOUND`.', 'The browser then asks for `/` with a GET. Refreshing that page can no longer repeat the form. Write `return`, or the redirect is thrown away.'],
      31: ['Shows the page: a first visit (GET), or a POST that had errors.', 'It passes the entries, the errors, and the typed values. After an error the form is shown again with the input kept (no redirect here).'],
      34: ['Registers `/clear`, for POST only.', 'Something that deletes data must not be a GET: a link or a crawler could trigger it. A GET to this address gives `405`.'],
      35: ['Defines the view function `clear()`.', 'The page has a form with a button that sends a POST here.'],
      36: ['Removes every entry from the list.', '`.clear()` empties the list in place, so no `global` line is needed.'],
      37: ['Stores a one-time message in the category `"info"`.', 'A different category gets a different color in the stylesheet.'],
      38: ['Redirects back to the home page.', 'Same pattern: change something, then redirect.'],
      41: ['Registers `/entry/<int:number>`: the part after `/entry/` must be a whole number, and it arrives in the function as `number`.', 'This is the URL variable from lesson 4.3. `/entry/abc` matches no route at all and gives a 404.'],
      42: ['Defines the view function `show_entry(number)`.', 'The function is not named `entry`, to avoid mixing it up with the template variable of the same name.'],
      43: ['Checks whether the number is outside the existing entries (below 1, or past the end).', 'A number such as 99 matches the route, but no entry has that number.'],
      44: ['Stops the function and answers `404 NOT FOUND`.', 'Nothing after `abort(404)` runs, and the 404 handler below builds the page.'],
      45: ['Renders one entry.', 'The list position is `number - 1`, because lists start at 0 and the entries are numbered from 1.'],
      48: ['Registers a function that Flask calls whenever a 404 happens, from `abort(404)` or from an address that matches no route.', 'It is a decorator, like `@app.route`.'],
      49: ['Defines the handler. It receives the error object as `error`.', 'You must accept the argument, even though this function does not use it.'],
      50: ['Stores the message text in a variable.', 'It keeps the next line short.'],
      51: ['Renders `error.html` and returns the page **together with the status 404**.', 'The `, 404` is a second value in a pair. Without it, Flask sends your page with status `200 OK`.'],
      54: ['Registers a handler for `500` errors: a crash in your own code.', 'It is called only when debug mode is off. In debug mode Flask shows the debugger page instead. The practice area also lets crashes show their traceback, so you cannot trigger this page here. You will see it on your own computer without `--debug`.'],
      55: ['Defines the handler.', 'Same shape as the 404 handler.'],
      56: ['Stores a calm message.', 'It does not blame the visitor and does not show Python details.'],
      57: ['Returns the page together with the status 500.', 'The second value keeps the status honest.'],
      60: ['Runs only when you start the file with `python app.py`.', 'The usual guard.'],
      61: ['Starts the development server with debug mode on.', 'For your own computer only.']
    }
  },
  walkthrough: `Press **Run app** and try these steps in order. Watch the **server log** under the practice browser after each one. Here is the trace for the most interesting moment, a **good POST** to \`/\`:

1. You type \`Ada\` and \`Hello there!\` and press **Sign the guestbook**. The browser sends \`POST /\` with the body \`name=Ada&message=Hello+there%21\`.
2. Flask finds the route for \`/\`, sees that \`POST\` is allowed, and calls \`home()\`.
3. \`home()\` reads both fields and checks them. Both rules pass, so \`errors\` stays empty.
4. The entry is added to \`ENTRIES\`.
5. \`flash("Thanks for signing the guestbook!", "success")\` stores the message in the **session**. Flask signs the session with \`app.secret_key\`.
6. \`url_for("home")\` builds the address \`/\`, and \`redirect("/")\` builds a response: status \`302 FOUND\`, header \`Location: /\`, and a \`Set-Cookie: session=...\` header that carries the note. No page is sent.
7. The practice log shows \`POST /  form: {...}  →  302 FOUND\`, and then \`(redirect: the browser now visits /)\`. A real browser does the same without being asked.
8. The browser sends **a new request**, \`GET /\`, together with the cookie.
9. Flask calls \`home()\` again. This time \`request.method\` is \`GET\`, so it goes straight to the last line and renders \`home.html\`.
10. \`base.html\` calls \`get_flashed_messages(with_categories=true)\`. Flask reads the note from the cookie, hands it to the template, and **removes it** from the session. The page gets a green \`<p class="flash success">\`.
11. Flask sends the page with status \`200\`. The browser shows a green note and the new entry.
12. You press refresh. The browser repeats only \`GET /\`. There is no note (it was used up), and no duplicate entry (no POST was sent).

For a **missing entry**, the trace is shorter. \`GET /entry/99\` matches the route, \`show_entry(99)\` finds that 99 is past the end of the list, and \`abort(404)\` stops it. Flask looks for an error handler for 404, finds \`page_not_found\`, renders \`error.html\`, and sends it with status \`404 NOT FOUND\`.

Also try: submit the form with an empty name. You get status \`200\` and an error box, and **no redirect**, because nothing was saved. Finally, set the method box to \`POST\`, the path to \`/clear\`, and press **Go** to see the second redirect, with its blue note.`,
  output: `Practice browser, in order:

/ : "Guestbook", the form, and "No entries yet. Be the first!"
POST with an empty name and the message "hi": a red box with "Please enter your name." and "Your message must have at least 3 characters.", and the typed message is still in the box
POST with name Ada and message "Hello there!": the page / appears again with a green note "Thanks for signing the guestbook!" above a list with one entry, "Ada: Hello there!"
Refreshing /: the green note is gone, and the list still has one entry
/entry/1 : "Entry 1", "Ada wrote:", and the message
/entry/99 : "404: Page not found" with a link back to the guestbook
POST /clear : a blue note "The guestbook is empty again."

Server log (practice area):
GET /  →  200 OK
POST /  form: {"name":"","message":"hi"}  →  200 OK
POST /  form: {"name":"Ada","message":"Hello there!"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /  →  200 OK
GET /entry/1  →  200 OK
GET /entry/99  →  404 NOT FOUND
POST /clear  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /clear  →  405 METHOD NOT ALLOWED`,
  mistakes: [
    {
      title: 'Using flash() without a secret key (RuntimeError)',
      md: 'Flash messages live in the session, and the session needs a secret key to sign its cookie. The app starts and the home page works. The error appears at the moment `flash()` runs, which is when someone submits the form.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, flash, redirect, url_for

app = Flask(__name__)


@app.route("/")
def home():
    return "Home"


@app.route("/save", methods=["POST"])
def save():
    flash("Saved!", "success")
    return redirect(url_for("home"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/save' }
        ]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 13, in save
    flash("Saved!", "success")
  ...
RuntimeError: The session is unavailable because no secret key was set.  Set the secret_key on the application to something unique and secret.`,
      fix: 'The message is a direct instruction. Set `app.secret_key` right after you create the app. For learning, a placeholder is fine. For a real site, read it from the environment, as in the lesson: `app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")`, with `import os` at the top.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, flash, redirect, url_for

app = Flask(__name__)
app.secret_key = "dev-only-change-me"


@app.route("/")
def home():
    return "Home"


@app.route("/save", methods=["POST"])
def save():
    flash("Saved!", "success")
    return redirect(url_for("home"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/save', expect: { status: 302, location: '/' } }
        ]
      }
    },
    {
      title: 'A typo in the name given to url_for (BuildError)',
      md: '`url_for` takes the **name of the view function**, not the address. Here the function is called `home`, but the code asks for `hom`. The error appears when the redirect runs, and Flask even suggests the fix.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for

app = Flask(__name__)


@app.route("/")
def home():
    return "Home"


@app.route("/save", methods=["POST"])
def save():
    return redirect(url_for("hom"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/save' }
        ]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 13, in save
    return redirect(url_for("hom"))
  ...
werkzeug.routing.exceptions.BuildError: Could not build url for endpoint 'hom'. Did you mean 'home' instead?`,
      fix: 'Read the last line: *"Did you mean \'home\' instead?"* is the fix. The endpoint name is the name after `def`. If you rename a view function, search your code and templates for every `url_for` that mentions the old name.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, url_for

app = Flask(__name__)


@app.route("/")
def home():
    return "Home"


@app.route("/save", methods=["POST"])
def save():
    return redirect(url_for("home"))`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'Home' } },
          { method: 'POST', path: '/save', expect: { status: 302, location: '/' } }
        ]
      }
    },
    {
      title: 'Forgetting `return` before redirect() (no error, but no redirect)',
      md: '`redirect(...)` only **builds** a response. If you do not `return` it, Python throws it away and the function carries on to the last line, which answers the POST with a normal page. Everything seems to work, but the refresh problem is back.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from markupsafe import escape

app = Flask(__name__)

NAMES = []


@app.route("/", methods=["GET", "POST"])
def home():
    if request.method == "POST":
        NAMES.append(request.form.get("name", "friend"))
        redirect(url_for("home"))
    items = ""
    for name in NAMES:
        items += f"<li>{escape(name)}</li>"
    return f'<ul>{items}</ul><form method="post"><input name="name"><button>Add</button></form>'`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/', data: { name: 'Ada' }, expect: { status: 200, contains: '<li>Ada</li>' } }
        ]
      },
      error: `(no error: the log shows  POST /  →  200 OK  instead of  POST /  →  302 FOUND, the address bar still shows the POST page, and refreshing adds Ada a second time)`,
      fix: 'Add `return` in front of `redirect(...)`. A quick test is the server log: after a good POST you should see `302`, followed by a `GET` line, not a `200`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, redirect, request, url_for
from markupsafe import escape

app = Flask(__name__)

NAMES = []


@app.route("/", methods=["GET", "POST"])
def home():
    if request.method == "POST":
        NAMES.append(request.form.get("name", "friend"))
        return redirect(url_for("home"))
    items = ""
    for name in NAMES:
        items += f"<li>{escape(name)}</li>"
    return f'<ul>{items}</ul><form method="post"><input name="name"><button>Add</button></form>'`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '<form' } },
          { method: 'POST', path: '/', data: { name: 'Ada' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: '<li>Ada</li>' } }
        ]
      }
    },
    {
      title: 'An error handler that forgets the status code (a 404 page that says 200)',
      md: 'The friendly page appears, so it looks like the handler works. But a handler that returns only the page sends the status `200 OK`, as if the page existed. Browsers, search engines, and link checkers are told the wrong thing.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Home</h1>"


@app.errorhandler(404)
def page_not_found(error):
    return "<h1>Page not found</h1><p>Try the home page.</p>"`,
        requests: [
          { method: 'GET', path: '/nope', expect: { status: 200, contains: 'Page not found' } }
        ]
      },
      error: `(no error: the page looks right, but the log shows  GET /nope  →  200 OK  where it should say  404 NOT FOUND)`,
      fix: 'Return a pair: the page, then the status. Write `return "<h1>Page not found</h1>", 404`, or `return render_template("error.html"), 404` when you use a template.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return "<h1>Home</h1>"


@app.errorhandler(404)
def page_not_found(error):
    return "<h1>Page not found</h1><p>Try the home page.</p>", 404`,
        requests: [
          { method: 'GET', path: '/nope', expect: { status: 404, contains: 'Page not found' } }
        ]
      }
    },
    {
      title: 'Using abort() without importing it (NameError)',
      md: '`abort` is a Flask function, so it must be imported like `flash` and `redirect`. The app starts normally, and the error only appears when a visitor reaches the `abort(404)` line.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

USERS = {"ada": "Ada Lovelace"}


@app.route("/user/<name>")
def user(name):
    if name not in USERS:
        abort(404)
    return USERS[name]`,
        requests: [
          { method: 'GET', path: '/user/ada', expect: { status: 200, contains: 'Ada Lovelace' } },
          { method: 'GET', path: '/user/zed' }
        ]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 11, in user
    abort(404)
NameError: name 'abort' is not defined`,
      fix: 'Add `abort` to the import line: `from flask import Flask, abort`. Whenever you see `NameError: name \'...\' is not defined`, check the imports first. Note that the visit to `/user/ada` worked: the error hides until the `abort` line actually runs.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort

app = Flask(__name__)

USERS = {"ada": "Ada Lovelace"}


@app.route("/user/<name>")
def user(name):
    if name not in USERS:
        abort(404)
    return USERS[name]`,
        requests: [
          { method: 'GET', path: '/user/ada', expect: { status: 200, contains: 'Ada Lovelace' } },
          { method: 'GET', path: '/user/zed', expect: { status: 404 } }
        ]
      }
    }
  ],
  project: {
    title: 'A reading list with redirects, flash messages, and 404 pages',
    md: `Build a **reading list**. Visitors add books and remove them. Every change is followed by a redirect and a flash message. Asking for a book that does not exist gives your own 404 page.

This project shows the *other* way to report a problem. In the guestbook, a bad form was shown again with errors. Here, a bad form **flashes an error and redirects**. That keeps the code short, and the visitor sees a red note. The price is that what they typed is lost. Both ways are common. Use "show the form again" when the form is long, and "flash and redirect" when it is short.

**Plan.**
1. Keep the books in a **dictionary** whose keys are the book numbers, so each book has an id that URLs can use: \`/book/3\`.
2. \`POST /add\` checks the title and the page count. On any problem it flashes an \`error\` message and redirects back to the list. On success it flashes \`success\` and redirects to the **new book's own page**. This shows that a redirect can go to *any* address, not only the page you came from.
3. \`GET /book/<id>\` shows one book, or calls \`abort(404)\`.
4. \`POST /book/<id>/delete\` removes a book, flashes \`info\`, and redirects to the list. Deleting a book that is already gone also gives a 404.
5. Handlers for 404 and 500 render one \`error.html\`.

\`\`\`text
reading-list/
├── app.py
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── book.html
│   └── error.html
└── static/
    └── style.css
\`\`\`

**Try this.** Press **Run app**. Add a book with an empty title (a red note), then with pages \`abc\` (another red note), then a real one (a green note and the new book's page). Delete it with the button on its page (a blue note). Then type \`/book/99\` in the address bar.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `import os

from flask import Flask, abort, flash, redirect, render_template, request, url_for

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-only-change-me")

BOOKS = {
    1: {"title": "Frankenstein", "pages": 280},
    2: {"title": "The Hobbit", "pages": 310},
}


@app.route("/")
def index():
    return render_template("index.html", books=BOOKS)


@app.route("/add", methods=["POST"])
def add():
    title = request.form.get("title", "").strip()
    pages = request.form.get("pages", "").strip()

    if not title:
        flash("Please enter a title.", "error")
        return redirect(url_for("index"))

    try:
        page_count = int(pages)
    except ValueError:
        flash("Pages must be a whole number.", "error")
        return redirect(url_for("index"))

    if page_count < 1 or page_count > 2000:
        flash("Pages must be between 1 and 2000.", "error")
        return redirect(url_for("index"))

    book_id = max(BOOKS, default=0) + 1
    BOOKS[book_id] = {"title": title, "pages": page_count}
    flash("Added " + title + ".", "success")
    return redirect(url_for("show_book", book_id=book_id))


@app.route("/book/<int:book_id>")
def show_book(book_id):
    book = BOOKS.get(book_id)
    if book is None:
        abort(404)
    return render_template("book.html", book_id=book_id, book=book)


@app.route("/book/<int:book_id>/delete", methods=["POST"])
def delete_book(book_id):
    book = BOOKS.pop(book_id, None)
    if book is None:
        abort(404)
    flash("Removed " + book["title"] + ".", "info")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    text = "We could not find that page. Maybe the book was removed."
    return render_template("error.html", code=404, title="Page not found", message=text), 404


@app.errorhandler(500)
def server_error(error):
    text = "Something broke on our side. Please try again later."
    return render_template("error.html", code=500, title="Something went wrong", message=text), 500


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{% block title %}Reading list{% endblock %}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <nav>
    <a href="{{ url_for('index') }}">Reading list</a>
  </nav>

  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}" role="status">{{ text }}</p>
  {% endfor %}

  <main>
    {% block content %}{% endblock %}
  </main>
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block title %}Reading list{% endblock %}
{% block content %}
<h1>My reading list</h1>

{% if books %}
<ul>
  {% for book_id, book in books.items() %}
  <li><a href="{{ url_for('show_book', book_id=book_id) }}">{{ book.title }}</a> ({{ book.pages }} pages)</li>
  {% endfor %}
</ul>
{% else %}
<p>The list is empty. Add your first book below.</p>
{% endif %}

<h2>Add a book</h2>
<form method="post" action="{{ url_for('add') }}">
  <label for="title">Title</label>
  <input type="text" id="title" name="title">

  <label for="pages">Pages</label>
  <input type="text" id="pages" name="pages">

  <button type="submit">Add book</button>
</form>
{% endblock %}
`,
        'templates/book.html': `{% extends "base.html" %}
{% block title %}{{ book.title }}{% endblock %}
{% block content %}
<h1>{{ book.title }}</h1>
<p>{{ book.pages }} pages</p>

<form method="post" action="{{ url_for('delete_book', book_id=book_id) }}">
  <button type="submit" class="danger">Remove from the list</button>
</form>

<p><a href="{{ url_for('index') }}">Back to the list</a></p>
{% endblock %}
`,
        'templates/error.html': `{% extends "base.html" %}
{% block title %}{{ code }} {{ title }}{% endblock %}
{% block content %}
<h1>{{ code }}: {{ title }}</h1>
<p>{{ message }}</p>
<p><a href="{{ url_for('index') }}">Back to the reading list</a></p>
{% endblock %}
`,
        'static/style.css': `body {
  font-family: Georgia, serif;
  max-width: 34rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #2a2233;
  background: #faf7ff;
}

nav {
  padding-bottom: 0.6rem;
  border-bottom: 2px solid #7c4dbd;
}

nav a {
  color: #5b2f9a;
  font-weight: 700;
  text-decoration: none;
}

h1 {
  color: #5b2f9a;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input[type="text"] {
  padding: 0.4rem;
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

button {
  margin-top: 1rem;
  padding: 0.45rem 1rem;
  font-size: 1rem;
  background: #7c4dbd;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button.danger {
  background: #b3261e;
}

.flash {
  padding: 0.6rem 1rem;
  margin: 1rem 0;
  border-radius: 0.3rem;
  font-weight: 600;
}

.flash.success {
  background: #e3f6e8;
  border-left: 5px solid #2e8b57;
}

.flash.info {
  background: #e4eefb;
  border-left: 5px solid #2f6db5;
}

.flash.error {
  background: #fde8e4;
  border-left: 5px solid #c0392b;
}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['My reading list', 'Frankenstein', 'The Hobbit'] } },
        { method: 'POST', path: '/add', data: { title: '', pages: '100' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Please enter a title.', 'class="flash error"'] } },
        { method: 'POST', path: '/add', data: { title: 'Dune', pages: 'abc' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Pages must be a whole number.' } },
        { method: 'POST', path: '/add', data: { title: 'Dune', pages: '5000' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Pages must be between 1 and 2000.' } },
        { method: 'POST', path: '/add', data: { title: 'Dune', pages: '600' }, expect: { status: 302, location: '/book/3' } },
        { method: 'GET', path: '/book/3', expect: { status: 200, contains: ['Dune', '600 pages', 'Added Dune.', 'class="flash success"'] } },
        { method: 'GET', path: '/book/99', expect: { status: 404, contains: ['Page not found', 'Back to the reading list'] } },
        { method: 'POST', path: '/book/3/delete', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Removed Dune.', 'class="flash info"'] } },
        { method: 'POST', path: '/book/3/delete', expect: { status: 404 } },
        { method: 'GET', path: '/book/3/delete', expect: { status: 405 } }
      ],
      notes: {
        1: ['Imports `os` for the environment variable.', 'Same pattern as in the guestbook.'],
        3: ['Imports the Flask tools: `abort`, `flash`, `redirect`, `url_for`, and the usual three.', 'One import line, one place to check when you see a `NameError`.'],
        5: ['Creates the app.', 'Everything attaches to it.'],
        6: ['Sets the secret key from the environment, with a development placeholder.', 'Flash messages need it. A real site sets `SECRET_KEY` outside the code.'],
        8: ['Starts a dictionary of books. Each key is a book number, each value is a small dictionary.', 'A dictionary gives every book an id that can go in a URL (`/book/2`).'],
        9: ['Book number 1.', 'The inner dictionary holds the title and the page count.'],
        10: ['Book number 2.', 'New ids come from `max(...)` below. If you delete the book with the highest number, the next book gets that number again. A database (Module 5) can avoid this.'],
        11: ['Closes the dictionary.', 'End of the data.'],
        14: ['Registers the home page (GET only).', 'It shows the list and the add form.'],
        15: ['Defines the view function `index()`.', 'Its name is the endpoint for `url_for("index")`.'],
        16: ['Renders the list page and passes the dictionary.', 'The template loops over `books.items()` to get each id and book.'],
        19: ['Registers `/add` for POST only.', 'Adding something changes data, so it must be a POST. The form on the home page sends here.'],
        20: ['Defines the view function `add()`.', 'It never shows a page itself. It always ends in a redirect.'],
        21: ['Reads the title, with `""` as the default.', '`.strip()` removes extra spaces.'],
        22: ['Reads the page count as text.', 'It becomes a number below.'],
        24: ['Required check for the title.', 'An empty string is false.'],
        25: ['Stores an **error** note.', 'The category `"error"` becomes the red style.'],
        26: ['Redirects back to the list, and stops.', 'The error note appears there once. The `return` is essential.'],
        28: ['Starts a `try` block for the page count.', '`int()` raises `ValueError` for text such as "abc".'],
        29: ['Converts the text to a whole number.', 'On bad text, Python jumps to `except`.'],
        30: ['Catches the `ValueError`.', 'An empty box, letters, and decimals all end up here.'],
        31: ['Stores the "not a number" note.', 'Another `error` note.'],
        32: ['Redirects back to the list.', 'Same pattern as the missing title.'],
        34: ['Range check on the page count.', 'The number is valid as a number, but not as a page count.'],
        35: ['Stores the range note.', 'It states the allowed range.'],
        36: ['Redirects back to the list.', 'Three different problems, one way of reporting them.'],
        38: ['Works out the new book number: the largest existing key plus one.', '`max(BOOKS, default=0)` looks at the dictionary keys. `default=0` is used when the dictionary is empty, so the first book gets number 1.'],
        39: ['Adds the new book to the dictionary.', 'This is the step that changes data.'],
        40: ['Stores a **success** note that includes the title.', 'Joining strings with `+` builds the sentence.'],
        41: ['Redirects to the new book\'s own page, for example `/book/3`.', '`url_for("show_book", book_id=book_id)` fills in the URL variable. A redirect can go to any address.'],
        44: ['Registers `/book/<int:book_id>`.', 'The number in the address arrives in the function as `book_id`.'],
        45: ['Defines the view function `show_book(book_id)`.', 'Its name is the endpoint for `url_for("show_book", ...)`.'],
        46: ['Looks the book up. `.get()` returns `None` when the key is missing.', 'Using `.get()` avoids a `KeyError` for ids that do not exist.'],
        47: ['If there is no such book...', '`is None` is the usual way to test for "nothing found".'],
        48: ['...stop with a 404.', 'The 404 handler below shows the friendly page.'],
        49: ['Shows the book page.', 'Passes both the id (for the delete form) and the book.'],
        52: ['Registers `/book/<int:book_id>/delete` for POST only.', 'Deleting must not be a GET: a crawler following links could delete your data.'],
        53: ['Defines the view function `delete_book(book_id)`.', 'Same URL variable as above.'],
        54: ['Removes the book from the dictionary and gives it back, or gives `None` if there was no such book.', '`.pop(key, None)` is a deletion and a lookup in one step, and the `None` stops it from raising `KeyError`.'],
        55: ['If nothing was removed...', 'The book is already gone, or never existed.'],
        56: ['...answer with a 404.', 'A second press of the same delete button would arrive here.'],
        57: ['Stores an **info** note, using the title of the removed book.', 'The book dictionary is still in the variable `book`, so we can still read its title.'],
        58: ['Redirects to the list.', 'Change something, then redirect.'],
        61: ['Registers the 404 handler.', 'It runs for `abort(404)` and for addresses that match no route.'],
        62: ['Defines the handler. It receives the error object.', 'The argument is required, even if unused.'],
        63: ['Stores the message text.', 'It mentions the most likely cause for this app.'],
        64: ['Returns the error page together with the status `404`.', 'The second value keeps the status honest.'],
        67: ['Registers the 500 handler.', 'It is used only when debug mode is off.'],
        68: ['Defines the handler.', 'Same shape.'],
        69: ['Stores a calm message.', 'It does not show any Python details.'],
        70: ['Returns the page together with the status `500`.', 'Do not forget the second value.'],
        73: ['Runs only for `python app.py`.', 'The usual guard.'],
        74: ['Starts the development server with debug mode on.', 'For your own computer only.']
      }
    },
    output: `Practice browser:
/ : "My reading list" with Frankenstein (280 pages) and The Hobbit (310 pages), and a form to add a book
Add with an empty title: the list again, with a red note "Please enter a title."
Add with pages "abc": a red note "Pages must be a whole number."
Add Dune with 600 pages: the page of the new book, "Dune", "600 pages", with a green note "Added Dune."
Remove it: the list again, with a blue note "Removed Dune."
/book/99 : "404: Page not found" with a link back to the reading list

Server log:
GET /  →  200 OK
POST /add  form: {"title":"Dune","pages":"600"}  →  302 FOUND
  (redirect: the browser now visits /book/3)
GET /book/3  →  200 OK
POST /book/3/delete  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /book/99  →  404 NOT FOUND`
  },
  exercise: {
    md: `A shopping list app already works, but it has the problems you learned to fix in this lesson. Add the missing pieces in **\`app.py\`**, following the four \`TODO\` comments. The templates are finished: \`base.html\` already shows flash messages, and \`404.html\` is ready.

1. **TODO 1.** Set \`app.secret_key\` (a placeholder is fine).
2. **TODO 2.** In \`add()\`, when the item is empty, flash \`"Please type an item."\` in the category \`"error"\` and redirect back to the list. Remember to \`return\`.
3. **TODO 3.** After adding an item, flash \`"Added "\` followed by the item and a full stop, in the category \`"success"\`, and redirect to the list.
4. **TODO 4.** Add a 404 error handler that returns \`render_template("404.html"), 404\`.

Press **Run app**, add some items, and check three things: a green note appears, the note disappears when you refresh, and \`/nothing\` shows your own page.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, flash, redirect, render_template, request, url_for

app = Flask(__name__)
# TODO 1: set app.secret_key here

ITEMS = ["milk", "bread"]


@app.route("/")
def index():
    return render_template("index.html", items=ITEMS)


@app.route("/add", methods=["POST"])
def add():
    item = request.form.get("item", "").strip()
    # TODO 2: if item is empty, flash an error and redirect to the list
    ITEMS.append(item)
    # TODO 3: flash a success note and redirect to the list
    return render_template("index.html", items=ITEMS)


# TODO 4: add an error handler for 404 here


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Shopping list{% endblock %}</title>
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Shopping list</h1>

<ul>
  {% for item in items %}
  <li>{{ item }}</li>
  {% endfor %}
</ul>

<form method="post" action="{{ url_for('add') }}">
  <input type="text" name="item" placeholder="milk, eggs, ...">
  <button type="submit">Add</button>
</form>
{% endblock %}
`,
        'templates/404.html': `{% extends "base.html" %}
{% block title %}Page not found{% endblock %}
{% block content %}
<h1>Page not found</h1>
<p>That page is not on this list. <a href="{{ url_for('index') }}">Back to the shopping list</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Shopping list' } }
      ]
    },
    hints: [
      'TODO 1 is one line, right after `app = Flask(__name__)`: `app.secret_key = "dev-only-change-me"`.',
      'For TODO 2, use `if not item:` and, inside it, two lines: `flash("Please type an item.", "error")` and `return redirect(url_for("index"))`. The `return` ends the function, so the empty item is never added.',
      'For TODO 3, replace the last line of `add()`. Keep `ITEMS.append(item)`, then `flash("Added " + item + ".", "success")` and `return redirect(url_for("index"))`.',
      'TODO 4 is a decorator and a function: `@app.errorhandler(404)`, then `def page_not_found(error):`, and inside it `return render_template("404.html"), 404`. Do not forget the `, 404` after the template.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, flash, redirect, render_template, request, url_for

app = Flask(__name__)
app.secret_key = "dev-only-change-me"

ITEMS = ["milk", "bread"]


@app.route("/")
def index():
    return render_template("index.html", items=ITEMS)


@app.route("/add", methods=["POST"])
def add():
    item = request.form.get("item", "").strip()
    if not item:
        flash("Please type an item.", "error")
        return redirect(url_for("index"))
    ITEMS.append(item)
    flash("Added " + item + ".", "success")
    return redirect(url_for("index"))


@app.errorhandler(404)
def page_not_found(error):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Shopping list{% endblock %}</title>
</head>
<body>
  {% for category, text in get_flashed_messages(with_categories=true) %}
  <p class="flash {{ category }}">{{ category|upper }}: {{ text }}</p>
  {% endfor %}

  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}
{% block content %}
<h1>Shopping list</h1>

<ul>
  {% for item in items %}
  <li>{{ item }}</li>
  {% endfor %}
</ul>

<form method="post" action="{{ url_for('add') }}">
  <input type="text" name="item" placeholder="milk, eggs, ...">
  <button type="submit">Add</button>
</form>
{% endblock %}
`,
        'templates/404.html': `{% extends "base.html" %}
{% block title %}Page not found{% endblock %}
{% block content %}
<h1>Page not found</h1>
<p>That page is not on this list. <a href="{{ url_for('index') }}">Back to the shopping list</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Shopping list' } },
        { method: 'POST', path: '/add', data: { item: '' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['ERROR: Please type an item.'] } },
        { method: 'POST', path: '/add', data: { item: 'eggs' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['SUCCESS: Added eggs.', '<li>eggs</li>'] } },
        { method: 'GET', path: '/nothing', expect: { status: 404, contains: 'Page not found' } }
      ]
    },
    solutionMd: 'Each fix applies one idea from the lesson. The **secret key** lets `flash()` store notes in the session. The **empty-item** branch reports the problem with an `error` note and a `return redirect(...)` that ends the function before anything is added. The **success** path changes the list, flashes a note, and redirects, so the page the visitor ends on is a GET and refreshing it cannot add the item twice. The **404 handler** returns a pair, the page and the number 404, so the visitor sees your page and the status is honest.',
    output: `Practice browser:
After an empty submit: the list, with the line "ERROR: Please type an item."
After adding eggs: the list with eggs at the end, and the line "SUCCESS: Added eggs." (gone after a refresh)
/nothing : "Page not found" with a link back to the shopping list

Server log:
POST /add  form: {"item":"eggs"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /nothing  →  404 NOT FOUND`
  },
  quiz: [
    {
      q: 'A visitor adds an entry with a form and the app answers the POST directly with a "Saved!" page. They press refresh. What can go wrong?',
      answer: 1,
      options: [
        ['Nothing, because refreshing only reloads pictures', 'A refresh repeats the last request the browser made. After a POST, that request is the POST.'],
        ['The browser may send the POST again, and the entry is saved twice', 'Yes. The page on screen is the answer to a POST, so a refresh can send the same form data again. Post/Redirect/Get avoids this by making the final page a GET.'],
        ['The server forgets the entry', 'Refreshing does not delete anything. The risk is the opposite: doing it twice.'],
        ['Flask raises a `RuntimeError`', 'Flask has no problem with it. The repeated POST is handled a second time.']
      ]
    },
    {
      q: 'What does `return redirect(url_for("home"))` send to the browser?',
      answer: 2,
      options: [
        ['The HTML of the home page with status `200 OK`', 'No. A redirect carries no page. The browser fetches the home page with a second request.'],
        ['A `404 NOT FOUND` page', 'No. A 404 means "no such page". A redirect says "go to this other address".'],
        ['Status `302 FOUND` with a `Location` header holding the address of `home`, so the browser asks for that address with a GET', 'Yes. Flask uses `302` by default, and the browser follows the `Location` header on its own.'],
        ['A message telling the visitor to type the new address', 'Browsers follow redirects automatically, so the visitor does not have to do anything.']
      ]
    },
    {
      q: 'You call `flash("Saved!", "success")` and the app crashes with `RuntimeError: The session is unavailable because no secret key was set.` What is the fix?',
      answer: 0,
      options: [
        ['Set `app.secret_key` to a private value, because flash messages are stored in the signed session cookie', 'Yes. The session needs a key to sign its cookie. On a real site, read the key from an environment variable.'],
        ['Add `import flash` at the top', 'The import is fine here: the error comes from running `flash()`, not from finding it. A missing import would give a `NameError`.'],
        ['Turn on debug mode', 'Debug mode does not provide a secret key. It would only show you the same error in more detail.'],
        ['Return the message from the view function instead', 'A returned string becomes the page. Flash messages are a separate tool that works across a redirect, and they need the key.']
      ]
    },
    {
      q: 'Where should the real secret key of a live website come from?',
      answer: 3,
      options: [
        ['It should be typed directly into `app.py`, and `app.py` committed to Git', 'No. Anyone who sees your repository would see the key and could forge cookies.'],
        ['It should be the word `secret`, so it is quick to remember', 'A guessable key defeats the purpose. Use a long random value.'],
        ['It should be sent to visitors in a flash message', 'Never. The key must stay private to the server.'],
        ['It should come from an environment variable, read with `os.environ.get("SECRET_KEY", ...)`', 'Yes. The value lives outside your code and outside Git, and the placeholder is used only on your own computer.']
      ]
    },
    {
      q: 'You write an error handler for 404 that ends with `return render_template("404.html")`. What is the problem?',
      answer: 1,
      options: [
        ['Flask refuses to start with that line', 'The app starts and the page appears. The problem is quieter.'],
        ['The page is sent with status `200 OK`, so browsers and search engines think it is a real page. It needs `, 404` after the template.', 'Yes. A handler must return the page together with the status code. Without it, Flask uses the default status, which is 200.'],
        ['Handlers cannot render templates', 'They can. Most real sites build their error pages with templates.'],
        ['The handler will also catch every 500 error', 'A handler registered for 404 only receives 404 errors. A 500 needs its own handler.']
      ]
    }
  ],
  recap: [
    'After a **POST** that changes something, answer with a **redirect** (`return redirect(url_for("home"))`). The browser then makes a GET, so a refresh cannot repeat the form. This is the **Post/Redirect/Get** pattern.',
    '`redirect()` sends status **`302 FOUND`** by default, with a `Location` header. Use `url_for` with the view function\'s name. If a POST fails validation, show the form again instead.',
    '`flash("text", "category")` stores a one-time note, and `get_flashed_messages(with_categories=true)` in `base.html` shows it once. The note travels in the **session**, a signed cookie.',
    'The session needs `app.secret_key`. Use a placeholder in code while learning, and read the real value from an **environment variable** with `os.environ.get("SECRET_KEY", ...)`. Never commit the real key.',
    '`abort(404)` stops a view with an error. `@app.errorhandler(404)` builds your own page, and it must `return page, 404` so the status stays honest. A 500 handler works only when debug mode is off, because debug mode shows the debugger instead.'
  ]
};
