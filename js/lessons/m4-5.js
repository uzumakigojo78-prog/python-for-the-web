/* Module 4, lesson 5: Static files (CSS, images). */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m4-5'] = {
  id: 'm4-5',
  minutes: 35,
  goal: [
    'explain what a [[static file|static file]] is and how it differs from a page your Python code builds for each [[request]]',
    'place CSS, JavaScript, and images in the `static/` folder of a [[Flask|flask]] project',
    'link them from a [[template]] with `url_for("static", filename=...)`, and say why that is safer than typing the path by hand',
    'add an image with [[alt text]], recognize a `404` for a missing static file, and fix a stylesheet that seems stuck because of the [[cache|cache]]'
  ],
  analogy: {
    icon: '🖼️',
    md: `Picture a small café.

- On the wall hangs a **printed menu card** and a **framed logo**. Every customer sees the exact same card, and nobody has to cook anything to show it. The staff only point at it. That is a **[[static file|static file]]**: it is ready-made, and the server hands it over *as it is*.
- Your **coffee**, on the other hand, is made fresh when you order it, with your name on the cup. That is a **dynamic page**: your [[Python|python]] code builds it for each [[request]], using whatever the visitor asked for.

So far in Module 4 you have been cooking pages with [[templates|template]]. In this lesson you add the things that never change: the stylesheet that decorates the page, the logo, and a small script. They live in one cupboard called \`static/\`, and Flask already knows how to serve them.`
  },
  explain: `In Lesson 3.3 you wrote [[CSS|css]] to style a page, and in Lesson 3.2 you added images with \`<img>\`. Back then the files sat in a folder on your computer and your [[browser]] opened them directly. Now a [[server]] sits in between, so the browser has to **ask your Flask app for each of those files**. Let us see how that works.

### One page is really several requests

When you type an address, the browser sends a \`GET\` request and your app answers with HTML. The browser then reads that HTML from top to bottom. Every time it meets a \`<link rel="stylesheet" href="...">\`, an \`<img src="...">\`, or a \`<script src="...">\`, it realizes it needs **another file**, and it sends **another request** for it.

A page with one stylesheet and one logo therefore costs three requests:

1. \`GET /\` returns the HTML.
2. \`GET /static/style.css\` returns the stylesheet.
3. \`GET /static/logo.svg\` returns the logo.

You have seen this picture before in Lesson 0.2: a request goes out, a [[response]] comes back. The only new idea is that one page can trigger many of these round trips.

### Static versus dynamic

A **[[static file|static file]]** is a file that the server sends exactly as it is stored on disk. Nobody runs any Python to produce it, and every visitor receives the same bytes. CSS files, JavaScript files, images, fonts, and PDF downloads are typical static files.

A **dynamic page** is built by your code for each request. Your \`index.html\` template is dynamic: Jinja fills in the blanks (\`{{ treat }}\`) and the result can differ from one visitor to the next.

| | Static file | Dynamic page |
|---|---|---|
| Example | \`style.css\`, \`logo.svg\` | \`index.html\` rendered from a template |
| Who makes it? | You, once, by hand | Your Python code, on every request |
| Same for everyone? | Yes | Not necessarily |
| Lives in | \`static/\` | \`templates/\` (the template) plus your route |

:::why Why keep them in separate folders?
Flask treats the two folders very differently. Files in \`templates/\` are **never sent to the browser as they are**: Flask reads them, fills in the blanks, and sends only the result. Files in \`static/\` **are** sent as they are, to anyone who asks for them. Keeping them apart makes it obvious which files are private recipes and which are printed menus.
:::

### The project layout

Every Flask project in this course follows the same shape. Here is the project you will build in this lesson:

\`\`\`text
bakery/
├── app.py                  <- your Python code
├── templates/
│   └── index.html          <- the page (dynamic)
└── static/
    ├── style.css           <- the stylesheet (static)
    └── logo.svg            <- the logo (static)
\`\`\`

The folder names matter. Flask looks for \`templates/\` and \`static/\` **right next to \`app.py\`**, and it spells them exactly like that: lowercase, with the \`s\` at the end of \`templates\` and none at the end of \`static\`.

### Flask serves \`static/\` for you

You do not write a route for your CSS. When you create \`Flask(__name__)\`, Flask quietly adds one special route for you that works like this:

\`\`\`text
/static/<filename>   ->   the file static/<filename>
\`\`\`

So \`static/style.css\` is available at \`/static/style.css\`, and \`static/img/logo.svg\` is available at \`/static/img/logo.svg\`. If the file does not exist, Flask answers with the familiar \`404 Not Found\` from Lesson 3.1.

:::warn Everything in static/ is public
Anyone who knows (or guesses) the name of a file in \`static/\` can download it. Put only things you are happy to show the whole world there: styles, images, scripts. Never put passwords, secret keys, a database, or your Python code in \`static/\`.
:::`,
  diagram: 'request-response',
  sections: [
    {
      h: 'Linking to static files with url_for',
      md: `Here is the line that connects your page to its stylesheet. It goes inside \`<head>\` in \`templates/index.html\`:

\`\`\`html
<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
\`\`\`

Read it from the inside out:

- \`url_for(...)\` asks Flask to **build a URL** for you. In Lesson 4.3 you used it to build links to your own routes.
- \`'static'\` is the name Flask gave to its built-in static route. You did not have to create it.
- \`filename='style.css'\` says which file inside the \`static/\` folder you want.
- The double curly braces \`{{ ... }}\` tell Jinja: "run this, and put the result right here in the HTML."

When Flask renders the template, the browser receives plain HTML with the finished address:

\`\`\`html
<link rel="stylesheet" href="/static/style.css">
\`\`\`

### Why not type /static/style.css yourself?

Typing \`href="/static/style.css"\` works on your laptop, so why bother with \`url_for\`? Three reasons:

1. **It keeps working wherever your app is hosted.** Some hosts run an app under a sub-folder, such as \`https://example.com/bakery/\`. Then the file really lives at \`/bakery/static/style.css\`. \`url_for\` knows where the app is mounted and builds the right address; a hand-typed one breaks.
2. **There is one place to change.** If you ever tell Flask to serve static files at a different address (its \`static_url_path\` setting), every \`url_for\` call follows automatically.
3. **It builds the address from the filename you give.** You write the part you care about (\`style.css\`), and Flask takes care of the prefix.

:::tip Always use the keyword filename=
Write \`url_for('static', filename='style.css')\`. The \`filename=\` part is a *keyword argument*: a value passed together with its name, like \`end=" "\` in \`print()\` from Lesson 2.1. Leaving it out is one of the most common mistakes, and you will see the error it causes further down this page.
:::

### Subfolders keep big projects tidy

As a project grows, you can group files in subfolders of \`static/\`:

\`\`\`text
static/
├── css/
│   └── style.css
├── js/
│   └── app.js
└── img/
    └── logo.svg
\`\`\`

Then the filename includes the subfolder, with forward slashes: \`url_for('static', filename='css/style.css')\` gives \`/static/css/style.css\`. In this lesson we keep everything directly inside \`static/\` so the paths stay short.`
    },
    {
      h: 'Linking CSS, JavaScript, and images',
      md: `Each kind of static file has its own HTML tag, which you already know from Module 3. Only the address changes: it now comes from \`url_for\`.

| What | Tag from Module 3 | With Flask |
|---|---|---|
| Stylesheet (Lesson 3.3) | \`<link rel="stylesheet" href="style.css">\` | \`<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">\` |
| Script (Lesson 3.4) | \`<script src="app.js"></script>\` | \`<script src="{{ url_for('static', filename='app.js') }}" defer></script>\` |
| Image (Lesson 3.2) | \`<img src="logo.svg" alt="...">\` | \`<img src="{{ url_for('static', filename='logo.svg') }}" alt="...">\` |

### Adding a JavaScript file

Suppose you want a button that shows a greeting. The script lives in \`static/app.js\`:

\`\`\`javascript
// static/app.js
const button = document.querySelector("#greet");
const message = document.querySelector("#message");

button.addEventListener("click", () => {
  message.textContent = "Fresh bread is ready at 8 a.m.!";
});
\`\`\`

and the template loads it. Here is the complete \`templates/index.html\` for that version of the page:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
  <script src="{{ url_for('static', filename='app.js') }}" defer></script>
</head>
<body>
  <h1>Tiny Bakery</h1>
  <button id="greet">Say hello</button>
  <p id="message"></p>
</body>
</html>
\`\`\`

The \`defer\` attribute (Lesson 3.4) tells the browser to run the script after the page has been read, so the button already exists when the script looks for it.

### Images and alt text

An image is a static file like any other. Always add \`alt\` text (Lesson 3.2): it is what screen readers say aloud, and what the browser shows if the image cannot load.

\`\`\`html
<img src="{{ url_for('static', filename='logo.svg') }}"
     alt="Tiny Bakery logo: a loaf of bread" width="64" height="64">
\`\`\`

The \`width\` and \`height\` attributes reserve space, so the page does not jump around while the image loads.

### An image written as text: SVG

Most images (photos, \`.png\`, \`.jpg\`) are binary files you cannot edit in a text editor. **SVG** is different: it is a picture described in **text**, a bit like HTML. You can open \`logo.svg\` in your code editor, change a number, and see the shape change. That makes it perfect for a logo or an icon, and perfect for this course, because you can type it into the practice editor like any other file.

:::note What the practice browser does with images
The practice browser applies your \`static/style.css\` to the page, so you can watch your CSS change the design. It cannot always load images from \`static/\` the way a real browser does. If the logo shows up as a small broken-image box with its alt text, that is the practice area talking, not your code. Type \`/static/logo.svg\` into its address bar to see that Flask serves the file, and run the app on your own computer (below) to see the logo in a real browser.
:::`
    },
    {
      h: 'The 404 for a missing file',
      md: `Because the browser asks for every static file separately, a wrong path does **not** crash your page. It breaks quietly: the page loads, but the stylesheet does not.

Open your browser's developer tools (Lesson 3.3 showed how, with F12) and look at the Network tab. A missing stylesheet appears as a red line:

\`\`\`text
GET /static/style.css   404 NOT FOUND
\`\`\`

and in the terminal where Flask runs, you will see the same thing:

\`\`\`text
127.0.0.1 - - [20/Dec/2026 10:12:41] "GET /static/style.css HTTP/1.1" 404 -
\`\`\`

A \`404\` for a static file always means one of three things:

1. The file is **not inside the \`static/\` folder**, or the folder is spelled differently.
2. The **filename in the template** differs from the real filename, even by one letter or one capital.
3. The file is in a **subfolder** but the subfolder is missing from \`filename=\`.

:::tip Test the file by itself
Type the address straight into the browser: \`http://127.0.0.1:5000/static/style.css\`. If you see the text of your CSS, the file is found and the problem is somewhere else. If you see "Not Found", fix the file's name or location first.
:::

:::why url_for does not check the file
\`url_for('static', filename='styles.css')\` happily builds \`/static/styles.css\` even when no such file exists. It only builds addresses. It never looks inside the folder. That is why a typo gives a \`404\` in the browser, and not an error in Python.
:::`
    },
    {
      h: 'Caching: why the old CSS sometimes sticks',
      md: `Browsers are impatient. Downloading the same stylesheet again on every page would waste time, so a browser keeps a **copy** of files it already fetched in a hidden storage area called the **[[cache|cache]]**. Next time, it may reuse the copy without asking your server again.

How long may the browser reuse its copy? The server decides, with a [[header]] on the response. Flask's development setup sends static files with \`Cache-Control: no-cache\`, which means "keep a copy, but check with me before you use it". So on your own computer, a normal refresh usually picks up your new CSS: the browser asks, and Flask either sends the new file (\`200\`) or answers \`304 Not Modified\` ("your copy is still current") when nothing changed. Seeing \`304\` in the log is normal and good.

Real hosting is different. Many hosts and speed-up services tell browsers to keep static files for hours or days without asking. There, a visitor (or you) can keep seeing an old stylesheet after you publish a change. Browser extensions and some browser settings can cause the same effect while you develop.

When a page looks stuck on an old version, a **[[hard refresh|hard refresh]]** tells the browser to ignore its copies and download everything again:

| Computer | Hard refresh |
|---|---|
| Windows or Linux | **Ctrl + F5** (or **Ctrl + Shift + R**) |
| macOS | **Cmd + Shift + R** |

While you are developing, you can also open the developer tools (F12), go to the **Network** tab, and tick **Disable cache**. The browser then skips its copies as long as the tools stay open.

:::tip Check the server before blaming the browser
If a hard refresh does not help, open \`/static/style.css\` directly in the address bar. If you see your **new** CSS there, the server is fine and the browser is holding on to an old copy. If you see the **old** CSS, you probably saved in a different folder or forgot to save the file.
:::`
    },
    {
      h: 'Running it on your own computer',
      md: `When you have a Flask project folder on your computer (the layout above), open a terminal inside the folder that contains \`app.py\`, activate your virtual environment from Lesson 1.5, and start the app:

\`\`\`terminal
$ flask --app app run --debug
 * Serving Flask app 'app'
 * Debug mode: on
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET /static/style.css HTTP/1.1" 200 -
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET /static/logo.svg HTTP/1.1" 200 -
\`\`\`

- \`flask\` is the command-line tool that came with Flask.
- \`--app app\` means "the app lives in the file \`app.py\`" (the word is the file name without \`.py\`).
- \`run\` starts the development [[server]].
- \`--debug\` turns on debug mode: the server restarts when you save a file, and errors show a helpful page.

Then visit \`http://127.0.0.1:5000/\`. Look at the three log lines: one page, three requests, exactly as described at the start of the lesson. A status of \`200\` after a file name means "found and sent"; a \`404\` means "no such file".`
    }
  ],
  code: {
    lang: 'python',
    flask: true,
    file: 'app.py',
    src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    treats = ["Sourdough loaf", "Cinnamon roll", "Lemon tart"]
    return render_template("index.html", treats=treats)


if __name__ == "__main__":
    app.run(debug=True)`,
    files: {
      'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <header>
    <img src="{{ url_for('static', filename='logo.svg') }}"
         alt="Tiny Bakery logo: a loaf of bread" width="64" height="64">
    <h1>Tiny Bakery</h1>
  </header>

  <main>
    <h2>Fresh today</h2>
    <ul>
      {% for treat in treats %}
      <li>{{ treat }}</li>
      {% endfor %}
    </ul>
  </main>
</body>
</html>
`,
      'static/style.css': `body {
  font-family: Georgia, serif;
  background: #fff7ea;
  color: #3b2a1a;
  max-width: 32rem;
  margin: 2rem auto;
  padding: 0 1rem;
}

header {
  display: flex;
  align-items: center;
  gap: 1rem;
  border-bottom: 3px solid #c8793a;
}

h1 {
  color: #8a4b1c;
}

li {
  padding: 0.4rem 0;
}
`,
      'static/logo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <circle cx="32" cy="32" r="30" fill="#f4c27a"/>
  <ellipse cx="32" cy="37" rx="20" ry="13" fill="#c8793a"/>
  <path d="M20 33 q4 -7 8 0 M30 31 q4 -7 8 0 M40 33 q4 -7 8 0"
        stroke="#fff3dc" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>
`
    },
    requests: [
      { method: 'GET', path: '/', expect: { status: 200, contains: ['Tiny Bakery', 'Sourdough loaf', '/static/style.css', '/static/logo.svg', 'alt='] } },
      { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: ['background', 'font-family'] } },
      { method: 'GET', path: '/static/logo.svg', expect: { status: 200, contains: '<svg' } },
      { method: 'GET', path: '/static/missing.css', expect: { status: 404 } }
    ],
    notes: {
      1: ['Imports `Flask` (the class that creates your app) and `render_template` (the function that fills in a template).', 'You need `render_template` to turn `templates/index.html` into the HTML page. You do **not** import anything for static files: Flask handles them on its own.'],
      3: ['Creates the app object. `__name__` tells Flask where this file lives.', 'Flask uses that location to find the `templates/` and `static/` folders that sit next to `app.py`. It also registers the built-in `/static/<filename>` route here.'],
      6: ['Registers the home page: requests for `/` go to the function below.', 'This is the route for the dynamic part of the page. The static files need no route of their own.'],
      7: ['Defines the view function `home()`.', 'Flask calls it every time a visitor asks for `/`.'],
      8: ['Makes a list of three treats.', 'The template will loop over this list, which shows that the page is built fresh by Python while the CSS and logo stay fixed.'],
      9: ['Renders `templates/index.html`, passing the list in as `treats`, and returns the finished HTML.', 'The template then calls `url_for("static", ...)` to build the addresses of the stylesheet and the logo.'],
      12: ['Runs only when you start the file with `python app.py`.', 'It keeps the usual way of starting a server on your own computer. The practice area skips it because your app is already running.'],
      13: ['Starts the development server with debug mode on.', 'Debug mode restarts the server when you save and shows helpful error pages. Never leave it on for a real public site.']
    }
  },
  walkthrough: `Here is what happens when you press **Run app** (and what a real browser does on your own computer). Notice how **one** page address leads to **several** requests.

1. The browser sends \`GET /\`.
2. Flask looks through your routes and finds \`@app.route("/")\`. It calls \`home()\`.
3. \`home()\` makes the list of treats and calls \`render_template("index.html", treats=treats)\`.
4. Jinja reads \`templates/index.html\`. For \`{{ url_for('static', filename='style.css') }}\` it asks Flask to build an address, and gets \`/static/style.css\`. It does the same for the logo. The \`{% for %}\` loop writes one \`<li>\` per treat.
5. Flask sends the finished HTML back with status \`200\`.
6. The browser reads the HTML. At the \`<link>\` tag it realizes it needs a stylesheet, and sends **a second request**: \`GET /static/style.css\`.
7. Flask matches that URL to its built-in static route, finds \`static/style.css\` on disk, and sends the file **exactly as it is**, with the content type \`text/css\`. No view function of yours runs.
8. At the \`<img>\` tag the browser sends **a third request**: \`GET /static/logo.svg\`, answered the same way with the type \`image/svg+xml\`.
9. With the HTML, the CSS, and the logo all in hand, the browser draws the finished page.
10. The checker (and you, in the address bar) can also ask for \`/static/missing.css\`. No such file exists, so Flask answers \`404 Not Found\`.`,
  output: `Practice browser: a page with a cream background and a brown heading "Tiny Bakery" (with the loaf logo beside it when images load), a thick brown line under the header, and a list under "Fresh today":

Sourdough loaf
Cinnamon roll
Lemon tart

Server log (practice area):
GET /  →  200 OK

Server log (on your own computer, one line per request):
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET /static/style.css HTTP/1.1" 200 -
127.0.0.1 - - [20/Dec/2026 10:12:40] "GET /static/logo.svg HTTP/1.1" 200 -`,
  mistakes: [
    {
      title: 'Putting style.css outside the static folder (404 Not Found)',
      md: 'The file exists and the link looks right, but the stylesheet sits next to `app.py` instead of inside `static/`. Flask only serves files from the `static/` folder, so the request for `/static/style.css` finds nothing.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/static/style.css' } },
          { method: 'GET', path: '/static/style.css', expect: { status: 404 } }
        ]
      },
      error: `127.0.0.1 - - [20/Dec/2026 10:12:41] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [20/Dec/2026 10:12:41] "GET /static/style.css HTTP/1.1" 404 -
(the page loads, but the heading is plain black: no Python error appears)`,
      fix: 'Create a folder named exactly `static` next to `app.py` and move `style.css` into it. The `404` line turns into a `200`, and the heading turns brown.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'static/style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/static/style.css' } },
          { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: 'color' } }
        ]
      }
    },
    {
      title: 'A misspelled filename in url_for (404, and no Python error)',
      md: 'The file is `static/style.css`, but the template asks for `styles.css`. `url_for` does not look at the folder, so Flask builds the address without complaint, and the browser gets a `404`.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='styles.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'static/style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/static/styles.css' } },
          { method: 'GET', path: '/static/styles.css', expect: { status: 404 } }
        ]
      },
      error: `127.0.0.1 - - [20/Dec/2026 10:14:09] "GET /static/styles.css HTTP/1.1" 404 -
(no Python error: the page loads without any styling)`,
      fix: 'Compare the name in the template with the real file name, letter by letter. Capital letters count too: `Style.css` and `style.css` are different names on many servers. Here, change `styles.css` to `style.css`.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'static/style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/static/style.css' } },
          { method: 'GET', path: '/static/style.css', expect: { status: 200 } }
        ]
      }
    },
    {
      title: 'Leaving out filename= in url_for (TypeError)',
      md: '`url_for` expects the endpoint name first and everything else as **keyword** arguments. Passing the file name as a second, positional argument makes Flask raise a `TypeError` while it renders the template, so you get a `500` page instead of your page.',
      code: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', 'style.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'static/style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/' }
        ]
      },
      error: `Traceback (most recent call last):
  File "app.py", line 8, in home
    return render_template("index.html")
  File "templates/index.html", line 6, in top-level template code
    <link rel="stylesheet" href="{{ url_for('static', 'style.css') }}">
TypeError: Flask.url_for() takes 2 positional arguments but 3 were given`,
      fix: 'Write the keyword name: `url_for(\'static\', filename=\'style.css\')`. Read the last line of the error as a clue: "takes 2 positional arguments but 3 were given" counts the app itself, the endpoint, and the stray file name. The file name should have been passed by keyword.',
      fixed: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")`,
        files: {
          'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tiny Bakery</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Tiny Bakery</h1>
</body>
</html>
`,
          'static/style.css': `h1 {
  color: #8a4b1c;
}
`
        },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: '/static/style.css' } }
        ]
      }
    },
    {
      title: 'The browser keeps showing the old CSS (no error at all)',
      md: 'You change `h1` from brown to blue in `static/style.css`, save, and press refresh. The heading is still brown. Locally, the usual cause is that the file was not saved, or you edited a different copy of it. On a published site, the browser may also be reusing a copy it saved earlier, because the host told it to keep static files for a while.',
      code: {
        lang: 'css',
        src: `/* static/style.css, edited and saved */
h1 {
  color: royalblue;
}`
      },
      error: '(no error: the page still shows the brown heading)',
      fix: 'First, visit `/static/style.css` directly in the address bar. If you see the **old** CSS, the server has the old file: save it, and check that you edited the file inside this project\'s `static/` folder. If you see the **new** CSS, the browser is holding an old copy: do a hard refresh (**Ctrl + F5** on Windows and Linux, **Cmd + Shift + R** on a Mac), or open the developer tools (F12), go to the Network tab, and tick **Disable cache**.'
    }
  ],
  project: {
    title: 'Style the quote-of-the-day site',
    md: `Build a tiny site that shows one **quote of the day**, with a stylesheet and a logo. The quote changes at midnight, because the route picks it with today's date.

**Plan.**
1. \`app.py\` keeps a list of quotes and picks one with \`date.today().toordinal() % len(QUOTES)\`.
2. \`templates/index.html\` shows the quote and links the stylesheet and logo with \`url_for\`.
3. \`static/style.css\` gives the page a card layout.
4. \`static/logo.svg\` is a simple quotation-mark logo, written as text.

\`\`\`text
quote-site/
├── app.py
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── logo.svg
\`\`\`

The checker asks for the home page, the stylesheet, and the logo, as a browser would.`,
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from datetime import date

from flask import Flask, render_template

app = Flask(__name__)

QUOTES = [
    ("A journey of a thousand miles begins with a single step.", "Lao Tzu"),
    ("Well begun is half done.", "Aristotle"),
    ("Errors are clues, not failures.", "Your friendly tutor"),
    ("Small steps still move you forward.", "Anonymous"),
]


@app.route("/")
def home():
    index = date.today().toordinal() % len(QUOTES)
    text, author = QUOTES[index]
    return render_template("index.html", text=text, author=author)


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quote of the Day</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <main class="card">
    <img src="{{ url_for('static', filename='logo.svg') }}"
         alt="A large quotation mark" width="56" height="56">
    <h1>Quote of the Day</h1>
    <blockquote>
      <p>{{ text }}</p>
      <footer>{{ author }}</footer>
    </blockquote>
  </main>
</body>
</html>
`,
        'static/style.css': `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #e0ecff, #f6e8ff);
  font-family: Georgia, serif;
  color: #26264a;
}

