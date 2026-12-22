/* Module 0 – Welcome */

window.LESSONS['m0-1'] = {
  id: 'm0-1',
  minutes: 15,
  goal: [
    'explain in your own words what a [[program]] is and what [[programming]] means',
    'name a few things [[Python|python]] is good for, especially building websites',
    'read a tiny Python program and predict what it will show',
    'run your first Python code, right here in your browser'
  ],
  analogy: {
    icon: '🧑‍🍳',
    md: `Think of a recipe. A recipe is a list of steps, written in order, that anyone can follow to make the same dish: "crack two eggs", "whisk for one minute", "pour into a hot pan".

A [[program]] is a recipe for a computer. It is a list of instructions, in order, that the computer follows exactly. The computer is a very fast, very obedient cook with no imagination at all. It will never guess what you meant. If the recipe says "add salt" but not how much, it gets stuck.

That is why programming feels strict at first. You are learning to write recipes that are so clear that a machine with zero common sense can follow them.`
  },
  explain: `**[[Programming]]** is writing instructions for a computer. The instructions are called **[[code]]**, and a complete set of instructions that does a job is a **[[program]]**.

Computers do not understand English. They understand a [[programming language|programming language]]: a language with a small vocabulary and very strict grammar rules, called [[syntax]]. There are hundreds of programming languages. In this course you will learn **[[Python|python]]**.

### Why Python?

Python was designed to be easy for humans to read. Compare these two ways of saying "show the word Hello":

| Language | Code |
|---|---|
| Python | \`print("Hello")\` |
| Java | \`System.out.println("Hello");\` |

Both work. Python's version has less clutter, so you can focus on the idea instead of the punctuation.

Python is also one of the most used languages in the world. People use it for:

- **Websites and web apps.** Instagram, Pinterest, and parts of Spotify run on Python. This is what you will learn.
- **Automation.** Renaming 1,000 files, filling in spreadsheets, sending reminder emails.
- **Data and science.** Analyzing results, drawing charts, training AI models.
- **Games, robots, and tools.** Small games, Raspberry Pi gadgets, command-line helpers.

### How a program runs

You write code in a plain text file whose name ends in \`.py\`, such as \`hello.py\`. Then a program called the **Python [[interpreter]]** reads your file from top to bottom and carries out each instruction, one line at a time. Whatever your program shows is called its **[[output]]**.

:::why Why does the order of lines matter?
The interpreter reads your file like you read a recipe: top to bottom, one step at a time. It never skips ahead or goes back unless you tell it to. Later you will learn ways to repeat steps or skip them, but the starting rule is always "top to bottom".
:::

### You will make mistakes, and that is the plan

Every programmer, including people who have done this for 30 years, writes code that does not work the first time. A mistake in code is called a **[[bug]]**, and fixing it is called **[[debugging]]**. When something goes wrong, Python prints an error message that tells you what happened and on which line.

:::tip Errors are clues, not failures
An error message is Python trying to help you. Read it slowly. It usually tells you exactly what to fix. This course shows you the common errors before you meet them, so they will feel familiar.
:::`,
  diagram: 'program-flow',
  code: {
    lang: 'python',
    file: 'hello.py',
    src: `# My very first program
print("Hello! I am learning Python.")
print(2 + 3)
name = "Sam"
print("Nice to meet you,", name)`,
    notes: {
      1: ['A **comment**: a note for humans. Python ignores everything after the `#` symbol.', 'Comments let you explain your thinking to your future self and to other people. They never change what the program does.'],
      2: ['Shows the text `Hello! I am learning Python.` on the screen.', '`print()` is how a program shows you something. The quotes tell Python "this is text, show it exactly as written".'],
      3: ['Works out `2 + 3` and shows the answer, `5`.', 'There are no quotes here, so Python treats `2 + 3` as math, not as text. It calculates first, then prints the result.'],
      4: ['Stores the text `"Sam"` under the name `name`.', 'This is a **variable**: a labeled box holding a value, so you can use it later. You will learn all about variables in Module 2.'],
      5: ['Shows `Nice to meet you,` followed by whatever is stored in `name`.', 'When you give `print()` several things separated by commas, it shows them in order with a space between each. Python looks inside the `name` box and finds `Sam`.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to watch Python run the program one line at a time. The yellow line is the one Python is **about to run**. Notice that the comment on line 1 is skipped completely, and that the variable \`name\` only appears in the table after line 4 has run.`,
  output: `Hello! I am learning Python.
5
Nice to meet you, Sam`,
  mistakes: [
    {
      title: 'Forgetting the quotes around text',
      md: 'Without quotes, Python thinks `Hello` is the name of something you created earlier (a variable). It looks for it, cannot find it, and stops.',
      code: { lang: 'python', src: 'print(Hello)' },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(Hello)
          ^^^^^
NameError: name 'Hello' is not defined`,
      fix: 'Put text inside quotes. Either double quotes `"Hello"` or single quotes `\'Hello\'` work, as long as both ends match.',
      fixed: { lang: 'python', src: 'print("Hello")' }
    },
    {
      title: 'Using a capital letter: Print instead of print',
      md: 'Python is **case-sensitive**: `Print` and `print` are two completely different names to it. Only the lowercase one exists.',
      code: { lang: 'python', src: 'Print("Hello")' },
      error: `Traceback (most recent call last):
  File "main.py", line 1, in <module>
    Print("Hello")
    ^^^^^
NameError: name 'Print' is not defined. Did you mean: 'print'?`,
      fix: 'Use lowercase `print`. Notice how helpful the error is: it even suggests the right spelling at the end.',
      fixed: { lang: 'python', src: 'print("Hello")' }
    },
    {
      title: 'Forgetting the closing parenthesis',
      md: 'Every opening `(` needs a matching closing `)`. If one is missing, Python cannot understand the line at all, so it reports a **SyntaxError** (a grammar mistake) before running anything.',
      code: { lang: 'python', src: 'print("Hello"' },
      error: `  File "main.py", line 1
    print("Hello"
         ^
SyntaxError: '(' was never closed`,
      fix: 'Add the missing `)` at the end. The little `^` arrow in the error points at the parenthesis that was never closed.',
      fixed: { lang: 'python', src: 'print("Hello")' }
    }
  ],
  exercise: {
    md: `Change the program so it introduces **you**:

1. Make the first line print a greeting of your choice.
2. Make the second print show the answer to \`7 * 6\` (in Python, \`*\` means multiply).
3. Store your own name in \`name\`.

Press **Run** after each change and check the output matches what you expected.`,
    starter: { lang: 'python', src: `# My very first program
print("Hello! I am learning Python.")
print(2 + 3)
name = "Sam"
print("Nice to meet you,", name)` },
    hints: [
      'Change only the parts inside the quotes and the math. Keep `print(` and `)` exactly as they are.',
      'For the math, replace `2 + 3` with `7 * 6`. Do not put quotes around it, or Python will show the text `7 * 6` instead of the answer.'
    ],
    solution: { lang: 'python', src: `# My very first program
print("Good morning, world!")
print(7 * 6)
name = "Priya"
print("Nice to meet you,", name)` },
    solutionMd: 'The greeting is text, so it stays in quotes. `7 * 6` has no quotes, so Python calculates `42` before printing it. The last line looks inside the `name` box and prints whatever name you stored.',
    output: `Good morning, world!
42
Nice to meet you, Priya`
  },
  quiz: [
    {
      q: 'What is a program?',
      answer: 2,
      options: [
        ['A website', 'Some programs are websites, but a calculator, a game, or a script that renames files are programs too.'],
        ['Any file on your computer', 'Photos and music are files, but they are not instructions a computer follows.'],
        ['A list of instructions a computer follows, in order', 'Yes. Like a recipe, a program is a sequence of steps the computer carries out exactly.'],
        ['The physical parts of a computer', 'Those are called hardware. Programs are software: the instructions that run on the hardware.']
      ]
    },
    {
      q: 'What does `print(2 + 3)` show?',
      answer: 1,
      options: [
        ['`2 + 3`', 'That would happen with quotes: `print("2 + 3")`. Without quotes, Python does the math.'],
        ['`5`', 'Correct. With no quotes, Python treats `2 + 3` as math, works out `5`, then prints it.'],
        ['`23`', 'Python adds numbers; it only glues text together when the values are text (in quotes).'],
        ['An error', 'This is valid Python. `print()` can show the result of a calculation.']
      ]
    },
    {
      q: 'What does Python do with a line that starts with `#`?',
      answer: 0,
      options: [
        ['Ignores it: it is a comment for humans', 'Right. Comments explain code to people and have no effect on what the program does.'],
        ['Prints it', 'Only `print()` shows things. A `#` line is never shown.'],
        ['Treats it as a heading', 'Python has no headings. A `#` starts a comment.'],
        ['Stops the program', 'Comments never stop anything. Python skips them and moves to the next line.']
      ]
    },
    {
      q: 'You see `NameError: name \'Print\' is not defined. Did you mean: \'print\'?`. What is the best first step?',
      answer: 3,
      options: [
        ['Reinstall Python', 'Python is working fine. It ran your code and found a spelling problem.'],
        ['Give up: errors mean the code is broken forever', 'Errors are clues, not failures. This one tells you exactly what to fix.'],
        ['Add more quotes', 'Quotes are not the issue here. The name of the function is misspelled.'],
        ['Read the message and change `Print` to `print`', 'Yes. Python is case-sensitive, and the message even suggests the correct name.']
      ]
    }
  ],
  recap: [
    'A **program** is a list of instructions a computer follows exactly, top to bottom, like a recipe.',
    '**Python** is a readable programming language used for websites, automation, data, and much more.',
    'The **interpreter** reads your `.py` file and runs it one line at a time.',
    '`print()` shows output; text goes in quotes; math does not; `#` starts a comment.',
    'Errors are clues, not failures. Read the last line of the message first.'
  ]
};

window.LESSONS['m0-2'] = {
  id: 'm0-2',
  minutes: 20,
  goal: [
    'describe what happens between typing a web address and seeing the page',
    'explain the words [[browser]], [[server]], [[request]], [[response]], and [[URL]]',
    'read a simple HTTP request and response and say what each part means',
    'recognize common [[status codes|status code]] such as 200 and 404'
  ],
  analogy: {
    icon: '🍽️',
    md: `Picture a restaurant.

- **You, the customer**, sit at a table and read the menu. You decide what you want.
- **The waiter** takes your order to the kitchen, then brings your food back. The waiter follows rules everyone agrees on: orders are written a certain way, and the food comes back on a plate.
- **The kitchen** receives the order, looks up the recipe, maybe fetches ingredients from the pantry, cooks, and sends the finished dish back.

The web works the same way. Your **[[browser]]** is the customer. The **[[server]]** is the kitchen. The rules the waiter follows are called **[[HTTP|http]]**. The order is a **[[request]]**, and the plate of food that comes back is a **[[response]]**. The pantry, where ingredients are stored, is the **[[database]]**.

In this course you are learning to run the kitchen.`
  },
  explain: `Every time you visit a web page, a short conversation happens between two computers.

1. **You type a [[URL|url]]** (a web address) such as \`https://www.pizza-place.com/menu\`, or click a link.
2. **Your [[browser]] sends a [[request]]** across the internet to the computer named in the URL. The request says, in effect, "Please give me the page called \`/menu\`."
3. **The [[server]] receives the request** and runs code to decide what to send back. That code might read today's specials from a [[database]].
4. **The server sends a [[response]]**: a short status report (did it work?) plus the content, usually a web page written in [[HTML|html]].
5. **Your browser reads the HTML and draws the page** on your screen.

This loop, request then response, is the heartbeat of the web. It happens every time you load a page, submit a form, or click a link, often dozens of times per page (one for the page, more for each image and style file).

### Taking a URL apart

A [[URL|url]] is an address with parts, like a postal address:

| Part | Example | Meaning |
|---|---|---|
| Scheme | \`https://\` | Which rules to use. HTTPS is HTTP with encryption, so nobody can read the messages on the way. |
| Domain | \`www.pizza-place.com\` | Which server (which restaurant) to talk to. |
| Path | \`/menu\` | Which page you want from that server (which dish). |

### Status codes: how did it go?

Every response starts with a three-digit [[status code]]. You do not need to memorize them, but a few appear constantly:

| Code | Meaning | Restaurant version |
|---|---|---|
| 200 OK | Here is what you asked for. | Your food, as ordered. |
| 404 Not Found | That page does not exist. | "Sorry, that dish is not on our menu." |
| 500 Internal Server Error | The server's code crashed. | Something caught fire in the kitchen. |

:::why Why should a Python learner care about this?
When you build a web app with Python (from Module 4), **you write the kitchen**. Your Python code receives each request and decides what response to send. Understanding the request/response loop now makes every later lesson click into place.
:::

:::note Internet versus web
The **internet** is the giant network of cables and wireless links connecting computers. The **web** is one thing that travels over it: pages sent with HTTP. Email and video calls also use the internet, but they are not "the web".
:::`,
  diagram: 'request-response',
  code: {
    lang: 'http',
    src: `GET /menu HTTP/1.1
Host: www.pizza-place.com
User-Agent: Mozilla/5.0 (Firefox)

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<h1>Today's menu</h1>
<p>Margherita pizza: $9</p>`,
    notes: {
      1: ['The first line of the **request**: the method `GET`, the path `/menu`, and the HTTP version.', '`GET` means "please give me". The path says which page. This one line is the whole order.'],
      2: ['A **header** saying which website the request is for.', 'One server computer can host many websites, so it needs to know which one you mean.'],
      3: ['A header naming the browser that sent the request.', 'Servers sometimes use this to send a version of the page that suits your browser or device.'],
      5: ['The first line of the **response**: the HTTP version and the status code `200 OK`.', 'The status code tells the browser whether the request worked before it even looks at the content.'],
      6: ['A header saying the content is an HTML web page, written with UTF-8 characters.', 'The browser needs to know what kind of content it received: a page, an image, or data.'],
      8: ['The start of the **body**: the actual content. Here, an HTML heading.', 'This is the "food on the plate": what the browser will draw on the screen.'],
      9: ['An HTML paragraph with the price.', 'Your Python code will later build HTML like this, filling in real data such as prices from a database.']
    }
  },
  walkthrough: `Here is the whole conversation, step by step, when you visit \`https://www.pizza-place.com/menu\`:

1. **You press Enter.** The browser splits the URL into parts: scheme \`https\`, domain \`www.pizza-place.com\`, path \`/menu\`.
2. **The browser finds the server.** It looks up which computer on the internet owns \`www.pizza-place.com\`, a bit like looking up a phone number in a contacts list.
3. **The browser sends the request** (lines 1 to 3): "\`GET /menu\`, for the website \`www.pizza-place.com\`, from Firefox."
4. **The server receives it.** Code on the server (later, your Python code) sees the path \`/menu\` and decides which page to build.
5. **The server builds and sends the response** (lines 5 to 9): status \`200 OK\`, "this is HTML", then the HTML itself.
6. **The browser reads the status.** \`200\` means success, so it carries on.
7. **The browser draws the page.** It turns \`<h1>\` into a big heading and \`<p>\` into a paragraph.

The blank line (line 4) only separates the two messages in this example; in reality they travel in opposite directions, at different moments.`,
  output: `Today's menu

Margherita pizza: $9

(This is what the browser displays: a large heading and a paragraph.
You never see the request and response text themselves.)`,
  mistakes: [
    {
      title: 'A typo in the path: "404 Not Found"',
      md: 'You asked the server for a page that does not exist. The server is working fine; it is politely saying "we don\'t have that".',
      code: { lang: 'text', src: 'https://www.pizza-place.com/menuu' },
      error: '404 Not Found\nThe requested URL was not found on this server.',
      fix: 'Check the path for typos (`/menuu` should be `/menu`). When you build your own apps, you will see 404 when you visit a page you have not created yet.'
    },
    {
      title: 'The server is not running: "This site can\'t be reached"',
      md: 'Nobody answered the request at all. Either the address is wrong, or the server program is not running. You will see this often in Module 4 when you forget to start your Flask app.',
      code: { lang: 'text', src: 'http://127.0.0.1:5000/' },
      error: "This site can't be reached\n127.0.0.1 refused to connect.\nERR_CONNECTION_REFUSED",
      fix: 'Make sure the server is running and that the address and port number (the `:5000` part) are correct. With your own apps, this almost always means "start your app first".'
    },
    {
      title: 'Thinking the browser runs your Python code',
      md: 'A common misunderstanding: the browser never sees your Python. Python runs on the **server**; the browser only ever receives the finished response (HTML, CSS, images, data).',
      fix: 'Remember the restaurant: customers never enter the kitchen. They only receive the food. Your Python is the kitchen.'
    }
  ],
  exercise: {
    md: `Watch real requests happen in your own browser.

1. Open any website in Chrome, Edge, or Firefox.
2. Press **F12** (on a Mac: **Cmd + Option + I**) to open the Developer Tools.
3. Click the **Network** tab, then reload the page (**F5**, or **Cmd + R** on a Mac).
4. Click the first row in the list.

Find: the **request method**, the **status code**, and the **Content-Type** of the response. Then count roughly how many requests one page made.`,
    starter: { lang: 'text', src: `Method:        ____
Status code:   ____
Content-Type:  ____
Number of requests on the page: about ____` },
    hints: [
      'In the Network panel, click a row, then look at the **Headers** section. "Request Method" and "Status Code" are near the top.',
      'Content-Type is listed under **Response Headers**. The request count is usually shown at the bottom of the Network panel.'
    ],
    solution: { lang: 'text', src: `Method:        GET
Status code:   200
Content-Type:  text/html; charset=utf-8
Number of requests on the page: about 40 (it varies a lot by website)` },
    solutionMd: 'The first request fetches the HTML page itself, with `GET`, and gets `200` with `text/html`. The browser then reads that HTML, discovers it needs images, styles, and scripts, and sends a separate request for each one. That is why one page can trigger dozens of requests.'
  },
  quiz: [
    {
      q: 'In the restaurant analogy, what is the server?',
      answer: 2,
      options: [
        ['The customer', 'The customer is the browser: it orders (requests) and receives food (responses).'],
        ['The waiter', 'The waiter represents HTTP, the agreed rules that carry orders and food back and forth.'],
        ['The kitchen', 'Correct. The server receives orders (requests), prepares something, and sends it back (responses).'],
        ['The menu', 'The menu is closer to the list of pages (URLs) a site offers.']
      ]
    },
    {
      q: 'What does the status code 404 mean?',
      answer: 1,
      options: [
        ['Everything worked', 'That is 200 OK.'],
        ['The page you asked for does not exist', 'Yes. The server is running, but it has nothing at that path.'],
        ['The server crashed', 'That is 500 Internal Server Error.'],
        ['Your internet is disconnected', 'Then you would get no response at all, not a status code.']
      ]
    },
    {
      q: 'In `https://shop.example.com/cart`, which part is the path?',
      answer: 3,
      options: [
        ['`https://`', 'That is the scheme: which rules (HTTP with encryption) to use.'],
        ['`shop.example.com`', 'That is the domain: which server to talk to.'],
        ['`.com`', 'That is the end of the domain name.'],
        ['`/cart`', 'Correct. The path names the specific page you want from that server.']
      ]
    },
    {
      q: 'Where does your Python code run in a web app?',
      answer: 0,
      options: [
        ['On the server', 'Right. Python builds the response on the server; the browser only receives the result.'],
        ['In the browser', 'Browsers run JavaScript, not Python. (This course uses a special tool to run Python in the browser for practice, but real web apps run Python on the server.)'],
        ['On both, equally', 'In a Flask web app, Python runs only on the server.'],
        ['Inside the HTML file', 'HTML describes page content. It cannot run Python.']
      ]
    }
  ],
  recap: [
    'The web is a loop: the **browser** sends a **request**, the **server** sends back a **response**.',
    'Restaurant version: customer (browser), waiter (HTTP), kitchen (server), pantry (database).',
    'A **URL** has a scheme (`https://`), a domain (which server), and a path (which page).',
    'Every response has a **status code**: 200 worked, 404 not found, 500 server error.',
    'Your Python code will be the kitchen: it runs on the server and builds each response.'
  ]
};

window.LESSONS['m0-3'] = {
  id: 'm0-3',
  minutes: 10,
  goal: [
    'describe the path from installing Python to publishing your own web apps',
    'name the three real projects you will build',
    'recognize the main tools you will meet: Python, the terminal, [[Flask|flask]], [[HTML|html]], a [[database]], and Git',
    'set a realistic pace for yourself'
  ],
  analogy: {
    icon: '🗺️',
    md: `Learning to build web apps is like learning to cook a three-course dinner for friends.

You do not start with the dinner. First you set up your kitchen (install tools). Then you learn knife skills and basic techniques (Python fundamentals). Next you learn how a restaurant works: orders, plates, and the menu (how the web works). Then you cook real dishes with a recipe book (Flask), learn to stock a pantry (databases), and finally host the dinner party (publish your app online).

Each step uses everything before it. That is why the order matters, and why it is fine to go slowly.`
  },
  explain: `Here is the whole journey. Each module is a set of lessons. The early ones take 10 to 40 minutes. The later ones, where you build complete apps, take an hour or more, and you can spread them over several days.

| Module | What you learn | What you can do afterwards |
|---|---|---|
| 0. Welcome | What programming is, how the web works | Explain what happens when you load a page |
| 1. Setup | Installing Python and VS Code, the [[terminal]], virtual environments, pip | Create and run Python files on your own computer |
| 2. Python fundamentals | Variables, decisions, loops, lists, functions, files, errors, classes | Write useful programs: games, calculators, to-do lists |
| 3. Web fundamentals | [[HTTP|http]], [[HTML|html]], [[CSS|css]], a little [[JavaScript|javascript]], [[JSON|json]] | Read and write simple web pages |
| 4. First web app with Flask | [[Routes|route]], [[templates|template]], forms, redirects | Build a working multi-page website in Python |
| 5. Working with data | [[Databases|database]], [[SQL|sql]], Flask-SQLAlchemy, [[CRUD|crud]] | Save and load data that survives a restart |
| 6. Real projects | Planning and building complete apps | Show off three finished projects |
| 7. Making it real | Debugging, testing, [[Git|git]], security, deployment | Put your app on the internet safely |
| 8. What's next | FastAPI, Django, project ideas | Choose your next step with confidence |

### The three projects you will build

1. **A to-do list web app.** Add, view, edit, and delete tasks, saved in a database. This teaches [[CRUD|crud]]: the four actions almost every app performs.
2. **A blog with user accounts.** People can sign up, log in, and write posts, and only edit their own. You will learn password hashing (storing passwords safely) and sessions (remembering who is logged in).
3. **A REST API plus a page that uses it.** An [[API|api]] is a web service that answers with data ([[JSON|json]]) instead of pages. You will build one, then a page whose JavaScript fetches data from it.

Then comes Module 7: you test your work, make it safe, and learn to **[[deploy]]**, which means putting an app on a real server so that anyone with the link can use it. You practice that with two small apps that are safe to show to everybody. After that you can decide which of your own apps should go online.

:::tip A realistic pace
Thirty to sixty minutes a day, most days, beats a six-hour marathon once a week. Your brain builds understanding while you rest. Expect Module 2 to take the longest: it is the foundation for everything else.
:::

:::why Why learn plain Python before Flask?
Flask apps are made of ordinary Python: functions, dictionaries, if statements, and loops. If you know those well, Flask feels like a small step. If you skip them, every Flask error feels like a mystery. Module 2 is the investment that makes the rest easy.
:::`,
  diagram: 'roadmap',
  code: {
    lang: 'python',
    file: 'app.py',
    test: false,
    src: `from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return "<h1>Welcome to my first web app!</h1>"`,
    notes: {
      1: ['Brings in the `Flask` tool from the Flask [[package]].', 'Flask is not built into Python. You install it once (Module 1) and then import it in each app.'],
      3: ['Creates your web app and stores it in a variable named `app`.', 'Everything else (pages, settings) gets attached to this one object.'],
      5: ['Says: "when someone requests the path `/` (the home page), run the function below".', 'This is a [[route]]: it connects a URL to the Python code that builds its page.'],
      6: ['Defines a function named `home`.', 'A function is a named, reusable set of steps. Flask calls it each time someone visits `/`.'],
      7: ['Sends back a piece of HTML as the response.', 'Whatever this function returns is exactly what the browser receives and draws.']
    }
  },
  walkthrough: `You are not expected to understand this code yet. It is a preview of Module 4, so you can see where you are heading. Here is what will happen when you run it then:

1. You start the app from the [[terminal]]. Flask starts a small web server on your own computer.
2. You open \`http://127.0.0.1:5000/\` in your browser. (\`127.0.0.1\` always means "this computer".)
3. The browser sends a request: \`GET /\`.
4. Flask looks through its [[routes|route]], finds the one for \`/\` (line 5), and runs the \`home\` function (line 6).
5. \`home\` returns the HTML on line 7. Flask wraps it in a response with status \`200 OK\`.
6. The browser draws a big heading: **Welcome to my first web app!**

Seven lines of Python, and you have a working web server. By the end of Module 4 you will be able to explain every word.`,
  output: `Welcome to my first web app!

(shown in the browser as a large heading, at http://127.0.0.1:5000/)`,
  mistakes: [
    {
      title: 'Skipping ahead to Flask before learning Python basics',
      md: 'It is tempting to jump straight to building websites. But Flask errors are Python errors, and without Module 2 they are very hard to read.',
      code: { lang: 'text', src: 'Trying to fix a Flask app without knowing what a function or a dictionary is' },
      error: "TypeError: home() takes 0 positional arguments but 1 was given\n(…an error that makes perfect sense after Module 2, and none before it)",
      fix: 'Follow the modules in order. Each one is designed to make the next feel easy.'
    },
    {
      title: 'Only reading, never typing',
      md: 'Reading code feels like understanding, but your fingers and brain learn by doing. Learners who only read are often surprised that they cannot write a program from scratch.',
      fix: 'Type every example yourself (do not paste it), change it, break it on purpose, and do every "Try it yourself" exercise before looking at the solution.'
    }
  ],
  exercise: {
    md: `Make your own plan. Write down:

1. **Why** you want to learn web development (a project idea, a job, curiosity).
2. **When** you will study: which days, and for how long.
3. **One app** you would love to build after this course.

Keep this note somewhere you will see it. On hard days, it reminds you why you started.`,
    starter: { lang: 'text', src: `Why I'm learning:  ____
When I'll study:   ____ (days), ____ minutes each time
An app I want to build:  ____` },
    hints: [
      'Be specific about time: "Monday, Wednesday, Friday, 7:00 to 7:45 pm" is much easier to keep than "when I have time".',
      'Your app idea can be small: a recipe box, a habit tracker, a page for your club, a tool for a hobby.'
    ],
    solution: { lang: 'text', src: `Why I'm learning:  I want to build a website for my running club.
When I'll study:   Mon/Wed/Sat, 45 minutes each time
An app I want to build:  A club page where members log their weekly kilometers
                         and see a leaderboard.` },
    solutionMd: 'Any honest answer is a good answer. This example app uses ideas from every module: pages (Flask), a form to log runs, a database to store them, user accounts, and deployment so members can visit it. You will have all of those skills by the end.'
  },
  quiz: [
    {
      q: 'Why does the course teach Python fundamentals before Flask?',
      answer: 1,
      options: [
        ['Flask is written in a different language', 'Flask is written in Python, and your Flask apps are Python too.'],
        ['Flask apps are made of ordinary Python, so the basics make Flask easy to understand', 'Exactly. Functions, dictionaries, and if statements appear in every Flask app.'],
        ['Flask only works after you finish Module 2', 'Flask installs and works at any time; the order is about understanding, not software.'],
        ['There is no reason; the order is random', 'The order is deliberate: each module builds on the ones before.']
      ]
    },
    {
      q: 'What does CRUD stand for?',
      answer: 2,
      options: [
        ['Code, Run, Undo, Debug', 'Good guess, but no. CRUD is about what apps do with data.'],
        ['Create, Render, Upload, Download', 'Close in spirit, but not the standard meaning.'],
        ['Create, Read, Update, Delete', 'Correct. These four actions describe almost everything apps do with data.'],
        ['Connect, Request, Use, Disconnect', 'No. CRUD names the four basic data operations.']
      ]
    },
    {
      q: 'What does it mean to deploy an app?',
      answer: 0,
      options: [
        ['Put it on a server on the internet so other people can use it', 'Yes. Deployment is the final step in Module 7.'],
        ['Delete it', 'No. Deploying publishes an app; it does not remove it.'],
        ['Write its first line of code', 'That is starting the project, not deploying it.'],
        ['Test it for bugs', 'Testing is important (Module 7), but deploying means publishing.']
      ]
    }
  ],
  recap: [
    'The path: setup, Python basics, web basics, Flask, databases, real projects, then deployment.',
    'You will build a to-do app, a blog with accounts, and a JSON API with a page that uses it.',
    'Module 2 (Python fundamentals) is the foundation; take it slowly.',
    'Short, regular practice beats long, rare sessions. Type the code yourself.'
  ]
};
