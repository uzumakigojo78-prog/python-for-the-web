/* Module 4, lesson 4: Templates with Jinja2. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-4'] = {
  id: 'm4-4',
  minutes: 45,
  goal: [
    'explain what a [[template]] is and why it beats gluing HTML together inside Python strings',
    'put HTML files in the `templates/` folder and fill them in with `render_template("page.html", name=value)`',
    'show values with `{{ }}`, make decisions with `{% if %}`, repeat with `{% for %}`, and reshape values with [[filters|jinja filter]] such as `upper`, `length`, `round`, `join`, and `default`',
    'describe how [[autoescaping|escaping]] protects your page from text typed by visitors, and why `|safe` is dangerous',
    'share one layout between many pages with [[template inheritance]] (`{% extends %}` and `{% block %}`)',
    'recognize and fix six common template errors'
  ],
  analogy: {
    icon: '💌',
    md: `Think of a **form letter** that a school sends to every family:

> *Dear* **[ parent's name ]**, *your child* **[ child's name ]** *is invited to the concert on* **[ date ]**.

The letter itself, with its fixed words and its blanks, is written **once**. For each family, a clerk takes the same letter, writes the right names into the blanks, and prints a copy. A hundred families get a hundred slightly different letters, but nobody retyped the letter a hundred times.

A **template** is the form letter, and your Python code is the clerk:

- The **fixed words** are your HTML.
- The **blanks** are \`{{ name }}\`-style placeholders.
- The clerk's **instructions** ("repeat this line once per guest", "print this sentence only if the guest is coming") are the \`{% for %}\` and \`{% if %}\` tags.
- The **letterhead** that every letter shares, with the school's logo at the top and the address at the bottom, is **template inheritance**: you design it once and every letter reuses it.

In lessons 4.2 and 4.3 you built pages by gluing strings together. That is like typing every letter by hand. Now you hire the form letter.`
  },
  explain: `Here is how lesson 4.3 built a page: a Python string full of HTML, with \`f"<li>{name}</li>"\` pieces glued together by a loop. It works, but it gets painful fast. A real page has hundreds of lines of HTML. You would write it inside quote marks, escape every quote, and lose all the help your code editor gives to HTML files. Web designers could not change the design without touching Python. And, as lesson 4.3 warned, you must remember to protect every visitor-supplied value with \`escape()\`.

Flask solves all of this with **templates** and the [[Jinja2|jinja2]] [[template engine|template engine]]. The idea has two halves:

1. **Write the page as an HTML file** in a folder called \`templates/\`. Wherever something changes, leave a blank such as \`{{ name }}\`.
2. **In your view function, call \`render_template\`**, giving it the file's name and the data for the blanks. To [[render|render]] a template means to fill it in and produce finished HTML.

Here is the smallest possible example. The template \`templates/hello.html\`:

\`\`\`html
<h1>Hello, {{ name }}!</h1>
\`\`\`

and the Python:

\`\`\`python
from flask import Flask, render_template

app = Flask(__name__)


@app.route("/hello/<name>")
def hello(name):
    return render_template("hello.html", name=name)
\`\`\`

Visit \`/hello/Ada\`. Flask calls \`hello(name="Ada")\`, then \`render_template\` reads \`templates/hello.html\`, replaces \`{{ name }}\` with \`Ada\`, and returns the finished HTML \`<h1>Hello, Ada!</h1>\` as the response.

Read the call \`render_template("hello.html", name=name)\` slowly. The first value is the **file name**. Every other keyword argument becomes a **variable in the template**: the name on the left of the \`=\` (\`name\`) is what the template calls it, and the value on the right (\`name\`, the function's parameter) is what it holds. The two happen to share a name here. You could write \`render_template("hello.html", name="Grace")\`, or \`who=name\` and use \`{{ who }}\` in the file.

You do not need to write the \`<h1>\` by hand inside Python anymore, you do not escape anything yourself, and the HTML file can be edited like any other HTML file.`,
  diagram: 'template-fill',
  sections: [
    {
      h: 'Where templates live',
      md: `Flask looks for templates in a folder named exactly \`templates\`, **right next to \`app.py\`**. The spelling matters: lowercase, with the \`s\` at the end. Here is the project you will build in this lesson, a small movie club:

\`\`\`text
movie-club/
├── .venv/              ← the private toolbox for this project
├── app.py              ← routes and view functions
└── templates/
    ├── base.html       ← the layout every page shares
    ├── index.html      ← the list of movies
    └── movie.html      ← one movie
\`\`\`

Files in \`templates/\` are **never sent to the browser as they are**. Flask reads them, fills in the blanks, and sends only the finished result. (Files that you do want to send untouched, such as CSS and images, go in \`static/\`. That is lesson 4.5.)

To run it on your own computer, use the same command as before, with your \`.venv\` active and the terminal inside the \`movie-club\` folder:`,
      code: {
        lang: 'terminal',
        src: `(.venv) $ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000`,
        notes: {
          1: ['Starts the development server. `flask` is the command that came with Flask, `--app app` names the file `app.py` (without `.py`), `run` starts the server, and `--debug` turns on [[debug mode|debug mode]].', 'In debug mode, Flask also reloads your templates when you save them, so after editing an HTML file you only need to refresh the browser.'],
          2: ['Flask found your app in `app.py`.', 'If it names a different file, check the value after `--app`.'],
          3: ['Debug mode is on.', 'For your own computer only.'],
          4: ['The address to open in your browser.', 'Try `/` and `/movie/1`.']
        }
      }
    },
    {
      h: 'Showing values with {{ }}',
      md: `Double curly braces mean: **work out this expression and put the result here.** Jinja has three kinds of brackets, and it helps to learn them as a set:

| You write | It means |
|---|---|
| \`{{ ... }}\` | **Show a value.** The result is written into the page. |
| \`{% ... %}\` | **Do something**: a decision (\`if\`) or a repeat (\`for\`). Nothing is written by the tag itself. |
| \`{# ... #}\` | **A comment.** Jinja removes it, so visitors never see it. |

Inside \`{{ }}\` you can write much of what you already know from Python. Suppose your view passes \`name="ada lovelace"\`, \`movie={"title": "Dune", "tags": ["scifi", "classic"]}\`, and \`price=3\`:

| In the template | Result | What it shows |
|---|---|---|
| \`{{ name }}\` | ada lovelace | a variable |
| \`{{ movie.title }}\` | Dune | a dictionary entry, with a dot |
| \`{{ movie["title"] }}\` | Dune | the same entry, with brackets like Python |
| \`{{ movie.tags[0] }}\` | scifi | a list item, by position |
| \`{{ price * 2 }}\` | 6 | arithmetic |
| \`{{ "Hi " ~ name }}\` | Hi ada lovelace | \`~\` glues pieces of text together |
| \`{{ missing }}\` | (nothing) | a name that was never passed |

The last row surprises many people: **a variable that does not exist is not an error.** Jinja writes an empty string. That makes a misspelled name hard to notice, as you will see in the mistakes section. However, trying to look *inside* a missing value does raise an error, such as \`{{ movie.stats.score }}\` when \`movie\` has no \`stats\`.

:::warn A dot looks for methods first
\`{{ movie.title }}\` first looks for an *attribute* named \`title\`, and only afterwards for a dictionary key. Normally that makes no difference. But if one of your dictionary keys has the same name as a built-in dictionary method, such as \`items\`, \`keys\`, or \`values\`, the dot gives you the **method** instead of your data. When you must use such a key, use the brackets: \`{{ shop["items"] }}\`.
:::`
    },
    {
      h: 'Decisions with {% if %}',
      md: `An \`{% if %}\` block shows its content only when the condition is true. Every block opens with \`{% if ... %}\` and **must be closed** with \`{% endif %}\`. You may add \`{% elif %}\` and \`{% else %}\`:

\`\`\`html
{% if movie.seen %}
  <p>You have seen this one.</p>
{% elif movie.score >= 8 %}
  <p>Highly rated, and not seen yet. Tonight?</p>
{% else %}
  <p>Not seen yet.</p>
{% endif %}
\`\`\`

The conditions are written like Python: \`==\`, \`!=\`, \`<\`, \`>=\`, \`and\`, \`or\`, \`not\`, and \`in\` all work. An **empty** list, an empty string, \`0\`, \`False\`, and a missing variable all count as false. That gives you a very common pattern: \`{% if movies %}\` means "if there is at least one movie".

Your Python code can pass the result of a calculation, but you can also do small checks right in the template. Keep long or complicated logic in Python, though. A template is for **showing** data, not for deciding what the data should be.`
    },
    {
      h: 'Repeating with {% for %}',
      md: `A \`{% for %}\` block repeats its content once per item, exactly like the \`for\` loop from lesson 2.6, and it closes with \`{% endfor %}\`:

\`\`\`html
<ul>
  {% for tag in movie.tags %}
  <li>{{ tag }}</li>
  {% endfor %}
</ul>
\`\`\`

With the tags \`["scifi", "classic"]\`, the finished page contains two \`<li>\` lines. Everything between the opening and closing tags is repeated, including the HTML around it.

Inside a loop Jinja gives you a special variable called \`loop\`:

| Expression | Meaning |
|---|---|
| \`{{ loop.index }}\` | the number of this round, starting at **1** |
| \`{{ loop.first }}\` | \`True\` on the first round |
| \`{{ loop.last }}\` | \`True\` on the last round |
| \`{{ loop.length }}\` | how many rounds there will be in total |

For example, \`{% for tag in tags %}{{ tag }}{% if not loop.last %}, {% endif %}{% endfor %}\` writes *scifi, classic* with a comma between the items and none at the end.

A \`for\` block can also have an \`{% else %}\` part, which runs when the list is **empty**:

\`\`\`html
{% for movie in movies %}
  <li>{{ movie.title }}</li>
{% else %}
  <li>No movies yet.</li>
{% endfor %}
\`\`\`

To loop over a dictionary's keys and values together, call \`.items()\`, as in Python: \`{% for slug, recipe in recipes.items() %}\`. You will use that in the project.

:::tip Two brackets, two jobs
A \`for\` is an instruction, so it needs \`{% %}\`. Writing \`{{ for item in items }}\` raises \`TemplateSyntaxError: expected token 'end of print statement', got 'item'\`. In plain words, Jinja found a \`{{ }}\` "show a value" and then did not know what to do with the word \`for\`.
:::`
    },
    {
      h: 'Filters: reshaping a value with |',
      md: `A **[[filter|jinja filter]]** changes a value right before it is shown. You write it after the value, with a pipe character \`|\`. Think of a value traveling through a small machine on its way onto the page:

| In the template | Result | What the filter does |
|---|---|---|
| \`{{ name\\|upper }}\` | ADA LOVELACE | all capital letters |
| \`{{ name\\|title }}\` | Ada Lovelace | Capital Letter On Each Word |
| \`{{ name\\|length }}\` | 12 | how many characters (or items in a list) |
| \`{{ score\\|round(1) }}\` | 8.7 (for \`8.66\`) | rounds to 1 decimal place |
| \`{{ items\\|join(", ") }}\` | eggs, milk | glues the items of a list into one text |
| \`{{ items\\|first }}\` and \`{{ items\\|last }}\` | eggs and milk | the first and last item |
| \`{{ items\\|sort\\|join(", ") }}\` | eggs, milk | sorted; filters can be **chained** left to right |
| \`{{ name\\|replace("a", "4") }}\` | 4d4 lovel4ce | swaps text |
| \`{{ nickname\\|default("none") }}\` | none (when \`nickname\` was not passed) | a fallback for a **missing** value |

(Those values come from \`name="ada lovelace"\`, \`score=8.66\`, and \`items=["eggs", "milk"]\`.)

Some filters take **arguments** in parentheses, such as \`round(1)\` and \`join(", ")\`. Filters without arguments are written with no parentheses at all (\`|upper\`). Notice that a filter changes only what is *shown*. The original value in your Python code stays as it was.

The \`default\` filter replaces a value that is **missing**. If you also want it to replace an empty one (such as \`""\`), pass \`true\` as a second argument: \`{{ nickname|default("none", true) }}\`.

:::note There are many more
Jinja has dozens of filters. You will meet a few more as you go. The Jinja documentation lists them all, under "List of Builtin Filters".
:::`
    },
    {
      h: 'Autoescaping: why visitors cannot break your page',
      md: `In lesson 4.3 you used \`escape()\` to turn visitor text into harmless text. In templates, **Jinja does that for you, on every \`{{ }}\`**, automatically. This is called [[autoescaping|escaping]].

Suppose a visitor leaves the comment \`<b>Hi</b> & welcome\`, and your template says \`{{ comment }}\`. The characters with a special meaning in HTML are replaced by safe stand-ins:

| Character | Becomes |
|---|---|
| \`<\` | \`&lt;\` |
| \`>\` | \`&gt;\` |
| \`&\` | \`&amp;\` |
| \`"\` | \`&#34;\` |
| \`'\` | \`&#39;\` |

So the HTML sent to the browser is \`&lt;b&gt;Hi&lt;/b&gt; &amp; welcome\`, and the page **shows the characters exactly as typed**: \`<b>Hi</b> & welcome\`. The browser never sees a \`<b>\` tag, so no part of the page turns bold, and a malicious \`<script>\` stays harmless text.

The same thing happens to your own data, for good reason. A movie called \`Tom & Jerry\` reaches the browser as \`Tom &amp; Jerry\`, and the browser draws the &amp; back as \`&\`. Looking at the page source, you will see \`&amp;\`. That is correct.

Flask turns autoescaping on for template files whose names end in \`.html\`, \`.htm\`, \`.xml\`, \`.xhtml\`, or \`.svg\`. Name your templates \`something.html\`, and you are covered.

:::warn The |safe filter turns the protection off
\`{{ comment|safe }}\` tells Jinja: "this text is trusted HTML, do not escape it". The \`<b>\` would then become real bold text, and so would a \`<script>\` tag a stranger typed. **Never use \`|safe\` on anything a visitor can influence.** Use it only for HTML that you wrote yourself. Most pages never need it at all.
:::`
    },
    {
      h: 'Template inheritance: one layout, many pages',
      md: `Look at any website: every page has the same header, navigation bar, and footer. If you copied that HTML into every template, changing the menu would mean editing every file. **[[Template inheritance|template inheritance]]** fixes that. You write the shared layout **once**, in a **base template**, and mark the parts that change with [[blocks|jinja block]]. Each page then says "start from the base, and fill in these blocks".

Here is \`templates/base.html\`, the layout for the movie club. The two \`{% block %}\` tags are slots that child pages may fill:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Friday Movie Club{% endblock %}</title>
</head>
<body>
  <nav><a href="{{ url_for('index') }}">Home</a></nav>
  <hr>
  {% block content %}{% endblock %}
  <hr>
  <footer>Made with Flask and Jinja2.</footer>
</body>
</html>
\`\`\`

And here is a page that **extends** it, \`templates/movie.html\`, complete:

\`\`\`html
{% extends "base.html" %}

{% block title %}{{ movie.title }} | Friday Movie Club{% endblock %}

{% block content %}
<h1>{{ movie.title }}</h1>
<p>Released: {{ movie.year|default("year unknown") }}. Club score: {{ movie.score|round(1) }} out of 10.</p>

{% if movie.tags %}
<p>Tags: {{ movie.tags|join(", ") }}</p>
{% else %}
<p>No tags yet.</p>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to the list</a></p>
{% endblock %}
\`\`\`

The rules:

1. \`{% extends "base.html" %}\` must be the **first line** of the child template. It names the base.
2. In the child, write each part that changes inside \`{% block name %} ... {% endblock %}\`, using the **same block names** as the base.
3. A block you do not fill keeps whatever the base put inside it. (If \`movie.html\` had no \`title\` block, the page title would be "Friday Movie Club".)
4. **Anything in a child template outside its blocks is ignored.** Jinja does not complain, and the content never appears. That is the sixth mistake below.

Here is the whole movie list page, \`templates/index.html\`:

\`\`\`html
{% extends "base.html" %}

{% block title %}All movies | Friday Movie Club{% endblock %}

{% block content %}
<h1>{{ club_name|upper }}</h1>
<p>{{ movies|length }} movies on the list.</p>

{% if movies %}
<ol>
  {% for movie in movies %}
  <li>
    <a href="{{ url_for('movie_detail', movie_id=movie.id) }}">{{ movie.title }}</a>
    {% if movie.seen %}(seen){% else %}(not seen yet){% endif %}
  </li>
  {% endfor %}
</ol>
{% else %}
<p>The list is empty. Add a movie!</p>
{% endif %}
{% endblock %}
\`\`\`

The same file is in the practice lab below, one tab per file, so you can change them and press **Run app**.`
    },
    {
      h: 'Links inside templates: url_for again',
      md: `You may have noticed \`url_for\` inside the templates above. In lesson 4.3 you used it in Python to build links to your own routes, and it works exactly the same inside \`{{ }}\`, with no import needed:

| In the template | Result |
|---|---|
| \`{{ url_for('index') }}\` | \`/\` |
| \`{{ url_for('movie_detail', movie_id=2) }}\` | \`/movie/2\` |
| \`{{ url_for('movie_detail', movie_id=movie.id) }}\` | \`/movie/\` followed by the id of the movie in the loop |

The first value is still the **endpoint**, the name of a view function, and each blank in the route is filled with a keyword argument. In lesson 4.5 you will use the same tool to link stylesheets and images.

Inside an HTML attribute, mix quote types: double quotes around the attribute (\`href="..."\`) and single quotes around the endpoint inside (\`'index'\`). Jinja would accept the same quotes in both places, because it works out the \`{{ }}\` part before the browser sees the page. Mixed quotes are easier for you and your code editor to read.`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, abort, render_template

app = Flask(__name__)

MOVIES = [
    {"id": 1, "title": "Spirited Away", "year": 2001, "score": 8.66, "seen": True, "tags": ["animation", "fantasy"]},
    {"id": 2, "title": "The Martian", "year": 2015, "score": 8.04, "seen": False, "tags": ["scifi"]},
    {"id": 3, "title": "Tom & Jerry", "score": 6.5, "seen": False, "tags": []},
]


@app.route("/")
def index():
    return render_template("index.html", club_name="Friday Movie Club", movies=MOVIES)


@app.route("/movie/<int:movie_id>")
def movie_detail(movie_id):
    for movie in MOVIES:
        if movie["id"] == movie_id:
            return render_template("movie.html", movie=movie)
    abort(404)


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Friday Movie Club{% endblock %}</title>
</head>
<body>
  <nav><a href="{{ url_for('index') }}">Home</a></nav>
  <hr>
  {% block content %}{% endblock %}
  <hr>
  <footer>Made with Flask and Jinja2.</footer>
</body>
</html>
`,
      'templates/index.html': `{% extends "base.html" %}

{% block title %}All movies | Friday Movie Club{% endblock %}

{% block content %}
<h1>{{ club_name|upper }}</h1>
<p>{{ movies|length }} movies on the list.</p>

{% if movies %}
<ol>
  {% for movie in movies %}
  <li>
    <a href="{{ url_for('movie_detail', movie_id=movie.id) }}">{{ movie.title }}</a>
    {% if movie.seen %}(seen){% else %}(not seen yet){% endif %}
  </li>
  {% endfor %}
</ol>
{% else %}
<p>The list is empty. Add a movie!</p>
{% endif %}
{% endblock %}
`,
      'templates/movie.html': `{% extends "base.html" %}

{% block title %}{{ movie.title }} | Friday Movie Club{% endblock %}

{% block content %}
<h1>{{ movie.title }}</h1>
<p>Released: {{ movie.year|default("year unknown") }}. Club score: {{ movie.score|round(1) }} out of 10.</p>

{% if movie.tags %}
<p>Tags: {{ movie.tags|join(", ") }}</p>
{% else %}
<p>No tags yet.</p>
{% endif %}

<p><a href="{{ url_for('index') }}">Back to the list</a></p>
{% endblock %}
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['FRIDAY MOVIE CLUB', '3 movies on the list.', 'href="/movie/1"', 'Spirited Away', 'Tom &amp; Jerry', '(not seen yet)', 'Made with Flask and Jinja2.'] } },
      { method: 'GET', path: '/movie/1', expect: { status: 200, contains: ['Spirited Away', 'Released: 2001', '8.7 out of 10', 'animation, fantasy', 'Back to the list'] } },
      { method: 'GET', path: '/movie/3', expect: { status: 200, contains: ['Tom &amp; Jerry', 'Released: year unknown', 'No tags yet.'] } },
      { method: 'GET', path: '/movie/9', expect: { status: 404 } }
    ],
    notes: {
      1: ['Imports `Flask`, `abort`, and `render_template`.', '`render_template` is the new tool: it fills in an HTML file from the `templates/` folder. Without this import, Python would not know the name.'],
      3: ['Creates the app.', 'Passing `__name__` is how Flask finds the `templates/` folder that sits next to this file.'],
      5: ['Starts a list of movies.', 'Each movie is a dictionary. This is the data the templates will show.'],
      6: ['Movie 1, with an id, a title, a year, a score, a flag saying whether we have seen it, and a list of tags.', 'The template can reach each part with a dot, such as `movie.title`.'],
      7: ['Movie 2.', 'Different values, same keys, so one template fits every movie.'],
      8: ['Movie 3. It has **no `"year"` key** and an **empty** tag list.', 'It shows what the template does with missing and empty data: the `default` filter and the `{% else %}` branch.'],
      9: ['Closes the list.', 'The data ends here.'],
      12: ['Registers the home page.', 'A fixed route, like lesson 4.2.'],
      13: ['Defines the view function `index`, so its endpoint is `"index"`.', 'The templates use that name in `url_for("index")`.'],
      14: ['Renders `index.html` and returns the finished HTML. The two keyword arguments become the variables `club_name` and `movies` inside the template.', 'The view\'s whole job is now: choose the template, hand over the data. The HTML lives in the file.'],
      17: ['Registers `/movie/<int:movie_id>`, a route with a URL variable (lesson 4.3).', 'The `int:` converter means only numbers match.'],
      18: ['Defines `movie_detail`, with a parameter named `movie_id`.', 'The name matches the variable in the route.'],
      19: ['Loops over the movies, one at a time.', 'We are searching for the one whose id was requested.'],
      20: ['Checks whether this movie\'s id equals the requested one.', 'Only the matching movie passes.'],
      21: ['Renders `movie.html` with that one movie and returns it. The `return` also ends the function.', 'Inside the template, the dictionary is available as `movie`.'],
      22: ['Runs only if the loop finished **without finding** the movie.', 'Then `abort(404)` answers "Not Found", exactly as in lesson 4.3.'],
      25: ['The [[main guard|main guard]]: runs only for `python app.py`.', 'The practice lab and the `flask` command skip it.'],
      26: ['Starts the development server with [[debug mode|debug mode]] on.', 'For your own computer only.']
    }
  },
  walkthrough: `Here is what Flask and Jinja do for the request \`GET /movie/1\`. Try it in the practice lab, and click through the three tabs of template files while you read.

1. **The browser sends \`GET /movie/1\`.** Flask matches the path against its route list and finds \`/movie/<int:movie_id>\`. The \`int\` converter turns \`"1"\` into the number \`1\`.
2. **Flask calls \`movie_detail(movie_id=1)\`.** The \`for\` loop walks through \`MOVIES\` and finds the dictionary with \`"id": 1\` (Spirited Away).
3. **The view calls \`render_template("movie.html", movie=...)\`.** Flask looks in the \`templates/\` folder for \`movie.html\` and hands it to Jinja.
4. **Jinja reads the first line of \`movie.html\`:** \`{% extends "base.html" %}\`. It loads \`base.html\` too, because the page is built on top of it.
5. **Jinja starts from the base.** It copies the shared HTML. At \`{% block title %}\`, it uses the child's version, which contains \`{{ movie.title }}\`, so it writes *Spirited Away | Friday Movie Club*. At \`{% block content %}\`, it uses the child's content again.
6. **Inside the content block,** Jinja fills each blank: the title, the year \`2001\`, and the score \`8.66\`, which \`round(1)\` turns into \`8.7\`. The \`{% if movie.tags %}\` condition is true (the list has two items), so it writes the tags joined by commas. \`url_for('index')\` becomes \`/\`.
7. **Every \`{{ }}\` value is escaped on its way in.** Nothing here contains \`<\` or \`&\`, so the text is unchanged. (For \`/movie/3\`, \`Tom & Jerry\` becomes \`Tom &amp; Jerry\` in the source.)
8. **Jinja returns one finished string of HTML.** No blanks, no \`{% %}\` tags, and no trace of the base or child: a plain page.
9. **Flask wraps the string in a response** with status \`200 OK\` and \`Content-Type: text/html\`, and sends it back.
10. **The browser draws the page.** It never knows that a template was used.

For \`GET /movie/9\`, step 2 finds no match. The loop ends, \`abort(404)\` runs, and no template is rendered at all.`,
  output: `The practice browser shows (at /):

FRIDAY MOVIE CLUB      (a large heading)
3 movies on the list.

1. Spirited Away (seen)
2. The Martian (not seen yet)
3. Tom & Jerry (not seen yet)

Each title is a link, and the page has a Home link at the top and "Made with Flask and Jinja2." at the bottom.

Clicking "Spirited Away" (at /movie/1): the heading "Spirited Away", then "Released: 2001. Club score: 8.7 out of 10.", then "Tags: animation, fantasy", then a link "Back to the list".

Server log:
 * Running on http://127.0.0.1:5000 (inside your browser)
GET /  →  200 OK
GET /movie/1  →  200 OK
GET /movie/3  →  200 OK
GET /movie/9  →  404 NOT FOUND`,
  mistakes: [
    {
      title: 'The template file is not found (TemplateNotFound)',
      md: 'The name you give to `render_template` must match a file inside the `templates/` folder, **letter for letter**. Here the code asks for `indx.html`, but the file is called `index.html`. The app starts fine. The error appears when a visitor opens the page, and the browser shows a `500` error page.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("indx.html")`,
        files: { 'templates/index.html': '<h1>Welcome</h1>\n' },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 8, in home
    return render_template("indx.html")
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^
  ...
jinja2.exceptions.TemplateNotFound: indx.html`,
      fix: 'The last line names the file Flask could not find. Compare it with the real file name, one letter at a time. If the name is right, check the folder: it must be called `templates` (with the `s`), sit **next to `app.py`**, and hold the file directly (or in a subfolder you also mention in the name, such as `"pages/index.html"`).',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: { 'templates/index.html': '<h1>Welcome</h1>\n' },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Welcome' } }]
      }
    },
    {
      title: 'Forgetting to import render_template (NameError)',
      md: 'Writing `from flask import Flask` is not enough: every tool you use must be imported. Python stops at the line that uses the name.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: { 'templates/index.html': '<h1>Welcome</h1>\n' },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "app.py", line 8, in home
    return render_template("index.html")
           ^^^^^^^^^^^^^^^
NameError: name 'render_template' is not defined`,
      fix: 'Add the name to the import line: `from flask import Flask, render_template`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: { 'templates/index.html': '<h1>Welcome</h1>\n' },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Welcome' } }]
      }
    },
    {
      title: 'A {% for %} without {% endfor %} (TemplateSyntaxError)',
      md: 'Every `{% for %}` and every `{% if %}` must be closed. Jinja reads the whole template before it fills anything in, so a missing `{% endfor %}` is reported as soon as the template is loaded.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("list.html", items=["eggs", "milk"])`,
        files: {
          'templates/list.html': `<h1>Shopping list</h1>
<ul>
  {% for item in items %}
  <li>{{ item }}</li>
</ul>
`
        },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  ...
  File "templates/list.html", line 4, in template
    <li>{{ item }}</li>
jinja2.exceptions.TemplateSyntaxError: Unexpected end of template. Jinja was looking for the following tags: 'endfor' or 'else'. The innermost block that needs to be closed is 'for'.`,
      fix: 'The last line says exactly what is missing: the tag `endfor`, and it names the block, `for`. Close the loop **after** the HTML you want repeated. The line number in the traceback points near the problem, but not always to the exact spot, so look for the `{% for %}` that has no partner.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("list.html", items=["eggs", "milk"])`,
        files: {
          'templates/list.html': `<h1>Shopping list</h1>
<ul>
  {% for item in items %}
  <li>{{ item }}</li>
  {% endfor %}
</ul>
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['<li>eggs</li>', '<li>milk</li>'] } }]
      }
    },
    {
      title: 'A misspelled variable name shows nothing (no error at all)',
      md: 'The view passes a variable called `user_name`, but the template asks for `username`. Jinja treats an unknown name as an empty value, so the page loads normally and the name is missing.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("welcome.html", user_name="Ada")`,
        files: { 'templates/welcome.html': '<h1>Hello, {{ username }}!</h1>\n' },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Hello, !' } }]
      },
      error: '(no error: the page shows "Hello, !" with a gap where the name should be, and the server log shows GET /  →  200 OK)',
      fix: 'Compare the keyword name in `render_template(...)` with the name inside `{{ }}`, letter by letter. They must be identical, including underscores and capitals. Here, change the template to `{{ user_name }}`, or change the Python to `username="Ada"`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("welcome.html", user_name="Ada")`,
        files: { 'templates/welcome.html': '<h1>Hello, {{ user_name }}!</h1>\n' },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: 'Hello, Ada!' } }]
      }
    },
    {
      title: 'Looking inside a value that does not exist (UndefinedError)',
      md: 'A missing name alone is silent, but asking a missing value for **one of its parts** is an error. Here the movie dictionary has no `"stats"` key, so `movie.stats` is empty, and `.score` on it cannot work.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def movie_page():
    movie = {"title": "Dune"}
    return render_template("movie.html", movie=movie)`,
        files: {
          'templates/movie.html': `<h1>{{ movie.title }}</h1>
<p>Score: {{ movie.stats.score }}</p>
`
        },
        requests: [{ method: 'GET', path: '/' }]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 9, in movie_page
    return render_template("movie.html", movie=movie)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^
  ...
  File "templates/movie.html", line 2, in top-level template code
    <p>Score: {{ movie.stats.score }}</p>
    ^^^^^^^^^^^^^^^^^^^^^^^^^
  ...
jinja2.exceptions.UndefinedError: 'dict object' has no attribute 'stats'`,
      fix: 'Read the last line: the dictionary ("dict object") has no `stats`. Either add the key in Python, or check for it in the template first with `{% if movie.stats %}`. A missing value counts as false, so the check is safe, and you can show a fallback message.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def movie_page():
    movie = {"title": "Dune"}
    return render_template("movie.html", movie=movie)`,
        files: {
          'templates/movie.html': `<h1>{{ movie.title }}</h1>
{% if movie.stats %}
<p>Score: {{ movie.stats.score }}</p>
{% else %}
<p>Not rated yet.</p>
{% endif %}
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['Dune', 'Not rated yet.'] } }]
      }
    },
    {
      title: 'Content outside the blocks of a child template (it disappears)',
      md: 'A child template that extends a base can only fill the base\'s **blocks**. Everything written outside a block is ignored, and Jinja does not warn you. Here the heading was typed straight under `{% extends %}`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("home.html")`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}My site{% endblock %}</title>
</head>
<body>
  {% block content %}{% endblock %}
</body>
</html>
`,
          'templates/home.html': `{% extends "base.html" %}

<h1>Welcome to my site</h1>
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200 } }]
      },
      error: '(no error: the page loads with status 200, but it is empty. The "Welcome to my site" heading is nowhere on the page)',
      fix: 'Wrap the content in the block that the base template provides. The name must match the one in `base.html`: `{% block content %} ... {% endblock %}`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("home.html")`,
        files: {
          'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}My site{% endblock %}</title>
</head>
<body>
  {% block content %}{% endblock %}
</body>
</html>
`,
          'templates/home.html': `{% extends "base.html" %}

{% block content %}
<h1>Welcome to my site</h1>
{% endblock %}
`
        },
        requests: [{ method: 'GET', path: '/', expect: { status: 200, contains: ['Welcome to my site', '<title>My site</title>'] } }]
      }
    }
  ],
  project: {
    title: 'A recipe box',
    md: `Build a small recipe site with a **shared layout**, a **list page**, and a **page for each recipe**. This time all of the HTML lives in templates, and \`app.py\` only chooses a template and hands over data.

**The plan.**
1. \`app.py\` keeps the recipes in a dictionary: the key is a short name for the address (a *slug*, such as \`pancakes\`), and the value holds a title, minutes, a vegetarian flag, and a list of ingredients.
2. \`base.html\` holds the layout with a link home and two blocks: \`title\` and \`content\`.
3. \`index.html\` loops over the recipes with \`.items()\` and links to each with \`url_for('show_recipe', slug=slug)\`.
4. \`recipe.html\` shows one recipe: a title (with the \`title\` filter), the time, a quick-recipe note for 20 minutes or less (\`{% if %}\` with \`<=\`), the vegetarian status (\`{% if %}...{% else %}\`), and the ingredients (\`{% for %}\`, with their count from \`length\`).
5. An unknown slug answers \`404\`, using \`abort\` from lesson 4.3.

Project folder:

\`\`\`text
recipe-box/
├── .venv/
├── app.py
└── templates/
    ├── base.html
    ├── index.html
    └── recipe.html
\`\`\`

Notice that the ingredient \`salt & pepper\` contains an ampersand. Jinja escapes it automatically, and the page still shows it correctly.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, abort, render_template

app = Flask(__name__)

RECIPES = {
    "pancakes": {
        "title": "fluffy pancakes",
        "minutes": 20,
        "vegetarian": True,
        "ingredients": ["2 cups flour", "2 eggs", "1.5 cups milk", "1 tbsp sugar"],
    },
    "omelette": {
        "title": "cheese omelette",
        "minutes": 10,
        "vegetarian": True,
        "ingredients": ["3 eggs", "1 tbsp butter", "grated cheese", "salt & pepper"],
    },
    "soup": {
        "title": "chicken soup",
        "minutes": 45,
        "vegetarian": False,
        "ingredients": ["1 chicken breast", "2 carrots", "1 onion", "4 cups broth"],
    },
}


@app.route("/")
def home():
    return render_template("index.html", recipes=RECIPES)


@app.route("/recipe/<slug>")
def show_recipe(slug):
    recipe = RECIPES.get(slug)
    if recipe is None:
        abort(404)
    return render_template("recipe.html", recipe=recipe)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/base.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{% block title %}Recipe Box{% endblock %}</title>
</head>
<body>
  <header>
    <a href="{{ url_for('home') }}">Recipe Box</a>
  </header>
  <hr>
  {% block content %}{% endblock %}
</body>
</html>
`,
        'templates/index.html': `{% extends "base.html" %}

{% block title %}All recipes | Recipe Box{% endblock %}

{% block content %}
<h1>Recipes</h1>
<ul>
  {% for slug, recipe in recipes.items() %}
  <li>
    <a href="{{ url_for('show_recipe', slug=slug) }}">{{ recipe.title|title }}</a>
    ({{ recipe.minutes }} minutes)
  </li>
  {% endfor %}
</ul>
{% endblock %}
`,
        'templates/recipe.html': `{% extends "base.html" %}

{% block title %}{{ recipe.title|title }} | Recipe Box{% endblock %}

{% block content %}
<h1>{{ recipe.title|title }}</h1>
<p>
  Ready in {{ recipe.minutes }} minutes.
  {% if recipe.minutes <= 20 %}A quick one!{% endif %}
  {% if recipe.vegetarian %}Vegetarian.{% else %}Contains meat.{% endif %}
</p>

<h2>{{ recipe.ingredients|length }} ingredients</h2>
<ul>
  {% for item in recipe.ingredients %}
  <li>{{ item }}</li>
  {% endfor %}
</ul>

<p><a href="{{ url_for('home') }}">Back to all recipes</a></p>
{% endblock %}
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Recipes', 'Fluffy Pancakes', 'href="/recipe/soup"', '(20 minutes)'] } },
        { method: 'GET', path: '/recipe/omelette', expect: { status: 200, contains: ['Cheese Omelette', 'salt &amp; pepper', '4 ingredients', 'A quick one!', 'Vegetarian.'] } },
        { method: 'GET', path: '/recipe/soup', expect: { status: 200, contains: ['Chicken Soup', 'Contains meat.', '45 minutes'] } },
        { method: 'GET', path: '/recipe/cake', expect: { status: 404 } }
      ],
      notes: {
        1: ['Imports `Flask`, `abort`, and `render_template`.', 'Same three tools as the lesson example.'],
        3: ['Creates the app.', 'Flask now knows where to find `templates/`.'],
        5: ['Starts the dictionary of recipes. The keys are slugs, short names that work well in an address.', 'In Module 5, a database will hold this data.'],
        6: ['The key `"pancakes"` and the start of its recipe, a dictionary.', 'The slug is what visitors will see in `/recipe/pancakes`.'],
        7: ['The title, written in lowercase on purpose.', 'The template uses the `title` filter to capitalize it.'],
        8: ['How many minutes the recipe takes.', 'A whole number, so the template can compare it with `<=`.'],
        9: ['A true or false flag.', 'The template decides which sentence to show.'],
        10: ['A list of ingredients.', 'The template loops over it and also counts it.'],
        11: ['Closes the pancakes recipe.', 'A comma follows, because more recipes come next.'],
        12: ['The key `"omelette"` and the start of its recipe.', 'Same shape as pancakes, so one template shows both.'],
        13: ['The title.', 'Lowercase again.'],
        14: ['Ten minutes.', '10 is at most 20, so the "quick one" note appears.'],
        15: ['Vegetarian.', 'The template shows "Vegetarian."'],
        16: ['Four ingredients. The last has an ampersand.', 'Jinja\'s automatic [[escaping|escaping]] writes `&amp;` into the HTML, and the browser draws `&`.'],
        17: ['Closes the omelette recipe.', 'The comma follows again.'],
        18: ['The key `"soup"` and the start of its recipe.', 'The third and last recipe.'],
        19: ['The title.', 'Lowercase again.'],
        20: ['45 minutes.', 'More than 20, so no "quick one" note.'],
        21: ['Not vegetarian.', 'The `{% else %}` branch of the template will show "Contains meat."'],
        22: ['Four ingredients.', 'The loop will write four `<li>` lines.'],
        23: ['Closes the soup recipe.', 'The data inside the outer dictionary ends here.'],
        24: ['Closes the outer dictionary.', 'The data ends here.'],
        27: ['Registers the home page.', 'A fixed route.'],
        28: ['Defines the view function `home`.', 'Its endpoint is `"home"`, which the templates use with `url_for`.'],
        29: ['Renders the list page and passes the whole dictionary as `recipes`.', 'The template does all the looping. Python only hands over the data.'],
        32: ['Registers `/recipe/<slug>`.', 'A plain variable (string converter), because slugs are words.'],
        33: ['Defines `show_recipe`, with a parameter that matches the variable.', 'The name `show_recipe` is the endpoint used in `url_for("show_recipe", slug=...)`.'],
        34: ['Looks up the recipe, or gets `None` if the slug is unknown.', '`.get` does not crash on a missing key.'],
        35: ['Checks for a missing recipe.', 'The "cake" case.'],
        36: ['Answers `404 Not Found`.', 'No template is rendered.'],
        37: ['Renders the recipe page with that one recipe.', 'In the template, the dictionary is called `recipe`.'],
        40: ['The main guard.', 'Runs only for `python app.py`.'],
        41: ['Starts the development server in debug mode.', 'Skipped by the practice lab.']
      }
    },
    output: `Home page (/): "Recipes", then a list of three links: Fluffy Pancakes (20 minutes), Cheese Omelette (10 minutes), Chicken Soup (45 minutes).
Omelette page (/recipe/omelette): "Cheese Omelette", "Ready in 10 minutes. A quick one! Vegetarian.", "4 ingredients" and a list that includes "salt & pepper".
Soup page (/recipe/soup): "Ready in 45 minutes. Contains meat." and four ingredients.
/recipe/cake: "404 Not Found". Every page has a "Recipe Box" link at the top.`
  },
  exercise: {
    md: `The shopping list page below works, but its items are typed into the HTML by hand, so it ignores the data from Python. In **\`templates/list.html\`**:

1. Show the title with the \`title\` filter, so \`shopping day\` becomes **Shopping Day**.
2. Replace the three hand-typed \`<li>\` lines with a \`{% for %}\` loop over \`items\`.
3. Add a sentence above the list that says how many things there are, such as \`3 things to buy:\`, using the \`length\` filter.
4. When the list is empty, show \`Nothing to buy!\` instead of the list. (Visit \`/empty\` to test.)

Press **Run app**, then visit \`/\` and \`/empty\`.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    items = ["eggs", "milk", "bread"]
    return render_template("list.html", title="shopping day", items=items)


@app.route("/empty")
def empty():
    return render_template("list.html", title="nothing to buy", items=[])


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/list.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>List</title>
</head>
<body>
  <h1>TITLE GOES HERE</h1>
  <ul>
    <li>eggs</li>
    <li>milk</li>
    <li>bread</li>
  </ul>
</body>
</html>
`
      },
      requests: [{ method: 'GET', path: '/' }]
    },
    hints: [
      'For the heading, write `{{ title|title }}`. The filter name `title` and the variable name `title` are two different things that happen to share a word.',
      'The loop looks like `{% for item in items %}` then `<li>{{ item }}</li>` then `{% endfor %}`. Keep the `<ul>` outside the loop, so it is written once.',
      'For the count, `{{ items|length }}` gives the number of items. Put the sentence inside an `{% if items %}` block.',
      'Close the `{% if items %}` block with `{% else %}`, then `<p>Nothing to buy!</p>`, then `{% endif %}`. An empty list counts as false.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    items = ["eggs", "milk", "bread"]
    return render_template("list.html", title="shopping day", items=items)


@app.route("/empty")
def empty():
    return render_template("list.html", title="nothing to buy", items=[])


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/list.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>List</title>
</head>
<body>
  <h1>{{ title|title }}</h1>
  {% if items %}
  <p>{{ items|length }} things to buy:</p>
  <ul>
    {% for item in items %}
    <li>{{ item }}</li>
    {% endfor %}
  </ul>
  {% else %}
  <p>Nothing to buy!</p>
  {% endif %}
</body>
</html>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Shopping Day', '3 things to buy:', '<li>eggs</li>', '<li>milk</li>', '<li>bread</li>'] } },
        { method: 'GET', path: '/empty', expect: { status: 200, contains: ['Nothing To Buy', 'Nothing to buy!'] } }
      ]
    },
    solutionMd: 'The data now drives the page. `{{ title|title }}` shows the value from Python, run through the `title` filter. The `{% for %}` loop writes one `<li>` per item, so adding a fourth item in `app.py` needs no change in the HTML. `{{ items|length }}` counts the list. Because an empty list counts as false, `{% if items %}` shows the list when there are items and the `{% else %}` message when there are none. The `<ul>` sits inside the `if` but outside the `for`, so it is written once per page, and the `<li>` lines are written once per item.',
    output: `At /: a heading "Shopping Day", the line "3 things to buy:", and a bulleted list of eggs, milk, and bread.
At /empty: a heading "Nothing To Buy" and the line "Nothing to buy!".`
  },
  quiz: [
    {
      q: 'In a template, which line writes the value of the variable `name` into the page?',
      answer: 1,
      options: [
        ['`{% name %}`', 'No. `{% %}` is for instructions such as `if` and `for`. It does not write a value.'],
        ['`{{ name }}`', 'Yes. Double curly braces mean "work this out and put the result here".'],
        ['`{# name #}`', 'No. `{# #}` is a comment. Jinja removes it from the page.'],
        ['`$name`', 'No. Jinja does not use that notation.']
      ]
    },
    {
      q: 'Your view calls `render_template("page.html", comment=text)`, and `text` is `<b>Hi</b>`. The template says `{{ comment }}`. What does the visitor see?',
      answer: 2,
      options: [
        ['The word **Hi** in bold', 'That would only happen with `{{ comment|safe }}`. By default, Jinja escapes the text.'],
        ['Nothing, because Flask blocks the page', 'No. The page loads normally.'],
        ['The characters `<b>Hi</b>` shown as plain text', 'Yes. Jinja turns `<` and `>` into `&lt;` and `&gt;`, so the browser draws the characters instead of treating them as a tag.'],
        ['A `TemplateSyntaxError`', 'No. The text is only data. It is not part of the template.']
      ]
    },
    {
      q: 'Where must Flask templates be stored?',
      answer: 0,
      options: [
        ['In a folder named exactly `templates`, next to `app.py`', 'Yes. Flask looks for them there. A name such as `template` or a location elsewhere gives `TemplateNotFound`.'],
        ['In the `static` folder, next to the CSS', 'No. Files in `static` are sent to the browser untouched, but templates must be filled in first.'],
        ['In any folder, as long as the file ends in `.html`', 'No. Flask only looks in the `templates` folder.'],
        ['Inside `app.py`, as strings', 'No. That is what lesson 4.3 did, and templates replace it.']
      ]
    },
    {
      q: 'A child template starts with `{% extends "base.html" %}`, followed by a line `<h1>Hello</h1>` that is NOT inside any `{% block %}`. What happens?',
      answer: 3,
      options: [
        ['The heading appears at the top of the page', 'No. Only block content is used.'],
        ['Jinja raises a `TemplateSyntaxError`', 'No. Jinja does not complain.'],
        ['The heading appears twice', 'No. It does not appear at all.'],
        ['The heading is ignored and does not appear on the page', 'Yes. A child template can only fill the blocks the base defines. Everything outside them is dropped, silently.']
      ]
    },
    {
      q: 'The view passes `movies=[...]` with three movies. What does `{{ movies|length }}` show?',
      answer: 1,
      options: [
        ['`movies`', 'No. The braces show the value, not the name.'],
        ['`3`', 'Yes. The `length` filter counts the items in a list.'],
        ['Nothing, because filters only work on text', 'No. `length` works on lists, dictionaries, and text.'],
        ['The first movie', 'That would be `{{ movies|first }}`.']
      ]
    }
  ],
  recap: [
    'A **template** is an HTML file in the `templates/` folder with blanks in it. `render_template("page.html", name=value)` fills it in. Each keyword argument becomes a variable in the template.',
    'Three kinds of brackets: `{{ value }}` shows a value, `{% instruction %}` runs `if` and `for` blocks (each closed with `endif` or `endfor`), and `{# comment #}` is removed.',
    '**Filters** reshape a value with a pipe: `upper`, `title`, `length`, `round(1)`, `join(", ")`, `default("...")`. They can be chained. A misspelled variable is silently empty, but looking inside a missing value raises `UndefinedError`.',
    '**Autoescaping** turns `<`, `>`, `&`, and quotes in every `{{ }}` into harmless text, so visitors cannot inject HTML. Never use `|safe` on anything a visitor could have typed.',
    '**Template inheritance:** a base template defines `{% block %}` slots, and each child starts with `{% extends "base.html" %}` and fills the blocks. Content outside the blocks is ignored. Build links with `{{ url_for("endpoint", name=value) }}`.'
  ]
};