.card {
  background: white;
  max-width: 28rem;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 8px 24px rgba(38, 38, 74, 0.15);
  text-align: center;
}

h1 {
  font-size: 1.1rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #6b4bd8;
}

blockquote {
  margin: 1.5rem 0 0;
}

blockquote p {
  font-size: 1.4rem;
  line-height: 1.5;
}

blockquote footer {
  margin-top: 1rem;
  color: #6b6b8a;
  font-style: italic;
}
`,
        'static/logo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="56" height="56">
  <circle cx="28" cy="28" r="27" fill="#6b4bd8"/>
  <text x="28" y="42" text-anchor="middle" font-family="Georgia, serif"
        font-size="44" fill="white">&#8220;</text>
</svg>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Quote of the Day', '/static/style.css', '/static/logo.svg', 'alt="A large quotation mark"'] } },
        { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: ['.card', 'blockquote'] } },
        { method: 'GET', path: '/static/logo.svg', expect: { status: 200, contains: '<svg' } }
      ],
      notes: {
        1: ['Imports `date` from Python\'s `datetime` module.', '`date.today()` gives today\'s date, which the route uses to choose the quote.'],
        3: ['Imports `Flask` and `render_template`.', 'Same two tools as before: one creates the app, the other fills in the template.'],
        5: ['Creates the Flask app.', 'This also gives you the built-in `/static/<filename>` route for `style.css` and `logo.svg`.'],
        7: ['Starts a list called `QUOTES`; each item is a pair `(text, author)`.', 'Keeping the data in one list means you can add a quote without touching the template.'],
        8: ['The first quote and its author.', 'Each pair is a tuple (Lesson 2.7), so it unpacks into two variables later.'],
        9: ['The second quote.', 'More quotes make the day-to-day rotation more interesting.'],
        10: ['The third quote.', 'The list can hold as many pairs as you like.'],
        11: ['The fourth quote.', 'The modulo in the route keeps the index inside the list, whatever its length.'],
        12: ['Closes the list.', 'The closing bracket ends the data.'],
        15: ['Registers the home page route.', 'The only dynamic page of the site; the CSS and logo need no route.'],
        16: ['Defines the view function `home()`.', 'Flask calls it for every request to `/`.'],
        17: ['Turns today\'s date into a number (`toordinal()`) and takes the remainder after dividing by the number of quotes.', 'The result is always between 0 and 3, and it changes once a day, so the quote changes at midnight.'],
        18: ['Unpacks the chosen pair into `text` and `author`.', 'Gives the template two clearly named values.'],
        19: ['Renders `index.html` with the two values and returns the page.', 'The template places them inside the card and builds the static file addresses with `url_for`.'],
        22: ['Runs only when you start the file with `python app.py`.', 'Keeps the standard way to launch the server on your own computer.'],
        23: ['Starts the development server with debug mode on.', 'Debug mode restarts after each save. Turn it off for a public site.']
      }
    },
    output: `Practice browser: a centered white card on a soft blue and lilac background. Inside it: a purple round logo with a quotation mark (when images load), the small purple title QUOTE OF THE DAY, and one of the four quotes with its author in italics underneath.

