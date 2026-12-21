/* Module 4, lesson 3: Routes and URL variables. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-3'] = {
  id: 'm4-3',
  minutes: 40,
  goal: [
    'write one [[route]] that answers many addresses by using a [[URL variable|url variable]] such as `/plant/<int:plant_id>`',
    'choose a [[converter]] (`string`, `int`, `float`, `path`, `uuid`) and say what each one accepts',
    'build links with [[url_for()|url_for]] instead of typing paths by hand, and explain what an [[endpoint]] is',
    'predict what happens with a [[trailing slash]] (a redirect for `/blog/`, a 404 for `/contact/`)',
    'answer `404 Not Found` for an item that does not exist, using [[abort]], and recognize and fix six common routing errors'
  ],
  analogy: {
    icon: '📚',
    md: `Picture a small library with a front desk and a map on the wall.

- Some signs are **fixed**: *"Poetry: aisle 4"* and *"Café: ground floor"*. Each sign names one place. Those are the fixed routes you wrote in lesson 4.2.
- But there is also a sign that says **"Ask for any book by its number"**. You say *"book 12"* or *"book 87"*, and the librarian fetches that one. One sign, hundreds of possible requests. That is a **URL variable**: a blank in the address that the visitor fills in.
- If you ask for *"book 99"* and no such book exists, the librarian answers **"we do not have that one"**. That is a \`404 Not Found\`.
- The **map on the wall** is \`url_for\`. Instead of memorizing aisle numbers, you ask the map *"where is Poetry?"* and it points the way. If the library moves Poetry to another aisle, the map is updated and nobody gets lost.

In this lesson you teach Flask all four: fixed signs, fill-in-the-blank signs, "we do not have that", and the map.`
  },
  explain: `In lesson 4.2 every [[route]] was a **fixed** path: \`/\` and \`/about\`. That is fine for a few pages. But imagine a site with 500 plants, or a profile page for every member. You would never write 500 routes by hand. You want **one route** that answers **many addresses**: \`/plant/1\`, \`/plant/2\`, \`/plant/3\`, and so on. Flask does this with **URL variables**.

### A URL variable: \`<name>\`

Put a word in angle brackets inside the path, and Flask treats that part of the address as a blank to fill in:

\`\`\`python
@app.route("/hello/<name>")
def hello(name):
    return f"<h1>Hello, {escape(name)}!</h1>"
\`\`\`

Here is how it works, step by step:

1. The **angle brackets** \`<name>\` mark the changing part. Everything else in the path (\`/hello/\`) must match exactly.
2. Whatever the visitor typed in that spot is captured as text. For \`/hello/Sam\`, the captured text is \`"Sam"\`.
3. Flask **calls your [[view function|view function]] with that value as a keyword argument**: \`hello(name="Sam")\`. This is the "arguments" promised at the end of lesson 4.2. The function must therefore have a [[parameter]] with **exactly the same name** as the one in the angle brackets.

| Address typed | Matches \`/hello/<name>\`? | What Flask does |
|---|---|---|
| \`/hello/Sam\` | Yes | calls \`hello(name="Sam")\` |
| \`/hello/Sam%20Lee\` | Yes | the browser writes a space as \`%20\`, and Flask turns it back: \`hello(name="Sam Lee")\` |
| \`/hello/\` | No | the blank is empty, so Flask answers \`404 Not Found\` |
| \`/hello/Sam/Lee\` | No | a plain variable stops at the next \`/\`, so Flask answers \`404 Not Found\` |

:::warn What is escape(name) doing there?
The visitor can type **anything** in that blank, including HTML such as \`<b>\` or even \`<script>\` tags. If you paste visitor text straight into a page, the browser would treat it as real page code. That mistake has a name, cross-site scripting, and it is a real security hole. \`escape()\` (from the \`markupsafe\` package that Flask installs) changes the dangerous characters into harmless text, a step called [[escaping]]. Wrap every piece of visitor-controlled text in \`escape()\` while you build HTML by hand. In lesson 4.4 you will meet templates, which do this for you automatically.
:::

### Many addresses, one view function

The same function now answers \`/hello/Sam\`, \`/hello/Ada\`, and \`/hello/Mo\`. Only the argument changes. The route list from the diagram below shows where the blank sits. Flask compares the incoming path with each pattern, and when one fits, it calls the matching view function with the captured values.`,
  diagram: 'flask-route',
  sections: [
    {
      h: 'Converters: telling Flask what kind of value to accept',
      md: `A plain \`<name>\` accepts any text without a slash, and hands it over as a string. Often you want something stricter: a plant number should be a whole number, not the word "banana". For that, write a **[[converter|converter]]** before the name, separated by a colon: \`<int:plant_id>\`.

A converter does two jobs:

1. **It filters.** If the visitor's text does not fit, the route does not match, and Flask answers \`404 Not Found\` **before your code runs**.
2. **It converts.** Your function receives a real Python value of the right type, such as an \`int\`, not a string of digits.

| Converter | Accepts | Example route | Your function receives |
|---|---|---|---|
| \`string\` (the default) | any text, but no \`/\` | \`/hello/<name>\` | a string |
| \`int\` | whole numbers without a minus sign: \`7\`, \`0\`, \`007\` | \`/plant/<int:plant_id>\` | an \`int\` (\`007\` arrives as \`7\`) |
| \`float\` | numbers that **have a decimal point**: \`2.50\` yes, \`2\` no | \`/price/<float:amount>\` | a \`float\` |
| \`path\` | any text, **including** slashes | \`/files/<path:subpath>\` | a string such as \`"docs/2026/report.pdf"\` |
| \`uuid\` | a UUID such as \`12345678-1234-5678-1234-567812345678\` | \`/u/<uuid:token>\` | a \`uuid.UUID\` object |

With the route \`/plant/<int:plant_id>\`:

- \`/plant/2\` matches, and the function receives the number \`2\`.
- \`/plant/abc\`, \`/plant/-1\`, and \`/plant/2.5\` do **not** match, so each gives \`404 Not Found\`.

You will use \`int\` the most (ids from a database in Module 5 are whole numbers), then \`path\` for file-like addresses. \`float\` and \`uuid\` are rarer.

:::tip Checking the type yourself
Because \`<int:plant_id>\` already guarantees a number, you never need to write \`int(plant_id)\` in your function. Without the converter, you receive a **string**, and \`"5" + 1\` raises a \`TypeError\`. You will see that exact error in the mistakes section.
:::`
    },
    {
      h: 'Two routes, one view function',
      md: `You can stack several \`@app.route\` lines above one function. Each line adds one more address that leads to it. This is handy when a variable is optional:

\`\`\`python
@app.route("/hello/")
@app.route("/hello/<name>")
def hello(name="friend"):
    return f"<h1>Hello, {escape(name)}!</h1>"
\`\`\`

- Visiting \`/hello/\` matches the first route. It has no variable, so Flask calls \`hello()\`, and the **default value** (\`name="friend"\`, from lesson 2.8) is used: *Hello, friend!*
- Visiting \`/hello/Sam\` matches the second route and calls \`hello(name="Sam")\`.

Both routes belong to **one** view function, so they share one name, and later you will see why that matters: the name is the [[endpoint|endpoint]] that \`url_for\` uses.`
    },
    {
      h: 'Building links with url_for',
      md: `So far you typed links by hand: \`<a href="/about">\`. That works until you rename a path. Imagine you change \`/plant/<int:plant_id>\` to \`/plants/<int:plant_id>\` because it reads better. Every hand-typed \`href="/plant/2"\` in your code is now wrong, and you must find them all.

Flask solves this with \`url_for()\`. You give it the **name of a view function**, and it builds the URL from the route list. The route list is the one place that knows the real paths.

\`\`\`python
from flask import url_for
\`\`\`

The word you pass is the [[endpoint|endpoint]]. By default, **an endpoint is the name of the view function** (\`home\`, \`hello\`, \`show_plant\`). If the route has variables, you pass a value for each one as a **keyword argument**:

| Call | Result |
|---|---|
| \`url_for("home")\` | \`/\` |
| \`url_for("hello")\` | \`/hello/\` |
| \`url_for("hello", name="Sam")\` | \`/hello/Sam\` |
| \`url_for("show_plant", plant_id=2)\` | \`/plant/2\` |
| \`url_for("show_path", subpath="docs/a.txt")\` | \`/files/docs/a.txt\` |
| \`url_for("show_plant", plant_id=2, lang="fr")\` | \`/plant/2?lang=fr\` |

Look at the last two rows. A keyword argument that matches a variable in the route fills that blank. Any **extra** keyword argument that does not match a variable is added at the end as a [[query string|query string]]. You will read query strings in lesson 4.6.

Notice two details:

- You pass the **function name** (\`"show_plant"\`), never the path (\`"/plant/2"\`).
- The route and the function sit together in your file, so you can find the name by looking at the \`def\` line under the \`@app.route\`.

If you misspell the endpoint, or forget a value the route needs, \`url_for\` raises a \`BuildError\`. Its message is a good clue, as you will see in the mistakes section. When a link must lead to a page that has several routes (like \`hello\` above), Flask picks the route whose variables you supplied.

In lesson 4.4 you will call \`url_for\` **inside templates**, and in lesson 4.5 you will use it for stylesheets and images.`
    },
    {
      h: 'Trailing slashes: /blog/ versus /contact',
      md: `A [[trailing slash|trailing slash]] is a \`/\` at the very end of a path. In Flask, whether your route is written **with** or **without** it changes how it behaves. The idea comes from the way computers store files: a path with a slash at the end is like a **folder** (it holds other pages), and a path without one is like a **file** (a single page).

| Route written as | Visit \`/blog/\` | Visit \`/blog\` |
|---|---|---|
| \`@app.route("/blog/")\` (with slash) | \`200 OK\` | \`308 PERMANENT REDIRECT\` to \`/blog/\`, then \`200 OK\` |

| Route written as | Visit \`/contact\` | Visit \`/contact/\` |
|---|---|---|
| \`@app.route("/contact")\` (no slash) | \`200 OK\` | \`404 NOT FOUND\` |

In words:

- **A route with a slash** also answers without it. Flask replies with a [[redirect|redirect]] (status \`308\`): "this page lives at \`/blog/\`", and the browser follows automatically. Visitors who forget the slash still arrive.
- **A route without a slash** does **not** answer when the visitor adds one. The address \`/contact/\` is a different address, and nothing is registered for it, so you get \`404\`.

A good habit: write pages that stand alone (\`/about\`, \`/contact\`) without a slash, and sections that hold other pages (\`/blog/\`) with one. Then build every link with \`url_for\` so that nobody, including you, ever types the slash by hand.`
    },
    {
      h: 'When the item does not exist: abort(404)',
      md: `A route like \`/plant/<int:plant_id>\` matches **any** whole number, even \`/plant/99999\`, for a plant that does not exist. Your function runs, looks in the data, and finds nothing. What should it send back?

The honest answer is a \`404 Not Found\` [[status code|status code]], the same message the visitor gets for a path that has no route at all. Flask gives you a tool for this: [[abort|abort]].

\`\`\`python
from flask import abort

plant = PLANTS.get(plant_id)
if plant is None:
    abort(404)
\`\`\`

- \`PLANTS.get(plant_id)\` looks up a key in a [[dictionary]] and gives back \`None\` when the key is missing. (Writing \`PLANTS[plant_id]\` would crash with a \`KeyError\` instead. You will see that in the mistakes section.)
- \`abort(404)\` **stops the view function immediately** and makes Flask send the standard "Not Found" page. You do not need a \`return\` after it.

Why not return a friendly message with status \`200\`? Because status codes are how browsers, search engines, and other programs learn what happened. A missing plant that answers \`200 OK\` tells them "everything is fine", which is not true. Lesson 4.7 shows how to design your own 404 page, and how to handle other errors.`
    },
    {
      h: 'Run it on your own computer',
      md: `The practice lab below runs the app inside your browser. On your own computer, make a folder for the project (here called \`plants\`), activate your virtual environment, and save the file below as \`app.py\`:

\`\`\`text
plants/
├── .venv/        ← the private toolbox for this project
└── app.py        ← the complete file shown below
\`\`\`

Then start the app and try the addresses. This is what the terminal shows, including a redirect:`,
      code: {
        lang: 'terminal',
        src: `(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
127.0.0.1 - - [21/Dec/2026 09:30:02] "GET /plant/2 HTTP/1.1" 200 -
127.0.0.1 - - [21/Dec/2026 09:30:09] "GET /plant/99 HTTP/1.1" 404 -
127.0.0.1 - - [21/Dec/2026 09:30:15] "GET /blog HTTP/1.1" 308 -
127.0.0.1 - - [21/Dec/2026 09:30:15] "GET /blog/ HTTP/1.1" 200 -`,
        notes: {
          1: ['Starts the development server. `flask` is the command that came with Flask, `--app app` names the file `app.py` (without `.py`), `run` starts the server, and `--debug` turns on [[debug mode|debug mode]] so the app restarts when you save.', 'You need your `.venv` active, and the terminal must be inside the `plants` folder, next to `app.py`.'],
          2: ['Flask reports which app it found.', 'If it names the wrong file, check the value after `--app`.'],
          3: ['Debug mode is on.', 'Remember: only ever on your own computer.'],
          4: ['The address to open in your browser.', 'Add a path to it, such as `/plant/2`.'],
          5: ['You visited `/plant/2`: a plant that exists, so status `200`.', 'The converter turned `2` into a number, and the view found it in `PLANTS`.'],
          6: ['You visited `/plant/99`: the route matched, but the plant does not exist.', '`abort(404)` ran, so the log shows `404`.'],
          7: ['You visited `/blog` (no slash). The route is written `/blog/`, so Flask answered `308`, a redirect.', 'The browser read the new address from the response and asked for it automatically.'],
          8: ['The browser followed the redirect and asked for `/blog/`: status `200`.', 'Two lines in the log for one visit is the sign of a redirect.']
        }
      }
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, abort, url_for
from markupsafe import escape

app = Flask(__name__)

PLANTS = {
    1: {"name": "Basil", "care": "Water every two days."},
    2: {"name": "Cactus", "care": "Water every three weeks."},
    3: {"name": "Fern", "care": "Keep the soil damp."},
}


@app.route("/")
def home():
    items = ""
    for plant_id, plant in PLANTS.items():
        link = url_for("show_plant", plant_id=plant_id)
        items += f'<li><a href="{link}">{plant["name"]}</a></li>'
    hello_link = url_for("hello", name="Sam")
    return (
        "<h1>Plant care</h1>"
        f"<ul>{items}</ul>"
        f'<p><a href="{hello_link}">Say hello to Sam</a></p>'
    )


@app.route("/hello/")
@app.route("/hello/<name>")
def hello(name="friend"):
    return f"<h1>Hello, {escape(name)}!</h1>"


@app.route("/plant/<int:plant_id>")
def show_plant(plant_id):
    plant = PLANTS.get(plant_id)
    if plant is None:
        abort(404)
    home_link = url_for("home")
    return (
        f"<h1>{plant['name']}</h1>"
        f"<p>{plant['care']}</p>"
        f'<p><a href="{home_link}">All plants</a></p>'
    )


@app.route("/files/<path:subpath>")
def show_path(subpath):
    return f"<p>You asked for the file: {escape(subpath)}</p>"


@app.route("/blog/")
def blog():
    return "<h1>Blog</h1><p>No posts yet.</p>"


@app.route("/contact")
def contact():
    return "<h1>Contact</h1><p>Write to us any time.</p>"


if __name__ == "__main__":
    app.run(debug=True)`,
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Plant care', 'href="/plant/1"', 'href="/hello/Sam"'] } },
      { method: 'GET', path: '/plant/2', expect: { status: 200, contains: ['Cactus', 'Water every three weeks.', 'href="/"'] } },
      { method: 'GET', path: '/plant/99', expect: { status: 404 } },
      { method: 'GET', path: '/plant/abc', expect: { status: 404 } },
      { method: 'GET', path: '/hello/', expect: { status: 200, contains: 'Hello, friend!' } },
      { method: 'GET', path: '/hello/Sam', expect: { status: 200, contains: 'Hello, Sam!' } },
      { method: 'GET', path: '/files/docs/2026/report.pdf', expect: { status: 200, contains: 'docs/2026/report.pdf' } },
      { method: 'GET', path: '/blog', expect: { status: 308, location: '/blog/' } },
      { method: 'GET', path: '/blog/', expect: { status: 200, contains: 'Blog' } },
      { method: 'GET', path: '/contact', expect: { status: 200, contains: 'Contact' } },
      { method: 'GET', path: '/contact/', expect: { status: 404 } }
    ],
    notes: {
      1: ['Imports `Flask`, plus `abort` (stops a view with an error status) and `url_for` (builds URLs from view function names).', 'All three come from the `flask` package. Without them, the names would be unknown to Python.'],
      2: ['Imports `escape`, which makes visitor text safe to put inside HTML.', 'It comes from `markupsafe`, a small package that Flask installs for you.'],
      4: ['Creates the app.', 'Every route below attaches to it.'],
      6: ['Starts a [[dictionary]] of plants. The keys are whole numbers (ids) and the values are small dictionaries.', 'Real sites keep this data in a database (Module 5). A dictionary at the top of the file is enough for now.'],
      7: ['Plant 1: Basil, with its care note.', 'The key `1` is what the URL `/plant/1` will look up.'],
      8: ['Plant 2: Cactus.', 'Add more lines here and the whole site grows, with no new routes.'],
      9: ['Plant 3: Fern.', 'Each value holds a `"name"` and a `"care"` entry.'],
      10: ['Closes the dictionary.', 'The data ends here.'],
      13: ['Registers the home page for the path `/`.', 'A fixed route, like lesson 4.2.'],
      14: ['Defines the view function `home`, so its endpoint is `"home"`.', 'It takes no arguments because its route has no variable.'],
      15: ['Starts an empty string called `items`.', 'We will add one `<li>` per plant to it.'],
      16: ['Loops over every `(key, value)` pair of the dictionary.', '`.items()` (lesson 2.7) gives the id and the plant data together.'],
      17: ['Builds the URL of this plant\'s page with `url_for`. The first value is the **endpoint** (the function name `show_plant`), and `plant_id=plant_id` fills the blank in the route.', 'For plant 1 this gives `/plant/1`. If you rename the path later, this line keeps working.'],
      18: ['Adds a list item with a link to `items`. The `{link}` and `{plant["name"]}` parts are filled in by the [[f-string|f-string]].', 'The string is written with single quotes outside, so double quotes can be used inside both the HTML and the braces.'],
      19: ['Builds the link for the hello page, passing `name="Sam"` for the blank.', 'This gives `/hello/Sam`. The extra variable is how you give the route what it needs.'],
      20: ['Starts the `return` with an opening parenthesis.', 'The parentheses let the HTML continue over several lines.'],
      21: ['The page heading.', 'Python glues the neighboring strings into one.'],
      22: ['The list of plants, using the `items` string you built.', 'It starts with `f` so the `{items}` part is replaced.'],
      23: ['A link built with the `hello_link` value.', 'No hand-typed path appears anywhere on this page.'],
      24: ['Closes the parenthesis, ending the `return`.', 'The three strings are now one page.'],
      27: ['Registers `/hello/`, the route without a variable.', 'Stacked routes both lead to the function underneath.'],
      28: ['Registers `/hello/<name>`: the part in angle brackets is a [[URL variable|url variable]].', 'Flask captures what the visitor typed there and passes it on as `name`.'],
      29: ['Defines `hello`. The [[parameter]] `name` has the same name as the variable in the route, and it has a default value.', 'The names **must** match. The default `"friend"` is used when the visitor arrives through `/hello/`, which has no variable.'],
      30: ['Returns a greeting. `escape(name)` makes the visitor\'s text safe.', 'If someone typed `<b>` in the address, it would show as the characters `<b>` and not as bold text.'],
      33: ['Registers `/plant/<int:plant_id>`. The `int:` is a [[converter]]: only whole numbers match.', '`/plant/abc` never reaches your function. Flask answers `404` on its own.'],
      34: ['Defines `show_plant`, with a parameter named `plant_id`.', 'Because of `int:`, `plant_id` arrives as a real Python `int`.'],
      35: ['Looks the id up in the dictionary with `.get`.', '`.get` gives back `None` when the key does not exist, instead of crashing.'],
      36: ['Checks whether the plant was missing.', 'This is the "no such book" case from the library analogy.'],
      37: ['Stops the function and answers `404 Not Found`.', 'No `return` is needed after `abort`. Flask takes over from here.'],
      38: ['Builds the address of the home page with `url_for("home")`.', 'No variables, so only the endpoint name is needed.'],
      39: ['Starts the `return` for a plant that exists.', 'Same parenthesis pattern as before.'],
      40: ['The plant\'s name as a heading.', 'The data comes from our own dictionary, so it is safe to place without `escape`. Inside the braces we use single quotes, because the f-string itself uses double quotes.'],
      41: ['The care note as a paragraph.', 'Same idea: a value from the dictionary replaces `{plant[\'care\']}`.'],
      42: ['A link back to the home page.', 'Visitors can move between pages by clicking.'],
      43: ['Closes the parenthesis.', 'Ends the `return`.'],
      46: ['Registers `/files/<path:subpath>`. The `path:` converter accepts slashes too.', 'With a plain `<subpath>`, a visit to `/files/docs/2026/report.pdf` would be a 404.'],
      47: ['Defines `show_path`.', 'The parameter is named `subpath`, matching the route.'],
      48: ['Shows the captured text, escaped.', 'The visitor controls this text, so `escape` is needed.'],
      51: ['Registers `/blog/`, **with** a trailing slash.', 'Visiting `/blog` (no slash) will redirect here.'],
      52: ['Defines `blog`.', 'A normal view function with no arguments.'],
      53: ['Returns a small page.', 'Nothing special: the slash only changes how the *route* behaves.'],
      56: ['Registers `/contact`, **without** a trailing slash.', 'Visiting `/contact/` will give `404`.'],
      57: ['Defines `contact`.', 'Another plain view function.'],
      58: ['Returns a small page.', 'Same pattern as the others.'],
      61: ['The [[main guard|main guard]]: this block runs only when you start the file with `python app.py`.', 'It does not run when the `flask` command or the practice lab loads the file.'],
      62: ['Starts the development server with [[debug mode|debug mode]] on.', 'For your own computer only.']
    }
  },
  walkthrough: `Here is what Flask does for the request \`GET /plant/2\`. Try it in the practice lab, then watch the server log.

1. **You start the app.** Python reads \`app.py\` from the top. Each \`@app.route(...)\` line writes a **pattern** into Flask's route list: \`/\` goes to \`home\`, \`/hello/\` and \`/hello/<name>\` go to \`hello\`, \`/plant/<int:plant_id>\` goes to \`show_plant\`, and so on.
2. **The browser sends \`GET /plant/2\`.**
3. **Flask compares the path with the patterns,** in turn. \`/plant/2\` does not fit \`/\` or \`/hello/<name>\`. It fits \`/plant/<int:plant_id>\`: the fixed part \`/plant/\` is identical, and \`2\` is a whole number, so the \`int\` converter accepts it.
4. **The converter converts.** The text \`"2"\` becomes the number \`2\`.
5. **Flask calls \`show_plant(plant_id=2)\`.**
6. **The view function looks up plant 2.** \`PLANTS.get(2)\` finds the Cactus, so \`abort(404)\` is skipped.
7. **It builds the page.** \`url_for("home")\` gives \`/\` for the link back.
8. **Flask sends the response:** status \`200 OK\` with the HTML.
9. **The log shows** \`GET /plant/2  →  200 OK\`.

Three variations end differently:

- **\`GET /plant/99\`**: steps 1 to 5 happen, but \`PLANTS.get(99)\` gives \`None\`. \`abort(404)\` stops the function, and the response is \`404 NOT FOUND\`.
- **\`GET /plant/abc\`**: step 3 fails. The \`int\` converter refuses \`abc\`, no pattern fits, and Flask answers \`404 NOT FOUND\` without calling any of your functions.
- **\`GET /blog\`**: the pattern is \`/blog/\`. Flask notices that adding the slash would match, so it answers \`308 PERMANENT REDIRECT\` with the new address. The browser follows it, and a second request \`GET /blog/\` ends in \`200 OK\`.`,
  output: `The practice browser shows (at /):

Plant care       (a large heading)
Basil            (a link)
Cactus           (a link)
Fern             (a link)
Say hello to Sam (a link)

Clicking "Cactus" opens /plant/2: a "Cactus" heading, "Water every three weeks.", and a link "All plants".

Server log:
 * Running on http://127.0.0.1:5000 (inside your browser)
GET /  →  200 OK
GET /plant/2  →  200 OK
GET /plant/99  →  404 NOT FOUND
GET /hello/Sam  →  200 OK
GET /blog  →  308 PERMANENT REDIRECT
  (redirect: the browser now visits /blog/)
GET /blog/  →  200 OK
GET /contact/  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'The view function does not accept the URL variable (TypeError)',
      md: 'The route has a variable (`<name>`), so Flask calls the function with `name="sam"`. If the function was written without a parameter of that name, Python refuses the call. The same error appears when the names are **different**, such as `<int:plant_id>` above and `def show_plant(id):` below it.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/user/<name>")
def profile():
    return "<h1>A profile page</h1>"`,
        requests: [{ method: 'GET', path: '/user/sam' }]
      },
      error: `Traceback (most recent call last):
  ...
    return self.ensure_sync(self.view_functions[rule.endpoint])(**view_args)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^
TypeError: profile() got an unexpected keyword argument 'name'`,
      fix: 'Read the last line: Flask passed a keyword argument called `name`, and `profile()` has no parameter by that name. Add it, spelled exactly like the variable in the route: `def profile(name):`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask
from markupsafe import escape

app = Flask(__name__)


@app.route("/user/<name>")
def profile(name):
    return f"<h1>Profile of {escape(name)}</h1>"`,
        requests: [{ method: 'GET', path: '/user/sam', expect: { status: 200, contains: 'Profile of sam' } }]
      }
    },
    {
      title: 'Forgetting the converter (TypeError on a string)',
      md: 'Without `int:`, the variable arrives as **text**. The text `"5"` looks like a number, but Python will not add `1` to it.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/age/<age>")
def next_year(age):
    return f"<p>Next year you will be {age + 1}.</p>"`,
        requests: [{ method: 'GET', path: '/age/5' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 8, in next_year
    return f"<p>Next year you will be {age + 1}.</p>"
                                       ~~~~^~~
TypeError: can only concatenate str (not "int") to str`,
      fix: 'Add the converter: `<int:age>`. Flask then converts the text to a whole number before calling your function, and `age + 1` works. As a bonus, `/age/abc` becomes a clean `404` instead of a crash.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/age/<int:age>")
def next_year(age):
    return f"<p>Next year you will be {age + 1}.</p>"`,
        requests: [
          { method: 'GET', path: '/age/5', expect: { status: 200, contains: 'you will be 6' } },
          { method: 'GET', path: '/age/abc', expect: { status: 404 } }
        ]
      }
    },
    {
      title: 'url_for with a name that does not exist (BuildError)',
      md: '`url_for` wants the **name of a view function**. Here the function is called `about`, but the code asks for `about_us`. The error happens when the line runs, so the visitor of `/` sees a `500` page.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, url_for

app = Flask(__name__)


@app.route("/")
def home():
    about_link = url_for("about_us")
    return f'<a href="{about_link}">About</a>'


@app.route("/about")
def about():
    return "<h1>About</h1>"`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 8, in home
    about_link = url_for("about_us")
                 ~~~~~~~^^^^^^^^^^^^
  ...
werkzeug.routing.exceptions.BuildError: Could not build url for endpoint 'about_us'. Did you mean 'about' instead?`,
      fix: 'Flask even suggests the right name. Use the exact name from the `def` line: `url_for("about")`. Pass the function name, never the path (`"/about"`) and never a name you made up.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, url_for

app = Flask(__name__)


@app.route("/")
def home():
    about_link = url_for("about")
    return f'<a href="{about_link}">About</a>'


@app.route("/about")
def about():
    return "<h1>About</h1>"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'href="/about"' } },
          { method: 'GET', path: '/about', expect: { status: 200, contains: 'About' } }
        ]
      }
    },
    {
      title: 'url_for without a value the route needs (BuildError)',
      md: 'The route `/plant/<int:plant_id>` has a blank. To build its address, `url_for` needs a value for that blank. Leaving it out raises the same kind of error as a wrong name, with a different hint.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, url_for

app = Flask(__name__)


@app.route("/")
def home():
    link = url_for("show_plant")
    return f'<a href="{link}">First plant</a>'


@app.route("/plant/<int:plant_id>")
def show_plant(plant_id):
    return f"<h1>Plant number {plant_id}</h1>"`,
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 8, in home
    link = url_for("show_plant")
           ~~~~~~~^^^^^^^^^^^^^^
  ...
werkzeug.routing.exceptions.BuildError: Could not build url for endpoint 'show_plant'. Did you forget to specify values ['plant_id']?`,
      fix: 'The message names the missing value: `[\'plant_id\']`. Pass it as a keyword argument: `url_for("show_plant", plant_id=1)`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, url_for

app = Flask(__name__)


@app.route("/")
def home():
    link = url_for("show_plant", plant_id=1)
    return f'<a href="{link}">First plant</a>'


@app.route("/plant/<int:plant_id>")
def show_plant(plant_id):
    return f"<h1>Plant number {plant_id}</h1>"`,
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'href="/plant/1"' } },
          { method: 'GET', path: '/plant/1', expect: { status: 200, contains: 'Plant number 1' } }
        ]
      }
    },
    {
      title: 'Looking up a missing item with [ ] (KeyError)',
      md: 'Square brackets on a dictionary demand that the key exists. When a visitor asks for `/plant/99`, the converter is happy (99 is a whole number), but the dictionary has no key `99`. Python raises `KeyError`, and the visitor sees a `500 Internal Server Error`, which tells them your app is broken. A missing plant is not a bug. It deserves a `404`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)

PLANTS = {1: "Basil", 2: "Cactus"}


@app.route("/plant/<int:plant_id>")
def show_plant(plant_id):
    return f"<h1>{PLANTS[plant_id]}</h1>"`,
        requests: [{ method: 'GET', path: '/plant/99' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 10, in show_plant
    return f"<h1>{PLANTS[plant_id]}</h1>"
                  ~~~~~~^^^^^^^^^^
KeyError: 99`,
      fix: 'Use `.get(...)`, which gives back `None` for a missing key, and call `abort(404)` when that happens.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, abort

app = Flask(__name__)

PLANTS = {1: "Basil", 2: "Cactus"}


@app.route("/plant/<int:plant_id>")
def show_plant(plant_id):
    name = PLANTS.get(plant_id)
    if name is None:
        abort(404)
    return f"<h1>{name}</h1>"`,
        requests: [
          { method: 'GET', path: '/plant/2', expect: { status: 200, contains: 'Cactus' } },
          { method: 'GET', path: '/plant/99', expect: { status: 404 } }
        ]
      }
    },
    {
      title: 'Adding a slash to a route written without one (404)',
      md: 'The route is `/contact` (no slash), but a link or a visitor uses `/contact/`. Flask treats these as two different addresses. Only the first one is registered, so the second is not found.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/contact")
def contact():
    return "<h1>Contact</h1>"`,
        requests: [{ method: 'GET', path: '/contact/', expect: { status: 404 } }]
      },
      error: `(no Python error. The browser shows "Not Found". The server log shows: GET /contact/  →  404 NOT FOUND)`,
      fix: 'Either visit and link to `/contact` exactly as the route is written, or write the route **with** a slash (`@app.route("/contact/")`), which makes both `/contact` and `/contact/` work (the first redirects). The best cure is to build the link with `url_for("contact")`, so the address always matches the route.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/contact/")
def contact():
    return "<h1>Contact</h1>"`,
        requests: [
          { method: 'GET', path: '/contact/', expect: { status: 200, contains: 'Contact' } },
          { method: 'GET', path: '/contact', expect: { status: 308, location: '/contact/' } }
        ]
      }
    }
  ],
  project: {
    title: 'A book club shelf',
    md: `Build a small site for a book club. It has a **home page** listing every book, a **page for each book** (found by number), and a **genre page** that lists the books of one genre.

**The plan.**
1. Keep the books in a [[dictionary]] whose keys are ids (1, 2, 3, ...) and whose values are small dictionaries with a title, an author, and a genre.
2. \`/\` loops over the books and builds a link to each one with \`url_for("book_page", book_id=...)\`.
3. \`/book/<int:book_id>\` shows one book. An unknown id gives \`404\`. If another book follows it, the page shows a "Next book" link, built with \`url_for\` and \`book_id + 1\`.
4. \`/genre/<genre>\` lists the books of one genre, and answers \`404\` when none match.

Project folder:

\`\`\`text
bookclub/
├── .venv/
└── app.py
\`\`\`

Every link in the project comes from \`url_for\`, so you could rename any path later and nothing would break. Try typing \`/book/9\`, \`/book/abc\`, and \`/genre/romance\` to see three kinds of 404.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, abort, url_for
from markupsafe import escape

app = Flask(__name__)

BOOKS = {
    1: {"title": "The Hobbit", "author": "J. R. R. Tolkien", "genre": "fantasy"},
    2: {"title": "Dune", "author": "Frank Herbert", "genre": "scifi"},
    3: {"title": "Emma", "author": "Jane Austen", "genre": "classic"},
    4: {"title": "Ender's Game", "author": "Orson Scott Card", "genre": "scifi"},
}


@app.route("/")
def home():
    items = ""
    for book_id, book in BOOKS.items():
        link = url_for("book_page", book_id=book_id)
        items += f'<li><a href="{link}">{book["title"]}</a> ({book["genre"]})</li>'
    return f"<h1>Book club shelf</h1><ul>{items}</ul>"


@app.route("/book/<int:book_id>")
def book_page(book_id):
    book = BOOKS.get(book_id)
    if book is None:
        abort(404)
    home_link = url_for("home")
    genre_link = url_for("genre_page", genre=book["genre"])
    nav = f'<a href="{home_link}">All books</a> | <a href="{genre_link}">More {book["genre"]}</a>'
    if book_id + 1 in BOOKS:
        next_link = url_for("book_page", book_id=book_id + 1)
        nav += f' | <a href="{next_link}">Next book</a>'
    return (
        f"<h1>{book['title']}</h1>"
        f"<p>by {book['author']}</p>"
        f"<p>{nav}</p>"
    )


@app.route("/genre/<genre>")
def genre_page(genre):
    items = ""
    for book in BOOKS.values():
        if book["genre"] == genre:
            items += f"<li>{book['title']}</li>"
    if items == "":
        abort(404)
    home_link = url_for("home")
    return f'<h1>Genre: {escape(genre)}</h1><ul>{items}</ul><p><a href="{home_link}">All books</a></p>'


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Book club shelf', 'href="/book/1"', 'href="/book/4"', 'The Hobbit'] } },
        { method: 'GET', path: '/book/2', expect: { status: 200, contains: ['Dune', 'Frank Herbert', 'href="/genre/scifi"', 'href="/book/3"', 'Next book'] } },
        { method: 'GET', path: '/book/9', expect: { status: 404 } },
        { method: 'GET', path: '/book/abc', expect: { status: 404 } },
        { method: 'GET', path: '/genre/scifi', expect: { status: 200, contains: ['Genre: scifi', 'Dune', "Ender's Game"] } },
        { method: 'GET', path: '/genre/romance', expect: { status: 404 } }
      ],
      notes: {
        1: ['Imports `Flask`, `abort`, and `url_for`.', 'The same three tools as in the lesson example.'],
        2: ['Imports `escape` to make the genre text from the address safe.', 'The genre in `/genre/<genre>` is typed by the visitor.'],
        4: ['Creates the app.', 'Every route attaches to it.'],
        6: ['Starts the dictionary of books. The keys are ids.', 'In Module 5, a database will replace this.'],
        7: ['Book 1, with title, author, and genre.', 'Each value is itself a dictionary.'],
        8: ['Book 2.', 'The genre `"scifi"` appears twice, so the genre page will have two matches.'],
        9: ['Book 3.', 'A third genre.'],
        10: ['Book 4.', 'The apostrophe in `Ender\'s` is safe inside double quotes.'],
        11: ['Closes the dictionary.', 'The data ends here.'],
        14: ['Registers the home route.', 'A fixed route.'],
        15: ['Defines `home`.', 'Its endpoint is `"home"`.'],
        16: ['Starts an empty string for the list items.', 'It grows inside the loop.'],
        17: ['Loops over the ids and the books.', '`.items()` gives each key with its value.'],
        18: ['Builds the address of this book\'s page with `url_for`, giving `book_id`.', 'For book 3, the result is `/book/3`.'],
        19: ['Adds a list item with a link, the title, and the genre.', 'The `{link}` is the address from the previous line.'],
        20: ['Returns the whole home page.', 'A heading and the list.'],
        23: ['Registers `/book/<int:book_id>`.', 'Only whole numbers match, so `/book/abc` is a 404 already.'],
        24: ['Defines `book_page`, with a parameter named `book_id`.', 'The name matches the variable in the route.'],
        25: ['Looks up the book, or `None`.', '`.get` does not crash when the id is missing.'],
        26: ['Checks for a missing book.', 'This is the case for `/book/9`.'],
        27: ['Answers `404 Not Found`.', 'The function stops here.'],
        28: ['Builds the home address.', 'Used for the "All books" link.'],
        29: ['Builds the genre page address, passing this book\'s genre as the `genre` value.', 'For Dune this gives `/genre/scifi`.'],
        30: ['Builds a navigation line with two links, joined by `|`.', 'Single quotes outside let the double quotes stay inside the HTML.'],
        31: ['Checks whether a book with the next id exists.', '`in` tests whether a key is in the dictionary (lesson 2.7).'],
        32: ['If so, builds the address of the next book: `book_id + 1`.', 'The converter made `book_id` a number, so the addition works.'],
        33: ['Adds a "Next book" link to the navigation.', '`+=` appends to the string.'],
        34: ['Starts the `return`.', 'Parentheses allow several lines.'],
        35: ['The book\'s title as a heading.', 'This data is ours, not the visitor\'s, so no `escape` is needed.'],
        36: ['The author.', 'Another f-string.'],
        37: ['The navigation line.', 'It holds the links built above.'],
        38: ['Closes the parenthesis.', 'Ends the `return`.'],
        41: ['Registers `/genre/<genre>`, a variable with the default string converter.', 'Genres are words, so no converter is needed.'],
        42: ['Defines `genre_page` with a matching parameter.', 'Flask passes the text from the address.'],
        43: ['Starts an empty string for the matches.', 'It stays empty if no book matches.'],
        44: ['Loops over every book.', '`.values()` gives only the values.'],
        45: ['Checks whether this book\'s genre equals the requested one.', 'Only matching books get added.'],
        46: ['Adds the title as a list item.', 'Uses the f-string with single quotes inside.'],
        47: ['Checks whether anything matched.', 'An empty string means "no books in that genre".'],
        48: ['Answers `404`.', 'A genre without books is treated as a page that does not exist.'],
        49: ['Builds the home address.', 'For the link at the bottom.'],
        50: ['Returns the page. The genre from the address goes through `escape`.', 'Without `escape`, a visitor could slip HTML into your page.'],
        53: ['The main guard.', 'Runs only for `python app.py`.'],
        54: ['Starts the development server in debug mode.', 'For your own computer only.']
      }
    },
    output: `Home page (/): "Book club shelf" with four links: The Hobbit (fantasy), Dune (scifi), Emma (classic), Ender's Game (scifi).
Book page (/book/2): "Dune", "by Frank Herbert", and a line with links "All books | More scifi | Next book".
Genre page (/genre/scifi): "Genre: scifi" with Dune and Ender's Game in a list.
/book/9, /book/abc, and /genre/romance: "404 Not Found".`
  },
  exercise: {
    md: `The pet shelter app below starts with a plain home page. Add three things.

1. Add a route \`/pet/<name>\` with a view function named \`pet\`. For a known name it returns a heading with the name and a paragraph with the kind of animal (for \`rex\`: \`dog\`). For an unknown name it must answer \`404\` with \`abort(404)\`.
2. Make the home page list every pet as a link, using \`url_for("pet", name=...)\`.
3. Add a route \`/double/<int:number>\` with a view function named \`double\` that shows twice the number, for example \`<p>42</p>\` for \`/double/21\`.

Press **Run app** and try \`/pet/rex\`, \`/pet/zed\`, \`/double/21\`, and \`/double/abc\`.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, abort, url_for

app = Flask(__name__)

PETS = {"rex": "dog", "tom": "cat", "kiwi": "parrot"}


@app.route("/")
def home():
    return "<h1>Pet shelter</h1>"


# Add your two new routes below this line


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [{ method: 'GET', path: '/' }]
    },
    hints: [
      'The pet route looks like `@app.route("/pet/<name>")`, and the function needs a parameter called `name`: `def pet(name):`.',
      'Use `kind = PETS.get(name)`, then `if kind is None:` followed by `abort(404)`. Otherwise return the HTML.',
      'For the home page, loop with `for name in PETS:` and add `<li><a href="{link}">{name}</a></li>` to a string, where `link = url_for("pet", name=name)`.',
      'For the double route, write `<int:number>` in the path, and `return f"<p>{number * 2}</p>"`.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, abort, url_for

app = Flask(__name__)

PETS = {"rex": "dog", "tom": "cat", "kiwi": "parrot"}


@app.route("/")
def home():
    items = ""
    for name in PETS:
        link = url_for("pet", name=name)
        items += f'<li><a href="{link}">{name}</a></li>'
    return f"<h1>Pet shelter</h1><ul>{items}</ul>"


@app.route("/pet/<name>")
def pet(name):
    kind = PETS.get(name)
    if kind is None:
        abort(404)
    return f"<h1>{name}</h1><p>{kind}</p>"


@app.route("/double/<int:number>")
def double(number):
    return f"<p>{number * 2}</p>"


if __name__ == "__main__":
    app.run(debug=True)`,
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Pet shelter', 'href="/pet/rex"', 'href="/pet/kiwi"'] } },
        { method: 'GET', path: '/pet/rex', expect: { status: 200, contains: ['rex', 'dog'] } },
        { method: 'GET', path: '/pet/zed', expect: { status: 404 } },
        { method: 'GET', path: '/double/21', expect: { status: 200, contains: '<p>42</p>' } },
        { method: 'GET', path: '/double/abc', expect: { status: 404 } }
      ]
    },
    solutionMd: 'The `/pet/<name>` route captures the name and passes it to `pet(name)`. `PETS.get(name)` returns `None` for a name that is not in the dictionary, and `abort(404)` turns that into the standard "Not Found" answer. The home page loops over the names and uses `url_for("pet", name=name)`, so the links come from the route list instead of being typed by hand. In `/double/<int:number>`, the `int:` converter does the work twice: it rejects `abc` with a 404 before your code runs, and it hands your function a real number, so `number * 2` is arithmetic rather than text repetition. (Without `int:`, `"21" * 2` would give `"2121"`.)',
    output: `At /: a heading "Pet shelter" and a list of three links (rex, tom, kiwi).
At /pet/rex: a heading "rex" and a paragraph "dog".
At /pet/zed: 404 Not Found.
At /double/21: "42". At /double/abc: 404 Not Found.`
  },
  quiz: [
    {
      q: 'A route is written `@app.route("/plant/<int:plant_id>")`. What happens when a visitor opens `/plant/abc`?',
      answer: 2,
      options: [
        ['Flask calls `show_plant("abc")` and the function crashes with a `ValueError`', 'No. The converter checks the text before your function runs, and `abc` is not a whole number.'],
        ['Flask calls `show_plant(0)`', 'No. Flask never guesses a replacement value.'],
        ['The route does not match, so Flask answers `404 Not Found` and never calls your function', 'Yes. The `int` converter only accepts whole numbers, so no route fits the address.'],
        ['Flask redirects the visitor to `/`', 'No. A redirect only happens for a missing trailing slash.']
      ]
    },
    {
      q: 'You wrote `@app.route("/about/")` (with a slash at the end). What happens when someone visits `/about`?',
      answer: 1,
      options: [
        ['`404 Not Found`', 'That is what happens in the opposite case: a route written **without** a slash, visited **with** one.'],
        ['Flask answers with a redirect (`308`) to `/about/`, and the browser then shows the page', 'Yes. A route with a trailing slash also answers without it, by redirecting.'],
        ['`200 OK` with the same page, and no redirect', 'No. Flask redirects first, so the log shows two requests.'],
        ['A `TypeError` in the terminal', 'No. Routing problems give status codes, not Python errors.']
      ]
    },
    {
      q: 'Which call builds the address `/plant/2` for the route `/plant/<int:plant_id>`, whose view function is `show_plant`?',
      answer: 0,
      options: [
        ['`url_for("show_plant", plant_id=2)`', 'Yes. The endpoint is the view function name, and the value is passed as a keyword argument named like the variable.'],
        ['`url_for("/plant/2")`', 'No. `url_for` takes a function name, not a path.'],
        ['`url_for("plant", id=2)`', 'No. There is no function called `plant`, and the keyword must be `plant_id`, matching the route.'],
        ['`url_for("show_plant", 2)`', 'No. The value must be passed by keyword (`plant_id=2`), or Flask raises a `TypeError`.']
      ]
    },
    {
      q: 'You want one route for addresses such as `/files/docs/2026/report.pdf`, with slashes inside the variable part. Which converter do you need?',
      answer: 3,
      options: [
        ['`string`, the default', 'No. A plain variable stops at the next slash, so this address would give a 404.'],
        ['`int`', 'No. `int` accepts only whole numbers.'],
        ['`float`', 'No. `float` accepts only numbers with a decimal point.'],
        ['`path`', 'Yes. `<path:subpath>` accepts any text, slashes included.']
      ]
    },
    {
      q: 'You see `TypeError: show_plant() got an unexpected keyword argument \'plant_id\'`. What is the most likely cause?',
      answer: 1,
      options: [
        ['The route is missing its `@`', 'Then the route would not exist at all, and the visitor would get a 404.'],
        ['The function has no parameter named `plant_id`, so it cannot receive the URL variable', 'Yes. The route has `<int:plant_id>`, so Flask passes `plant_id=...`. The `def` line must use exactly that name.'],
        ['The plant id does not exist in the dictionary', 'That would be a `KeyError`, or a clean 404 if you use `.get` and `abort`.'],
        ['The browser is using an old copy of the page', 'This error comes from Python in the server, not from the browser.']
      ]
    }
  ],
  recap: [
    'A **URL variable** such as `<name>` lets one route answer many addresses. Flask passes the captured text to the view function as a keyword argument, so the **parameter name must match** the name in the angle brackets.',
    '**Converters** go before the name: `<int:plant_id>` accepts only whole numbers and gives your function an `int`; `float`, `path` (allows slashes) and `uuid` also exist. A value that does not fit gives `404` before your code runs.',
    '`url_for("function_name", variable=value)` builds a URL from the **endpoint** (the view function name). Extra keywords become a query string. A wrong name or a missing value raises a `BuildError`.',
    'A route written **with** a trailing slash (`/blog/`) redirects (`308`) when visited without it. A route written **without** one (`/contact`) gives `404` when visited with one.',
    'Use `dict.get(...)` and `abort(404)` when a looked-up item does not exist. Wrap visitor-controlled text in `escape()` while you build HTML by hand; templates (lesson 4.4) do it for you.'
  ]
};
