/* Module 3, lesson 1: HTTP: methods, status codes, URLs. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m3-1'] = {
  id: 'm3-1',
  minutes: 35,
  goal: [
    'split any [[URL|url]] into its six parts: [[scheme]], [[domain]], [[port]], [[path]], [[query string]], and [[fragment]]',
    'choose between `GET` and `POST` [[HTTP methods|http method]], and recognize `PUT`, `PATCH`, and `DELETE`',
    'read common [[headers|header]] and [[status codes|status code]] across the 1xx–5xx families',
    'explain why [[HTTP|http]] is [[stateless]] and how [[cookies|cookie]] help websites remember visitors',
    'inspect and build URLs in Python using `urllib.parse` from the [[standard library|standard library]]'
  ],
  analogy: {
    icon: '🧾',
    md: `In Lesson 0.2 you met the web's restaurant: your [[browser]] is the customer, [[HTTP|http]] is the waiter, and the [[server]] is the kitchen where your [[Python|python]] code will live.

Now look closely at the **order slip** the waiter carries between table and kitchen.

- **The [[URL|url]]** is the exact destination on the slip: which building, which kitchen door (the **[[port]]**), which dish on the menu (the **[[path]]**), and special notes like "extra cheese, page 2" (the **[[query string]]**).
- **The [[HTTP method|http method]]** is the action verb at the top of the slip. \`GET\` means *"please bring me a copy of the menu; nothing in the kitchen changes."* \`POST\` means *"take this sealed order form into the kitchen and cook something new."*
- **[[Headers|header]]** are sticky notes clipped to the slip: *"Customer speaks English"*, *"Kitchen is sending back HTML"*.
- **Why HTTP is [[stateless]]**: our waiter has zero short-term memory. The moment a plate lands on your table, the waiter forgets you ever ordered. To recognize you next trip, the kitchen hands you a numbered claim ticket, a **[[cookie]]**, that you hand back with your next request.`
  },
  explain: `You already know the heartbeat of the web: the [[client]] (your browser) sends an HTTP [[request]], and the [[server]] replies with an HTTP [[response]]. Now let us inspect every piece of that conversation in detail, because in Module 4 your [[Flask|flask]] code will read those pieces directly.

### The six parts of a URL

In Lesson 0.2 you saw three parts of a [[URL|url]]: scheme, domain, and path. A full URL can hold up to six parts. Look at this address:

\`\`\`text
https://shop.example.com:5000/search?q=pizza&page=2#top-picks
└─┬─┘   └──────┬───────┘└─┬─┘└──┬──┘└──────┬──────┘└───┬────┘
scheme        domain      port  path   query string  fragment
\`\`\`

| Part | Example | What it tells the browser or server |
|---|---|---|
| **[[Scheme|scheme]]** | \`https\` | Which set of rules to speak. \`http\` sends readable text; \`https\` encrypts the messages, so nobody on the same Wi-Fi can read them. |
| **[[Domain|domain]]** | \`shop.example.com\` | Which server computer to contact. During development, you will often see \`127.0.0.1\` or \`localhost\`, which both mean "this very computer". |
| **[[Port|port]]** | \`:5000\` | Which numbered "door" on that computer is listening. One computer can run many programs at once, so each gets a port number. Browsers hide the standard doors (\`:80\` for HTTP, \`:443\` for HTTPS), while Flask uses \`:5000\` by default. |
| **[[Path|path]]** | \`/search\` | Which page or resource on that server you want. In Flask, each \`@app.route("/search")\` listens for a path. |
| **[[Query string|query string]]** | \`?q=pizza&page=2\` | Extra options written as \`key=value\` pairs. It begins with \`?\`, and multiple pairs are joined with \`&\`. |
| **[[Fragment|fragment]]** | \`#top-picks\` | A bookmark inside the page, telling the browser to scroll straight to that heading. |

:::tip The fragment never leaves your browser
The browser strips off everything from \`#\` onward before sending the request. Your Python server **never sees the fragment**; the browser uses it locally after the page arrives.
:::

Because URLs cannot safely contain raw spaces or certain punctuation, browsers convert special characters in a query string. For example, a space becomes \`+\` or \`%20\`, so \`spicy pizza\` turns into \`q=spicy+pizza\`. Python's \`urllib.parse\` handles that conversion for you.

### HTTP methods: GET vs POST (and friends)

Every request begins with an **[[HTTP method|http method]]**: a short verb telling the server what kind of action the browser wants.

**\`GET\`** means *"read or fetch something."* When you click a link, type an address, or submit a search box, your browser sends a \`GET\` request. Because \`GET\` only reads data and makes no changes on the server, any extra options belong right in the [[query string]] (like \`/search?q=pizza\`). That is why you can bookmark search results or share the link with a friend.

**\`POST\`** means *"receive this data and do something with it."* When you sign up, log in, upload a note, or submit a to-do item, your browser sends a \`POST\` request. Instead of putting your data in the URL, \`POST\` packs it into the **body** of the request, below the headers.

:::warn Never put passwords in a GET URL
If a login form used \`GET\`, your password would appear in plain sight in the address bar (\`?user=ada&password=secret\`), stay saved in browser history, and get written into server log files. Always send passwords and private data with \`POST\` over \`https://\`.
:::

Three other methods appear often when building web [[APIs|api]] (which you will meet in Lesson 3.5 and build in Module 6). Together, the five methods map cleanly to **[[CRUD|crud]]** (Create, Read, Update, Delete):

| Method | Purpose | Where data travels | Typical use |
|---|---|---|---|
| \`GET\` | Read | URL (path and query string) | Loading a page, searching, fetching a record |
| \`POST\` | Create or trigger an action | Request body | Submitting a form, creating a new blog post |
| \`PUT\` | Replace an entire item | Request body | Saving an edited profile with all fields |
| \`PATCH\` | Update part of an item | Request body | Changing only a user's email address |
| \`DELETE\` | Remove an item | URL (which item to delete) | Deleting a to-do task |

Web browsers only send \`GET\` and \`POST\` from ordinary links and HTML [[forms|form]]. JavaScript and Python scripts can send \`PUT\`, \`PATCH\`, and \`DELETE\` too.`,
  diagram: 'http-methods',
  sections: [
    {
      h: 'Headers: the extra notes on every message',
      md: `Between the first line of a request (or response) and the blank line before the body sits a stack of **[[headers|header]]**. Each header is one \`Name: Value\` line carrying metadata, information *about* the message rather than the page itself.

Common **request headers** sent by your browser:

- \`Host: shop.example.com\`: names the website you want (one server computer can host many sites).
- \`User-Agent: Mozilla/5.0 ...\`: identifies which browser and operating system sent the request.
- \`Accept: text/html\`: tells the server what format the browser expects back (a web page versus [[JSON|json]] data).
- \`Cookie: session_id=abc123\`: hands back a saved cookie so the server recognizes you.

Common **response headers** sent back by the server:

- \`Content-Type: text/html; charset=utf-8\`: tells the browser how to interpret the body (for example HTML, CSS, an image, or \`application/json\`).
- \`Location: /dashboard\`: tells the browser where to go next during a [[redirect]].
- \`Set-Cookie: session_id=abc123; HttpOnly\`: asks the browser to store a cookie for future requests.

In Module 4, Flask sets \`Content-Type\` automatically when you return HTML, and lets you read incoming request headers whenever you need them.`
    },
    {
      h: 'Status codes: reading the 1xx to 5xx families',
      md: `Every HTTP response starts with a three-digit **[[status code]]**. You do not need to memorize dozens of numbers: the **first digit** tells you the whole story right away:

| Family | Meaning | Plain English |
|---|---|---|
| \`1xx\` | Informational | *"Hold on, the request is still in progress."* (Rare to see directly.) |
| \`2xx\` | Success | *"Everything worked."* |
| \`3xx\` | Redirection | *"Look at a different URL instead."* |
| \`4xx\` | Client error | *"Something is wrong with the request the browser sent."* |
| \`5xx\` | Server error | *"The request looked fine, and something broke on the server."* |

Here are the specific status codes you will meet most often as a Python web developer:

| Code | Name | When it happens |
|---|---|---|
| \`200\` | OK | Normal success: the server found or built what you asked for. |
| \`201\` | Created | A \`POST\` request successfully created a brand-new item (very common in APIs). |
| \`301\` | Moved Permanently | A page moved forever to a new URL in the \`Location\` header. |
| \`302\` | Found (Temporary Redirect) | A temporary **[[redirect]]**. Flask's \`redirect()\` sends \`302\` by default. In lesson 4.7 you will use it after a form submission, so that refreshing the page does not send the form again. |
| \`400\` | Bad Request | The server could not understand the request (missing field or malformed data). |
| \`401\` | Unauthorized | You must log in first. The server does not know who you are yet. |
| \`403\` | Forbidden | The server knows who you are, and you do not have permission (for example, editing someone else's post). |
| \`404\` | Not Found | No page or [[route]] exists at that path. |
| \`405\` | Method Not Allowed | The path exists, but not for the HTTP method you used (for instance, sending \`POST\` to a \`GET\`-only route). |
| \`500\` | Internal Server Error | Your server's Python code crashed with an unhandled [[exception]]. |

:::why 4xx vs 5xx tells you where to look for the bug
When your own Flask app shows **404** or **405**, check the URL path or the form's \`method\`. The server is healthy, and it rejected the request. When you see **500**, look at the terminal where Flask is running: there will be a Python [[traceback]] waiting for you. Errors are clues, not failures!
:::`,
    },
    {
      h: 'HTTP is stateless (and why cookies exist)',
      md: `HTTP is **[[stateless]]**: every single request starts from scratch, with no memory of any earlier request. Even if you logged in ten seconds ago and click a second link on the same site, the HTTP protocol itself does not remember who you are.

That design makes the web fast and reliable: any server in a cluster can answer your next request without holding an open conversation with you.

So how do shopping carts and user accounts work? With **[[cookies|cookie]]**!

1. You log in with a \`POST\` request.
2. Your server checks your password, creates a tiny random ticket ID, and sends back a \`Set-Cookie\` header.
3. Your browser saves that cookie and automatically includes it in a \`Cookie\` header on every future request to the same [[domain]].
4. On the next page, your server reads the cookie and thinks: *"Ah, ticket \`abc123\` belongs to Ada!"*

In Module 4 and Module 6, Flask's \`session\` object will manage signed cookies for you automatically.`
    },
    {
      h: 'Inspecting and building URLs in Python (urllib.parse)',
      md: `Python's [[standard library|standard library]] includes a [[module]] named \`urllib.parse\` with ready-made tools for taking URLs apart and putting them back together safely, no extra packages or internet connection needed.

- \`urlparse(url)\` splits a URL string into an [[object]] with [[attributes|attribute]] like \`.scheme\`, \`.hostname\`, \`.port\`, \`.path\`, \`.query\`, and \`.fragment\`.
- \`parse_qs(query_string)\` turns a query string like \`"q=pizza&page=2"\` into a [[dictionary]]. Notice one quirk: because a URL is allowed to repeat a key (\`?tag=python&tag=web\`), \`parse_qs()\` **always stores each value inside a [[list]]**, such as \`{'q': ['pizza'], 'page': ['2']}\`.
- \`urlencode(dict)\` works in reverse: it turns a Python dictionary into a properly encoded query string, escaping spaces and symbols for you.

Let us run a complete example right here in Python.`
    }
  ],
  code: {
    lang: 'python',
    file: 'inspect_url.py',
    src: `from urllib.parse import urlparse, parse_qs, urlencode

url = "https://shop.example.com:5000/search?q=spicy+pizza&page=2#reviews"
parts = urlparse(url)

print("Scheme:", parts.scheme)
print("Host:", parts.hostname)
print("Port:", parts.port)
print("Path:", parts.path)
print("Query:", parts.query)
print("Fragment:", parts.fragment)

params = parse_qs(parts.query)
print("Parsed query:", params)
print("Search term:", params["q"][0])

next_query = urlencode({"q": "spicy pizza", "page": 3})
next_url = f"{parts.scheme}://{parts.netloc}{parts.path}?{next_query}"
print("Next page URL:", next_url)`,
    notes: {
      1: ['Imports `urlparse`, `parse_qs`, and `urlencode` from Python\'s built-in `urllib.parse` module.', 'These standard-library tools split URLs apart and encode query strings safely without manual string slicing.'],
      3: ['Stores a full sample URL containing all six parts in the variable `url`.', 'Having a realistic URL gives `urlparse()` every piece to extract: scheme, host, port, path, query, and fragment.'],
      4: ['Calls `urlparse(url)` and saves the resulting object in `parts`.', 'Splits the raw string into named attributes so you can inspect each piece cleanly.'],
      6: ['Prints the URL scheme (`https`).', 'Shows whether the connection uses encrypted HTTPS or plain HTTP.'],
      7: ['Prints the hostname (`shop.example.com`).', '`.hostname` gives the domain alone, without the `:5000` port attached.'],
      8: ['Prints the port number (`5000`) as an integer, or `None` if no explicit port was in the URL.', 'Lets you see which numbered door on the server computer the URL targets.'],
      9: ['Prints the path (`/search`).', 'This is the exact route a Flask app would match with `@app.route("/search")`.'],
      10: ['Prints the raw query string (`q=spicy+pizza&page=2`).', 'Shows the unparsed `key=value` pairs after `?`.'],
      11: ['Prints the fragment (`reviews`).', 'Demonstrates that `urlparse()` extracts `#reviews` even though browsers never send it to the server.'],
      13: ['Calls `parse_qs(parts.query)` to convert the query string into a dictionary of lists.', 'Decodes `+` back into a space and groups each parameter name with its values.'],
      14: ['Prints the full parsed dictionary.', 'Reveals the shape `{\'q\': [\'spicy pizza\'], \'page\': [\'2\']}` so you remember each value is a list.'],
      15: ['Grabs the first item `[0]` from `params["q"]` and prints it.', 'Because `parse_qs()` stores values in lists, indexing `[0]` gives you the string `"spicy pizza"`.'],
      17: ['Calls `urlencode()` with a dictionary to build the query string for page 3.', 'Automatically turns the space in `"spicy pizza"` into `+` so the resulting URL is valid.'],
      18: ['Combines scheme, `netloc` (`shop.example.com:5000`), path, and the new query string with an [[f-string]].', '`.netloc` keeps the host and port together, giving you a clean way to assemble a new URL.'],
      19: ['Prints the finished next-page URL.', 'Verifies that the rebuilt URL is properly formatted and ready for a browser or link.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to follow Python line by line. Watch \`parts\` appear after line 4, then notice on line 13 how \`parse_qs()\` decodes \`spicy+pizza\` back into \`"spicy pizza"\` inside a list, and finally how line 17 encodes it again for page 3.`,
  output: `Scheme: https
Host: shop.example.com
Port: 5000
Path: /search
Query: q=spicy+pizza&page=2
Fragment: reviews
Parsed query: {'q': ['spicy pizza'], 'page': ['2']}
Search term: spicy pizza
Next page URL: https://shop.example.com:5000/search?q=spicy+pizza&page=3`,
  mistakes: [
    {
      title: 'Reading a missing query parameter with `[...]` (`KeyError`)',
      md: 'Visitors often arrive at `/search?q=pizza` without a `page` parameter in the URL. Indexing `params["page"]` directly crashes with a `KeyError` when that key is absent.',
      code: {
        lang: 'python',
        src: `from urllib.parse import parse_qs

params = parse_qs("q=pizza")
print(params["page"][0])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(params["page"][0])
          ~~~~~~^^^^^^^^
KeyError: 'page'`,
      fix: 'Use the dictionary `.get()` method with a fallback list, such as `params.get("page", ["1"])[0]`. You will do the exact same thing in Flask with `request.args.get("page", "1")`.',
      fixed: {
        lang: 'python',
        src: `from urllib.parse import parse_qs

params = parse_qs("q=pizza")
page = params.get("page", ["1"])[0]
print("Page:", page)`
      }
    },
    {
      title: 'Forgetting that `parse_qs()` returns lists (`AttributeError`)',
      md: 'Because a query string can repeat the same key (`?tag=a&tag=b`), `parse_qs()` always wraps each value inside a list, even when there is only one value. Treating `params["q"]` as a string causes an error as soon as you call a string method on it.',
      code: {
        lang: 'python',
        src: `from urllib.parse import parse_qs

params = parse_qs("q=pizza")
print(params["q"].upper())`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(params["q"].upper())
          ^^^^^^^^^^^^^^^^^
AttributeError: 'list' object has no attribute 'upper'`,
      fix: 'Take the first element with `[0]` before calling string methods: `params["q"][0].upper()`.',
      fixed: {
        lang: 'python',
        src: `from urllib.parse import parse_qs

params = parse_qs("q=pizza")
print(params["q"][0].upper())`
      }
    },
    {
      title: 'Sending `POST` to a route that only allows `GET` (`405 Method Not Allowed`)',
      md: 'Your form submits to `/menu`, and `/menu` definitely exists. So why did the server reject it? In Flask, every route accepts `GET` by default, and rejects `POST` unless you explicitly list `methods=["GET", "POST"]`.',
      code: {
        lang: 'http',
        src: `POST /menu HTTP/1.1
Host: 127.0.0.1:5000

item=margherita`
      },
      error: `405 Method Not Allowed
The method is not allowed for the requested URL.`,
      fix: 'Check both sides: either the form meant to use `method="get"`, or the Flask route needs to accept `POST` as well (you will learn `methods=["GET", "POST"]` in Module 4).'
    },
    {
      title: 'Putting a password inside a `GET` URL',
      md: 'A login form accidentally uses `GET` instead of `POST`, turning the username and password into a query string.',
      code: {
        lang: 'text',
        src: `https://example.com/login?username=ada&password=secret123`
      },
      error: `(no error message, and that is the danger: the password sits in plain view in the address bar, browser history, and server logs)`,
      fix: 'Always use `POST` for logins, sign-ups, and any private data so form fields travel inside the request body instead of the URL, and serve the page over `https://`.'
    }
  ],
  project: {
    title: 'URL inspector',
    md: `Build an interactive URL inspector that takes any web address typed by the user and prints a clean report of every part, plus every query parameter.

**Plan.**
1. Ask the user for a URL with \`input()\`.
2. Split it with \`urlparse()\`.
3. Print scheme, host, port (showing \`"(default)"\` if \`parts.port\` is \`None\`), path (showing \`"/"\` if empty), and fragment (showing \`"(none)"\` if empty).
4. If \`parts.query\` is non-empty, parse it with \`parse_qs()\` and loop over each key-value pair to display it.`,
    code: {
      lang: 'python',
      file: 'url_inspector.py',
      src: `from urllib.parse import urlparse, parse_qs

raw_url = input("Enter a URL: ").strip()
parts = urlparse(raw_url)

port_label = parts.port if parts.port is not None else "(default)"
path_label = parts.path or "/"
frag_label = parts.fragment or "(none)"

print("--- URL Report ---")
print("Scheme:  ", parts.scheme)
print("Host:    ", parts.hostname)
print("Port:    ", port_label)
print("Path:    ", path_label)
print("Fragment:", frag_label)

if parts.query:
    params = parse_qs(parts.query)
    print("Query parameters:")
    for name, values in params.items():
        print(f"  {name} = {', '.join(values)}")
else:
    print("Query parameters: (none)")`,
      notes: {
        1: ['Imports `urlparse` and `parse_qs` from `urllib.parse`.', 'Gives the program both URL-splitting and query-parsing tools.'],
        3: ['Prompts the user for a URL and trims surrounding whitespace with `.strip()`.', 'Prevents accidental leading or trailing spaces from sneaking into the parsed URL.'],
        4: ['Splits the entered URL into its parts.', 'Stores `.scheme`, `.hostname`, `.port`, `.path`, `.query`, and `.fragment` in `parts`.'],
        6: ['Chooses `"(default)"` when `parts.port` is `None`.', 'Most web URLs omit the port, so a friendly label is clearer than printing `None`. This is a one-line `if`/`else`, called a conditional expression: `A if condition else B` gives `A` when the condition is true, and `B` otherwise.'],
        7: ['Uses `"/"` if `parts.path` is empty.', 'A bare domain like `https://example.com` still requests the root path `/`. `x or y` gives `x`, unless `x` is empty; then it gives `y`. So an empty path becomes `"/"`.'],
        8: ['Uses `"(none)"` when there is no `#fragment`.', 'Keeps the report tidy when the URL has no bookmark fragment.'],
        10: ['Prints a header for the report.', 'Separates the input prompt from the breakdown below.'],
        11: ['Prints the scheme.', 'Shows whether HTTP or HTTPS was used.'],
        12: ['Prints the domain/hostname.', 'Identifies which server the URL points to.'],
        13: ['Prints the port number or `(default)`.', 'Confirms whether a custom port like `:8080` or `:5000` was included.'],
        14: ['Prints the path.', 'Shows which page on the server is being requested.'],
        15: ['Prints the fragment or `(none)`.', 'Reminds you whether a browser-only `#section` bookmark is present.'],
        17: ['Checks if the URL has a non-empty query string.', 'Avoids printing an empty query section when there is no `?` part.'],
        18: ['Parses the query string into a dictionary of lists.', 'Decodes symbols like `+` and `%20` and groups repeated keys together.'],
        19: ['Prints a subheading before listing parameters.', 'Labels the indented key-value lines below.'],
        20: ['Loops over every `(name, values)` pair in `params`.', 'Lets the inspector handle any number of query parameters automatically.'],
        21: ['Joins the list of values with commas and prints `name = value`.', 'Works cleanly whether a parameter appeared once or multiple times.'],
        22: ['Handles URLs that have no query string.', 'Runs when `parts.query` is empty.'],
        23: ['Prints `Query parameters: (none)`.', 'Tells the user explicitly that no query options were found.']
      },
      stdin: ['https://books.example.com:8080/catalog?genre=sci-fi&sort=newest#featured'],
      run: true
    },
    output: `Enter a URL: https://books.example.com:8080/catalog?genre=sci-fi&sort=newest#featured
--- URL Report ---
Scheme:   https
Host:     books.example.com
Port:     8080
Path:     /catalog
Fragment: featured
Query parameters:
  genre = sci-fi
  sort = newest`
  },
  exercise: {
    md: `Write a **search link builder** using \`urllib.parse\`.

Your program should:
1. Ask the user for a search term using \`input("Search term: ")\`.
2. Ask the user for a page number using \`input("Page number: ")\`.
3. Use \`urlencode()\` to build a query string from those two values (with keys \`"q"\` and \`"page"\`).
4. Print the full URL starting with \`https://recipes.example.com/search?\`.
5. Parse that built URL back with \`urlparse()\` and \`parse_qs()\`, and print the decoded \`q\` value using \`[0]\`.`,
    starter: {
      lang: 'python',
      src: `from urllib.parse import urlencode, urlparse, parse_qs

term = input("Search term: ")
page = input("Page number: ")

# 1. Build the query string with urlencode(...)
# 2. Build and print the full URL
# 3. Parse it back and print the decoded search term
`,
      stdin: ['chocolate cake', '2']
    },
    hints: [
      'Pass a dictionary to `urlencode({"q": term, "page": page})`. It returns a string like `"q=chocolate+cake&page=2"`.',
      'Glue the base URL and the query string together with an f-string: `full_url = f"https://recipes.example.com/search?{query}"`.',
      'To decode it back, call `parts = urlparse(full_url)`, then `params = parse_qs(parts.query)`, then `params["q"][0]`.'
    ],
    solution: {
      lang: 'python',
      src: `from urllib.parse import urlencode, urlparse, parse_qs

term = input("Search term: ")
page = input("Page number: ")

query = urlencode({"q": term, "page": page})
full_url = f"https://recipes.example.com/search?{query}"
print("Built URL:", full_url)

parts = urlparse(full_url)
params = parse_qs(parts.query)
print("Decoded term:", params["q"][0])`,
      stdin: ['chocolate cake', '2']
    },
    solutionMd: '`urlencode()` takes care of turning the space inside `"chocolate cake"` into `+`. When you pass `parts.query` into `parse_qs()`, it reverses that encoding and puts `"chocolate cake"` back inside a one-item list under `"q"`, which you read with `params["q"][0]`.',
    output: `Search term: chocolate cake
Page number: 2
Built URL: https://recipes.example.com/search?q=chocolate+cake&page=2
Decoded term: chocolate cake`
  },
  quiz: [
    {
      q: 'In `https://docs.example.com:8000/guide?topic=forms#labels`, which part is never sent to the server?',
      answer: 3,
      options: [
        ['`:8000`', 'The port tells your computer which door on the server to connect to.'],
        ['`/guide`', 'The path is sent in the first line of the HTTP request so the server knows which page to build.'],
        ['`?topic=forms`', 'The query string is sent to the server as part of the request URL.'],
        ['`#labels`', 'Correct. The fragment stays in the browser to scroll to a section after the page arrives.']
      ]
    },
    {
      q: 'When should a form send a `POST` request instead of a `GET` request?',
      answer: 1,
      options: [
        ['When you want people to bookmark the result URL', 'Bookmarks store the URL, which is how `GET` search URLs work.'],
        ['When submitting data that creates or changes something, or contains private fields like a password', 'Yes. `POST` puts the data in the request body instead of exposing it in the URL.'],
        ['Whenever the URL has a port number', 'The port has nothing to do with choosing `GET` or `POST`.'],
        ['When the browser asks for an image', 'Browsers fetch images and pages using `GET`.']
      ]
    },
    {
      q: 'A Flask route `/contact` exists and only allows `GET`, but a form submits `POST /contact`. Which status code does the server return?',
      answer: 2,
      options: [
        ['`200 OK`', 'No. The server refuses the disallowed method.'],
        ['`404 Not Found`', '`404` means the path does not exist at all. Here `/contact` exists, so the error is more specific.'],
        ['`405 Method Not Allowed`', 'Correct. The path exists, yet `POST` is not allowed on it.'],
        ['`500 Internal Server Error`', '`500` means your Python code crashed while running, not a mismatched HTTP method.']
      ]
    },
    {
      q: 'What does it mean to say "HTTP is stateless"?',
      answer: 0,
      options: [
        ['Each request is independent, so the server has no built-in memory of earlier requests', 'Right. Without cookies or tokens, the server treats every request like meeting a stranger.'],
        ['HTTP cannot return HTML pages', 'HTTP carries HTML, images, JSON, and more on every response.'],
        ['Servers never send status codes', 'Every HTTP response begins with a status code.'],
        ['You can only use HTTP in one country', '"State" here means stored memory of past interactions, not geography.']
      ]
    },
    {
      q: 'What does `parse_qs("tag=python&tag=web")` return in Python?',
      answer: 2,
      options: [
        [`{'tag': 'web'}`, 'No. `parse_qs()` keeps every value for repeated keys instead of overwriting earlier ones.'],
        [`['python', 'web']`, 'It returns a dictionary keyed by parameter name, not a bare list.'],
        [`{'tag': ['python', 'web']}`, 'Correct. Every key maps to a list of values, even when a key appears only once.'],
        ['A `KeyError`', 'Repeated keys are completely valid in a query string.']
      ]
    }
  ],
  recap: [
    'A full **URL** has up to six parts: scheme, domain, port, path, query string (`?a=1&b=2`), and browser-only fragment (`#section`).',
    '**`GET`** reads without changing data; **`POST`** sends data (especially forms and passwords) inside the request body.',
    '**Headers** carry metadata (`Content-Type`, `Location`, `Cookie`); **status codes** summarize the outcome (`2xx` success, `3xx` redirect, `4xx` client error, `5xx` server error).',
    'HTTP is **stateless** (no built-in memory between requests), so servers use **cookies** to recognize returning visitors.',
    'Python\'s `urllib.parse` (`urlparse`, `parse_qs`, `urlencode`) splits URLs and safely encodes query strings.'
  ]
};