Server log:
GET /  →  200 OK`
  },
  exercise: {
    md: `The page below works, but it looks plain: the template forgot to link its stylesheet and its logo.

Your task, in **\`templates/index.html\`**:

1. Add a \`<link>\` inside \`<head>\` that loads \`static/style.css\` with \`url_for\`.
2. Add an \`<img>\` at the top of \`<body>\` that shows \`static/logo.svg\`, with helpful \`alt\` text.

Then press **Run app** and watch the page change. In the address bar of the practice browser, also try \`/static/style.css\` to see that Flask serves the file by itself.`,
    starter: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html", city="Lisbon")


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Visit {{ city }}</title>
  <!-- 1. link static/style.css here -->
</head>
<body>
  <!-- 2. show static/logo.svg here, with alt text -->
  <h1>Visit {{ city }}</h1>
  <p>Trams, tiles, and custard tarts.</p>
</body>
</html>
`,
        'static/style.css': `body {
  font-family: system-ui, sans-serif;
  background: #eef6ff;
  color: #12355b;
  text-align: center;
  padding: 2rem;
}

h1 {
  color: #d1495b;
}
`,
        'static/logo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="12" fill="#d1495b"/>
  <path d="M12 44 L32 16 L52 44 Z" fill="#fff"/>
</svg>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'Visit Lisbon' } }
      ]
    },
    hints: [
      'The stylesheet goes inside `<head>`: `<link rel="stylesheet" href="{{ url_for(\'static\', filename=\'style.css\') }}">`.',
      'The logo uses the same `url_for`, with a different file name: `<img src="{{ url_for(\'static\', filename=\'logo.svg\') }}" alt="..." width="64" height="64">`.',
      'If the page is still plain after you press Run app, open `/static/style.css` in the address bar. If you see "Not Found", check the spelling of the file name.'
    ],
    solution: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: `from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html", city="Lisbon")


if __name__ == "__main__":
    app.run(debug=True)`,
      files: {
        'templates/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Visit {{ city }}</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <img src="{{ url_for('static', filename='logo.svg') }}"
       alt="Travel logo: a red square with a white mountain" width="64" height="64">
  <h1>Visit {{ city }}</h1>
  <p>Trams, tiles, and custard tarts.</p>
</body>
</html>
`,
        'static/style.css': `body {
  font-family: system-ui, sans-serif;
  background: #eef6ff;
  color: #12355b;
  text-align: center;
  padding: 2rem;
}

h1 {
  color: #d1495b;
}
`,
        'static/logo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="12" fill="#d1495b"/>
  <path d="M12 44 L32 16 L52 44 Z" fill="#fff"/>
</svg>
`
      },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Visit Lisbon', '/static/style.css', '/static/logo.svg', 'alt="Travel logo'] } },
        { method: 'GET', path: '/static/style.css', expect: { status: 200, contains: 'background' } },
        { method: 'GET', path: '/static/logo.svg', expect: { status: 200, contains: '<svg' } }
      ]
    },
    solutionMd: 'Both additions use `url_for("static", filename=...)`, so the browser receives the finished addresses `/static/style.css` and `/static/logo.svg`. The `<link>` belongs in `<head>` because the browser should know about the stylesheet before it draws the page. The `<img>` needs `alt` text so screen readers can describe it, and the page still makes sense when the image cannot load.',
    output: `Practice browser: a light blue page with a red "Visit Lisbon" heading centered under the logo (the logo shows when images load), followed by the line "Trams, tiles, and custard tarts."`
  },
  quiz: [
    {
      q: 'Which of these is a static file?',
      answer: 2,
      options: [
        ['A template that loops over a list of treats', 'No. A template is filled in by Python on every request, so the result is dynamic.'],
        ['A Python view function', 'No. A view function is code that runs, and it never gets sent to the browser.'],
        ['A stylesheet called `style.css` that Flask sends exactly as stored', 'Yes. The server sends the bytes unchanged, and every visitor gets the same file.'],
        ['The JSON your API builds from a database', 'No. That data is built for each request, so it is dynamic.']
      ]
    },
    {
      q: 'Your project has `static/img/logo.svg`. Which template code builds the correct address?',
      answer: 1,
      options: [
        ['`url_for(\'static\', \'img/logo.svg\')`', 'Close, but the file name must be passed by keyword (`filename=`). Passing it positionally raises a `TypeError`.'],
        ['`url_for(\'static\', filename=\'img/logo.svg\')`', 'Yes. The subfolder is part of the filename, written with forward slashes, and the result is `/static/img/logo.svg`.'],
        ['`url_for(\'static\', filename=\'logo.svg\')`', 'This leaves out the `img/` subfolder, so the address points to a file that does not exist and gives a `404`.'],
        ['`url_for(\'img\', filename=\'logo.svg\')`', 'There is no endpoint named `img`. Flask\'s built-in static route is called `static`.']
      ]
    },
    {
      q: 'Why is `href="{{ url_for(\'static\', filename=\'style.css\') }}"` better than typing `href="/static/style.css"`?',
      answer: 0,
      options: [
        ['It keeps working if the app is hosted under a sub-path, because Flask builds the address for you', 'Yes. Flask knows where the app is mounted, so the generated address is right on your laptop and on the host.'],
        ['It makes the CSS download faster', 'The speed is the same. The benefit is a correct address.'],
        ['It checks that `style.css` exists and warns you if it does not', 'No. `url_for` never looks in the folder, so a typo still gives a `404`.'],
        ['It hides the CSS file from visitors', 'No. Static files are public, and anyone can open `/static/style.css`.']
      ]
    },
    {
      q: 'You changed a color in `static/style.css`, saved, and refreshed. Opening `/static/style.css` directly shows the new color, but the page still looks the same. What should you try?',
      answer: 3,
      options: [
        ['Restart your computer', 'That is far more work than needed. Nothing is wrong with the computer.'],
        ['Rewrite the route in `app.py`', 'The route does not decide how the CSS looks. This is almost certainly the browser\'s saved copy.'],
        ['Rename the file to `style2.css`', 'That might work by accident, but it hides the real cause and breaks the link in the template.'],
        ['A hard refresh (Ctrl + F5, or Cmd + Shift + R on a Mac)', 'Yes. The server already has the new file, so the browser is using an old cached copy. A hard refresh makes it download the stylesheet again.']
      ]
    },
    {
      q: 'The browser shows your page without any styling. The server log contains `"GET /static/style.css HTTP/1.1" 404 -`. What does the log line tell you?',
      answer: 1,
      options: [
        ['Your Python code crashed', 'A crash would give a `500` and a traceback. A `404` means "not found".'],
        ['Flask received the request but found no file at that path inside `static/`', 'Yes. Check the folder name, the file name (letter by letter), and any subfolder.'],
        ['The browser is not allowed to download CSS', 'Browsers download CSS all the time. The server has no such file at that address.'],
        ['The HTML page itself was not found', 'The page loaded fine (it was the `GET /` line with `200`). Only the stylesheet request failed.']
      ]
    }
  ],
  recap: [
    'A **static file** (CSS, JavaScript, images) is sent exactly as stored; a **dynamic page** is built by your code for each request. Flask serves everything in `static/` at `/static/<filename>` without any route of yours.',
    'Link static files with `url_for(\'static\', filename=\'style.css\')`, always with the keyword `filename=`. It builds the right address wherever the app is hosted.',
    'The same tags from Module 3 apply: `<link>` for CSS, `<script src defer>` for JavaScript, `<img src alt>` for images. SVG is an image written as text.',
    'A missing or misspelled file gives a `404` in the browser and **no Python error**: check the folder, the file name, and test `/static/...` directly in the address bar.',
    'Browsers keep a **cache** of files. If an edited stylesheet looks unchanged, open `/static/style.css` directly, then do a **hard refresh** (Ctrl + F5, or Cmd + Shift + R).'
  ]
};
