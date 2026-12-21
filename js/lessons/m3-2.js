/* Module 3, lesson 2: HTML basics: structure, tags, forms. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m3-2'] = {
  id: 'm3-2',
  minutes: 35,
  goal: [
    'explain what an [[HTML|html]] [[tag]], [[element]], and [[HTML attribute|html attribute]] are',
    'write a complete HTML5 document skeleton with `<!DOCTYPE html>`, `<html>`, `<head>`, and `<body>`',
    'structure content with headings, paragraphs, links, images (with [[alt text]]), lists, and [[semantic HTML|semantic html]]',
    'build an accessible [[form]] with labels, inputs, textareas, dropdowns, and a submit button ready for [[Flask|flask]]'
  ],
  analogy: {
    icon: '🏗️',
    md: `Think of building a house before you paint a single room.

- **[[HTML|html]]** is the **frame, rooms, doors, and signs**: *"Front Entrance"*, *"Main Hall"*, *"Mailbox"*. It gives every piece of content a clear role and structure.
- **[[CSS|css]]** (coming in the next lesson) is the **paint, wallpaper, lighting, and furniture** that makes the house look inviting.
- **[[JavaScript|javascript]]** (Lesson 3.4) is the **wiring and moving parts**: lights that toggle when clicked, or a bell that rings without rebuilding the wall.

When your [[Python|python]] [[server]] replies to a [[browser]] in Module 4, HTML is what it hands back. Even a tiny, unstyled HTML page is completely usable when its rooms are labeled clearly and its mailbox, an HTML **[[form]]**, knows where to deliver letters.`
  },
  explain: `Every web page you have ever visited is built from **[[HTML|html]]** (HyperText Markup Language). HTML is not a [[programming language|programming language]] like Python: it has no loops or \`if\` statements. Instead, it is a markup language: you wrap your text in labels so the browser knows what each piece *is* (a heading, a paragraph, a link, or a form).

### Tags, elements, and attributes

HTML labels are called **[[tags|tag]]**, written inside angle brackets \`<\` and \`>\`. Most tags come in pairs:

\`\`\`html
<p>Welcome to my bakery.</p>
\`\`\`

- \`<p>\` is the **opening tag** (short for *paragraph*).
- \`Welcome to my bakery.\` is the **content**.
- \`</p>\` is the **closing tag** (notice the forward slash \`/\`).
- Together, the opening tag, content, and closing tag form one **[[element]]**.

A few elements, like images (\`<img>\`), line breaks (\`<br>\`), metadata (\`<meta>\`), and form fields (\`<input>\`), hold no inner text at all, so they have **no closing tag**. These are called *void elements*.

Tags can also carry extra settings inside the opening tag, called **[[HTML attributes|html attribute]]**, written as \`name="value"\`:

\`\`\`html
<a href="https://python.org">Visit Python.org</a>
\`\`\`

Here \`href\` is an HTML attribute telling the \`<a>\` link element which [[URL|url]] to open. (In Lesson 2.12 you met Python object [[attributes|attribute]] like \`dog.name\`; HTML attributes work similarly as named details attached to an element, written inside the opening tag.)

### The HTML5 document skeleton

Every complete web page follows the same outer skeleton:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My Page</title>
</head>
<body>
  <h1>Hello!</h1>
</body>
</html>
\`\`\`

- \`<!DOCTYPE html>\` is a short declaration at the very top telling the browser: *"Read this page using modern HTML5 rules."*
- \`<html lang="en">\` wraps the entire document. Setting \`lang="en"\` helps screen readers pronounce words in the right language.
- \`<head>\` holds information **about** the page that does not appear inside the page window itself:
  - \`<meta charset="utf-8">\` sets the text [[encoding]] to UTF-8 so accents, symbols, and emoji display cleanly.
  - \`<title>My Page</title>\` sets the text shown in the browser tab and bookmarks.
- \`<body>\` holds everything the visitor actually sees on screen.

### Nesting: elements inside elements

Notice in the skeleton above that \`<title>\` sits inside \`<head>\`, and \`<head>\` and \`<body>\` sit inside \`<html>\`. Placing elements inside other elements is called **[[nesting]]**.

There is one golden rule for nesting: **always close the innermost tag first**, like nested bowls. (\`<strong>\` marks important text, and browsers show it in bold.)

- Right: \`<p>Please read the <strong>rules</strong> carefully.</p>\`
- Wrong: \`<p>Please read the <strong>rules</p> carefully.</strong>\`

When you nest elements properly, the browser builds a tidy family tree of elements (shown below) that CSS and JavaScript rely on.`,
  diagram: 'html-tree',
  sections: [
    {
      h: 'Everyday tags: headings, paragraphs, links, images, lists',
      md: `Inside \`<body>\`, a handful of tags cover most of the content on the web:

| Element | Purpose | Example |
|---|---|---|
| \`<h1>\` to \`<h6>\` | Headings (\`<h1>\` is the main title; \`<h2>\` sections; \`<h3>\` subsections) | \`<h1>Menu</h1>\` |
| \`<p>\` | A paragraph of text | \`<p>Baked fresh daily.</p>\` |
| \`<a href="...">\` | A clickable link to another path or website | \`<a href="/about">About us</a>\` |
| \`<img src="..." alt="...">\` | Displays an image from \`src\` with a text description in \`alt\` | \`<img src="pie.png" alt="Warm apple pie">\` |
| \`<ul>\` and \`<li>\` | An unordered (bulleted) list and each list item | \`<ul><li>Flour</li><li>Salt</li></ul>\` |
| \`<ol>\` and \`<li>\` | An ordered (numbered) list and each list item | \`<ol><li>Mix</li><li>Bake</li></ol>\` |

:::tip Pick heading levels by meaning, not font size
Use one \`<h1>\` for the page's main title, \`<h2>\` for major sections, and \`<h3>\` inside those. Never skip from \`<h1>\` straight to \`<h4>\` because you wanted smaller text. In Lesson 3.3, [[CSS|css]] will let you set any font size you like.
:::

#### Why \`alt\` text matters for accessibility

Every \`<img>\` needs an \`alt\` attribute containing **[[alt text]]**: a brief plain-English description of what the picture shows.

- **[[Accessibility]]**: blind and low-vision visitors browse the web with screen readers that read the \`alt\` text aloud. Without it, a screen reader may read out a meaningless filename like \`img_4921.jpg\`.
- **Broken images**: if the network drops or a filename is mistyped, the browser shows your \`alt\` text in place of the missing picture.

(If an image is purely decorative and adds no information, write \`alt=""\` so screen readers skip over it quietly. Never leave out the \`alt\` attribute.)

#### Semantic HTML: naming the parts of a page

You can group elements using **[[semantic HTML|semantic html]]** tags that describe what each region is for:

- \`<header>\`: the top banner (site title, logo)
- \`<nav>\`: main navigation links
- \`<main>\`: the unique main content of this page
- \`<footer>\`: the bottom bar (copyright, contact links)

These tags do not add special visual styles on their own, yet they give screen readers, search engines, and future you an instant map of the page.`
    },
    {
      h: 'HTML forms: how visitors talk back to your Python server',
      md: `Links let visitors move from page to page using \`GET\`. A **[[form]]** is how visitors type information, pick choices, and send data *back* to your [[Flask|flask]] server.

#### 1. The \`<form>\` wrapper: \`action\` and \`method\`

\`\`\`html
<form action="/signup" method="post">
  ...
</form>
\`\`\`

- **\`action="/signup"\`** tells the browser which URL [[path]] to send the form data to. In Module 4, you will write a matching \`@app.route("/signup", methods=["POST"])\` in Python!
- **\`method="post"\`** chooses the [[HTTP method|http method]] from Lesson 3.1. Use \`method="get"\` for search or filter boxes (so parameters appear in the [[query string]], like \`/search?q=cake\`), and use \`method="post"\` when saving data, creating accounts, or sending passwords.

#### 2. Labels and inputs: \`for\`, \`id\`, and \`name\`

Every input needs a visible **\`<label>\`** linked to it, and a **\`name\`** attribute:

\`\`\`html
<label for="email">Email address</label>
<input id="email" name="email" type="email" required>
\`\`\`

- **\`for="email"\` + \`id="email"\`**: connecting the label's \`for\` to the input's \`id\` does two great things: clicking the label moves the cursor into the box, and screen readers announce *"Email address"* when the visitor reaches that box.
- **\`name="email"\`**: **this is the key your Flask server receives!** When the form is submitted, the browser pairs each input's \`name\` with whatever the user typed (for example \`email=ada@example.com\`). Without \`name\`, the browser leaves that input out completely.
- **\`type="..."\`**: tells the browser what kind of box to draw and check:
  - \`type="text"\`: ordinary one-line text
  - \`type="email"\`: checks for a valid email shape (like \`name@domain\`)
  - \`type="password"\`: masks characters with dots so nobody looking over your shoulder can read them
  - \`type="number"\`: numeric input (can include \`min="1"\` and \`max="5"\`)
- **\`required\`**: a boolean attribute (no \`="..."\` needed). The browser stops an empty box from submitting and prompts the visitor to fill it in. (In Module 4 you will still double-check values in Python too, because browsers can be bypassed!)

#### 3. Multi-line text, dropdowns, and submitting

- **\`<textarea id="bio" name="bio" rows="3"></textarea>\`**: creates a taller multi-line text box. Unlike \`<input>\`, \`<textarea>\` uses a closing \`</textarea>\` tag.
- **\`<select id="plan" name="plan">\`**: creates a dropdown menu containing \`<option value="free">Free</option>\` items. Whatever \`value\` is selected becomes the value sent under \`name="plan"\`.
- **\`<button type="submit">Create account</button>\`**: sends all named fields in the form to \`action\` using \`method\`.`
    }
  ],
  code: {
    lang: 'html',
    file: 'signup.html',
    preview: true,
    src: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Join the Book Club</title>
</head>
<body>
  <header>
    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect width='48' height='48' rx='10' fill='%232b6cb0'/%3E%3Ctext x='24' y='32' font-size='22' text-anchor='middle' fill='white'%3EBC%3C/text%3E%3C/svg%3E" alt="Blue badge with the letters BC" width="48" height="48">
    <h1>Neighborhood Book Club</h1>
    <p>Read one great book a month with friendly neighbors.</p>
    <nav>
      <a href="/books">This month's picks</a>
    </nav>
  </header>

  <main>
    <h2>Sign up for updates</h2>
    <form action="/signup" method="post">
      <p>
        <label for="full-name">Your name</label><br>
        <input id="full-name" name="full_name" type="text" required>
      </p>
      <p>
        <label for="email">Email address</label><br>
        <input id="email" name="email" type="email" required>
      </p>
      <p>
        <label for="password">Password</label><br>
        <input id="password" name="password" type="password" required>
      </p>
      <p>
        <label for="genre">Favorite genre</label><br>
        <select id="genre" name="genre">
          <option value="mystery">Mystery</option>
          <option value="scifi">Science fiction</option>
          <option value="nonfiction">Nonfiction</option>
        </select>
      </p>
      <button type="submit">Create account</button>
    </form>
  </main>

  <footer>
    <p>Questions? Email us anytime.</p>
  </footer>
</body>
</html>`,
    notes: {
      1: ['Declares that this file uses modern HTML5.', 'Without this line at the very top, browsers fall back into old "quirks mode" layout rules.'],
      2: ['Opens the root `<html>` element and sets `lang="en"` for English.', 'Every other element lives inside `<html>`, and `lang` helps screen readers choose the right voice and pronunciation.'],
      3: ['Opens the `<head>` section for metadata about the page.', 'Keeps the page title and character encoding separate from the visible content in `<body>`.'],
      4: ['Sets the character encoding to UTF-8.', 'Ensures punctuation, accented letters, and emoji display accurately in every browser.'],
      5: ['Sets the page title to `Join the Book Club`.', 'Appears on the browser tab, in bookmarks, and in search results.'],
      6: ['Closes `</head>` before the visible body begins.', 'Ends the metadata section cleanly so the browser knows visible content starts next.'],
      7: ['Opens `<body>` for everything the visitor sees.', 'The browser renders elements inside `<body>` from top to bottom.'],
      8: ['Opens a semantic `<header>` banner for the top of the page.', 'Groups the logo, main title, tagline, and navigation link together meaningfully.'],
      9: ['Shows an inline SVG logo image with `alt` text and fixed dimensions.', 'An inline `data:image/svg+xml` URL works completely offline; in Flask you will point `src` at a file like `/static/logo.png`. The `alt` text describes the badge for screen readers.'],
      10: ['Creates the main `<h1>` heading for the page.', 'There should be one `<h1>` naming the whole page so visitors and screen readers see the top topic immediately.'],
      11: ['Adds a short introductory paragraph with `<p>`.', 'Gives visitors a friendly one-line summary under the main heading.'],
      12: ['Opens a `<nav>` element for navigation links.', 'Tells browsers and assistive tools that the links inside help users move around the site.'],
      13: ['Adds a link to `/books` using `<a href="...">`.', 'Clicking it sends a `GET /books` request; in the live preview, clicking logs a message instead of leaving the page.'],
      14: ['Closes `</nav>`.', 'Finishes the navigation block inside the header.'],
      15: ['Closes `</header>`.', 'Ends the top banner before the main content begins.'],
      17: ['Opens `<main>` for the primary content of this page.', 'Lets keyboard and screen-reader users jump straight to the main section.'],
      18: ['Adds a second-level heading `<h2>` for the sign-up section.', 'Follows `<h1>` in outline order without skipping a heading level.'],
      19: ['Opens `<form action="/signup" method="post">`.', 'Sends all named fields inside a `POST` request body to `/signup` so passwords never appear in the URL.'],
      20: ['Opens a `<p>` wrapper around the first form field.', 'Groups the label and input on their own block until you style forms with CSS in the next lesson.'],
      21: ['Adds a `<label>` linked to `full-name`, followed by `<br>` to put the box on the next line.', 'Matching `for="full-name"` to the input\'s `id` makes clicking the label focus the box and labels it for screen readers.'],
      22: ['Creates a required single-line text box with `name="full_name"`.', 'In Module 4, Flask will look up whatever the visitor typed using the key `"full_name"`.'],
      23: ['Closes the first field\'s `</p>`.', 'Keeps each label-and-input group cleanly separated.'],
      24: ['Opens a `<p>` wrapper for the email field.', 'Consistent grouping makes the form easy to read without any CSS yet.'],
      25: ['Creates a `<label>` pointing to `for="email"` plus `<br>`.', 'Connects the visible text "Email address" to the email box below it.'],
      26: ['Creates a required `type="email"` input with `name="email"`.', 'The browser checks that the entered text looks like an email address before submitting.'],
      27: ['Closes the email field\'s `</p>`.', 'Finishes the email group cleanly.'],
      28: ['Opens a `<p>` wrapper for the password field.', 'Separates the password controls from the email field above.'],
      29: ['Creates a `<label>` pointing to `for="password"` plus `<br>`.', 'Identifies the password field clearly for every user.'],
      30: ['Creates a required `type="password"` input with `name="password"`.', 'Hides the typed characters with dots on screen and pairs with `method="post"` so the password stays out of the URL.'],
      31: ['Closes the password field\'s `</p>`.', 'Finishes the password group.'],
      32: ['Opens a `<p>` wrapper for the genre dropdown.', 'Keeps the dropdown spaced like the text inputs above it.'],
      33: ['Creates a `<label>` pointing to `for="genre"` plus `<br>`.', 'Labels the `<select>` dropdown menu below.'],
      34: ['Opens a `<select>` dropdown with `id="genre"` and `name="genre"`.', 'Lets the user pick one option from a fixed list; Flask receives the chosen option under the key `"genre"`.'],
      35: ['Adds the `mystery` option.', 'Shows `Mystery` to the visitor and sends `"mystery"` to the server if selected.'],
      36: ['Adds the `scifi` option.', 'Shows `Science fiction` while sending the short clean value `"scifi"` to Python.'],
      37: ['Adds the `nonfiction` option.', 'Shows `Nonfiction` and sends `"nonfiction"` when chosen.'],
      38: ['Closes `</select>`.', 'Marks the end of the dropdown\'s list of options.'],
      39: ['Closes the dropdown\'s `</p>`.', 'Finishes the fourth form field.'],
      40: ['Adds a `<button type="submit">` labeled `Create account`.', 'Clicking it triggers HTML validation (`required`, `email`) and submits the form to `/signup`.'],
      41: ['Closes `</form>`.', 'Everything outside `</form>` is not included when this form is submitted.'],
      42: ['Closes `</main>`.', 'Ends the main page content before the footer.'],
      44: ['Opens `<footer>` for closing page notes.', 'Semantic tag marking the bottom section of the page.'],
      45: ['Adds a short closing paragraph.', 'Gives visitors a helpful note at the bottom of the page.'],
      46: ['Closes `</footer>`.', 'Ends the footer region.'],
      47: ['Closes `</body>`.', 'All visible content ends here.'],
      48: ['Closes `</html>`.', 'Finishes the entire HTML document.']
    }
  },
  walkthrough: `Here is how the browser reads \`signup.html\` from top to bottom and handles a form submission:

1. **Line 1 (\`<!DOCTYPE html>\`)**: The browser switches into modern HTML5 mode.
2. **Lines 2–6 (\`<html>\` and \`<head>\`)**: The browser learns the page is in English (\`lang="en"\`), sets the text encoding to UTF-8, and puts **Join the Book Club** on the browser tab. Nothing in \`<head>\` is drawn inside the page area.
3. **Lines 7–15 (\`<body>\` and \`<header>\`)**: Now the browser starts drawing. It renders the inline badge image (noting its \`alt\` text for screen readers), draws the big **Neighborhood Book Club** heading, the intro sentence, and the clickable **This month's picks** link.
4. **Lines 17–42 (\`<main>\` and \`<form>\`)**: It draws the **Sign up for updates** subheading and builds the form controls: three text-style boxes (\`text\`, \`email\`, \`password\`), a dropdown menu with three choices, and the **Create account** button.
5. **Lines 44–48 (\`<footer>\` to \`</html>\`)**: It draws the footer note and finishes building the element tree.
6. **When you fill out the form and click Create account**:
   - First, the browser checks every \`required\` box and verifies that the email field contains an \`@\`. If anything is missing or invalid, it stops and shows a tooltip right in the page.
   - Next, if everything is valid, the browser collects each input's \`name\` and value, for example \`full_name=Ada&email=ada%40example.com&password=secret&genre=scifi\`, and sends them inside a \`POST\` request body to \`/signup\`. (In the live practice area below, submissions stay safely inside the preview.)`,
  output: `A rendered web page showing:
- A small blue "BC" badge image, a large heading ("Neighborhood Book Club"), one short paragraph, and a link ("This month's picks").
- A second heading ("Sign up for updates") followed by labeled boxes for Your name, Email address, Password (dots when typed), a Favorite genre dropdown, and a "Create account" button.
- A footer line: "Questions? Email us anytime."

(Try clicking "Create account" while the boxes are empty in the live preview below to watch built-in browser validation in action!)`,
  mistakes: [
    {
      title: 'Forgetting the `name` attribute on an `<input>`',
      md: 'Unlike Python, HTML does not stop with an error or traceback when something is missing. Browsers forgive HTML mistakes silently, which is why you must look carefully. Without `name`, the text box still draws fine and lets you type, yet the browser leaves it out when sending the form to Flask!',
      code: {
        lang: 'html',
        src: `<form action="/signup" method="post">
  <label for="city">City</label>
  <input id="city" type="text">
  <button type="submit">Save</button>
</form>`
      },
      error: `(no error message: browsers forgive HTML errors silently. The box appears and submits normally, yet the server never receives the city value)`,
      fix: 'Add `name="city"` to the `<input>`. Think of `id` as the handle for `<label>`, and `name` as the dictionary key your Python code will look up (`request.form["city"]`).',
      fixed: {
        lang: 'html',
        src: `<form action="/signup" method="post">
  <label for="city">City</label>
  <input id="city" name="city" type="text">
  <button type="submit">Save</button>
</form>`
      }
    },
    {
      title: 'Forgetting a closing tag',
      md: 'If you forget `</h1>`, the browser tries to guess where you meant to close it, often treating everything below it as part of the heading.',
      code: {
        lang: 'html',
        src: `<h1>Welcome
<p>Thanks for visiting our tiny bakery.</p>`
      },
      error: `(no error message: the browser shows no traceback. Instead, the paragraph may render in giant bold heading text or break the layout below)`,
      fix: 'Match every opening tag (except void tags like `<img>`, `<input>`, `<meta>`, and `<br>`) with its closing tag: `<h1>Welcome</h1>`.',
      fixed: {
        lang: 'html',
        src: `<h1>Welcome</h1>
<p>Thanks for visiting our tiny bakery.</p>`
      }
    },
    {
      title: 'Mismatched `for` and `id` on a `<label>`',
      md: 'If `<label for="...">` and `<input id="...">` are spelled even slightly differently, the browser treats them as unrelated.',
      code: {
        lang: 'html',
        src: `<label for="user-email">Email</label>
<input id="email" name="email" type="email">`
      },
      error: `(no error message: clicking the word "Email" will not place your cursor in the box, and a screen reader will not announce what the box is for)`,
      fix: 'Make `for` and `id` match character for character: `for="email"` and `id="email"`.',
      fixed: {
        lang: 'html',
        src: `<label for="email">Email</label>
<input id="email" name="email" type="email">`
      }
    },
    {
      title: 'Omitting `alt` text on an `<img>`',
      md: 'If you leave out `alt`, the image still appears when the file loads, so sighted developers often miss the mistake until a screen reader visits or an image fails to load.',
      code: {
        lang: 'html',
        src: `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23d97706'/%3E%3C/svg%3E">`
      },
      error: `(no error message: screen readers cannot describe the image to blind visitors, and if the image ever fails to load, nothing meaningful appears in its place)`,
      fix: 'Add a short, honest `alt="..."` description to every `<img>` (or `alt=""` if the image is purely decorative).',
      fixed: {
        lang: 'html',
        src: `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23d97706'/%3E%3C/svg%3E" alt="Warm orange sun icon">`
      }
    }
  ],
  project: {
    title: 'Personal profile page with a contact form',
    md: `Put everything in this lesson together to build a complete personal profile page with a **Contact me** form.

**How it works.**
- Semantic tags (\`<header>\`, \`<main>\`, \`<footer>\`) divide the page cleanly.
- An inline SVG avatar gives you a real offline-safe image with descriptive \`alt\` text.
- A \`<ul>\` list highlights your interests, and a \`POST\` form collects a visitor's name, email, topic dropdown, and message using \`<textarea>\`.`,
    code: {
      lang: 'html',
      file: 'profile.html',
      preview: true,
      src: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Samira Patel — Web Learner</title>
</head>
<body>
  <header>
    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%230f766e'/%3E%3Ctext x='32' y='40' font-size='26' text-anchor='middle' fill='white'%3ESP%3C/text%3E%3C/svg%3E" alt="Teal circle avatar with initials SP" width="64" height="64">
    <h1>Samira Patel</h1>
    <p>Learning Python and building my first web apps.</p>
  </header>

  <main>
    <h2>Things I enjoy</h2>
    <ul>
      <li>Baking sourdough bread</li>
      <li>Hiking local trails</li>
      <li>Solving puzzles in Python</li>
    </ul>
    <p>See my favorite Python resource at <a href="https://docs.python.org/3/">the official Python docs</a>.</p>

    <h2>Contact me</h2>
    <form action="/contact" method="post">
      <p>
        <label for="visitor-name">Your name</label><br>
        <input id="visitor-name" name="visitor_name" type="text" required>
      </p>
      <p>
        <label for="visitor-email">Your email</label><br>
        <input id="visitor-email" name="visitor_email" type="email" required>
      </p>
      <p>
        <label for="topic">Topic</label><br>
        <select id="topic" name="topic">
          <option value="hello">Say hello</option>
          <option value="project">Project idea</option>
          <option value="question">Python question</option>
        </select>
      </p>
      <p>
        <label for="message">Message</label><br>
        <textarea id="message" name="message" rows="4" required></textarea>
      </p>
      <button type="submit">Send message</button>
    </form>
  </main>

  <footer>
    <p>Built with plain HTML5.</p>
  </footer>
</body>
</html>`,
      notes: {
        1: ['Declares HTML5 mode at the top of the file.', 'Keeps the browser in standard rendering mode.'],
        2: ['Opens the `<html>` element with `lang="en"`.', 'Marks the document language for browsers and assistive tools.'],
        3: ['Opens `<head>`.', 'Holds the non-visible page settings.'],
        4: ['Sets UTF-8 character encoding.', 'Allows punctuation like the em dash (`—`) in the title to render properly.'],
        5: ['Sets the browser tab title.', 'Displayed in tabs and bookmarks.'],
        6: ['Closes `</head>`.', 'Ends the metadata section.'],
        7: ['Opens `<body>`.', 'Contains all visible parts of the profile page.'],
        8: ['Opens `<header>` for the profile introduction.', 'Groups the avatar, name, and bio line semantically.'],
        9: ['Displays an inline SVG avatar with `alt` text.', 'Works offline in the preview and remains accessible to screen readers.'],
        10: ['Displays the person\'s name as the single `<h1>`.', 'Gives the page one clear main heading.'],
        11: ['Adds a brief introduction paragraph.', 'Tells visitors who the page belongs to.'],
        12: ['Closes `</header>`.', 'Ends the profile header.'],
        14: ['Opens `<main>` for the profile body and contact form.', 'Marks the core content of the page.'],
        15: ['Adds an `<h2>` heading for the hobbies list.', 'Starts the first main subsection.'],
        16: ['Opens a bulleted `<ul>` list.', 'Unordered lists suit hobbies because the order does not matter.'],
        17: ['First list item `<li>`.', 'Renders with a bullet point inside `<ul>`.'],
        18: ['Second list item `<li>`.', 'Adds another hobby to the list.'],
        19: ['Third list item `<li>`.', 'Completes the three-item list.'],
        20: ['Closes `</ul>`.', 'Finishes the bulleted list.'],
        21: ['Adds a paragraph containing an `<a>` link to the Python docs.', 'Demonstrates mixing inline links naturally inside paragraph text.'],
        23: ['Adds an `<h2>` heading for the contact form.', 'Starts the second main subsection.'],
        24: ['Opens `<form action="/contact" method="post">`.', 'Packages the contact message in a `POST` request body ready for a Flask `/contact` route.'],
        25: ['Opens the name field paragraph.', 'Separates the name box from the next field.'],
        26: ['Labels the name input (`for="visitor-name"`).', 'Links the label to the input below.'],
        27: ['Adds a required text input with `name="visitor_name"`.', 'Gives Flask the `"visitor_name"` key when submitted.'],
        28: ['Closes the name field paragraph.', 'Keeps the form tidy.'],
        29: ['Opens the email field paragraph.', 'Starts the second field.'],
        30: ['Labels the email input (`for="visitor-email"`).', 'Links the label to the email box.'],
        31: ['Adds a required `type="email"` input with `name="visitor_email"`.', 'Validates the email shape in the browser and sends it under `"visitor_email"`.'],
        32: ['Closes the email field paragraph.', 'Ends the second field.'],
        33: ['Opens the topic field paragraph.', 'Starts the dropdown field.'],
        34: ['Labels the dropdown (`for="topic"`).', 'Connects the word "Topic" to the `<select>`.'],
        35: ['Opens `<select id="topic" name="topic">`.', 'Lets visitors pick a reason for writing.'],
        36: ['First dropdown option (`value="hello"`).', 'Sends `"hello"` when chosen.'],
        37: ['Second dropdown option (`value="project"`).', 'Sends `"project"` when chosen.'],
        38: ['Third dropdown option (`value="question"`).', 'Sends `"question"` when chosen.'],
        39: ['Closes `</select>`.', 'Finishes the dropdown choices.'],
        40: ['Closes the topic field paragraph.', 'Ends the third field.'],
        41: ['Opens the message field paragraph.', 'Starts the multi-line message box.'],
        42: ['Labels the textarea (`for="message"`).', 'Connects "Message" to the textarea below.'],
        43: ['Adds a 4-row required `<textarea>` with `name="message"`.', 'Gives visitors plenty of room to write multiple lines; note the closing `</textarea>` tag.'],
        44: ['Closes the message field paragraph.', 'Ends the fourth field.'],
        45: ['Adds the submit `<button type="submit">`.', 'Triggers browser validation and submits the form.'],
        46: ['Closes `</form>`.', 'Ends the contact form.'],
        47: ['Closes `</main>`.', 'Ends the main content area.'],
        49: ['Opens `<footer>`.', 'Marks the closing page bar.'],
        50: ['Adds a closing paragraph.', 'Simple footer note.'],
        51: ['Closes `</footer>`.', 'Ends the footer.'],
        52: ['Closes `</body>`.', 'Ends visible content.'],
        53: ['Closes `</html>`.', 'Ends the HTML file.']
      }
    }
  },
  exercise: {
    md: `Finish the **Book Review** page below so it is a complete, accessible HTML5 document with a working \`POST\` form pointing to \`/review\`.

Add inside \`<form>\`:
1. A labeled text input for the book title (\`id="book"\`, \`name="book"\`, \`required\`).
2. A labeled number input for a rating from 1 to 5 (\`id="rating"\`, \`name="rating"\`, \`type="number"\`, \`min="1"\`, \`max="5"\`, \`required\`).
3. A labeled \`<textarea>\` for comments (\`id="notes"\`, \`name="notes"\`, \`rows="3"\`).
4. A \`<button type="submit">Submit review</button>\`.

Watch the live result update as you edit!`,
    starter: {
      lang: 'html',
      preview: true,
      src: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book Review</title>
</head>
<body>
  <main>
    <h1>Share a Book Review</h1>
    <p>Tell future readers what you thought.</p>

    <form action="/review" method="post">
      <!-- Add your labeled inputs, textarea, and submit button here -->

    </form>
  </main>
</body>
</html>`
    },
    hints: [
      'Wrap each `<label>` and input inside `<p>...</p>` with a `<br>` after the label, and make sure each `<label for="...">` matches its control\'s `id="..."`.',
      'For the number rating, write `<input id="rating" name="rating" type="number" min="1" max="5" required>`.',
      'Remember that `<textarea>` needs a closing `</textarea>` tag, and end the form with `<button type="submit">Submit review</button>`.'
    ],
    solution: {
      lang: 'html',
      preview: true,
      src: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book Review</title>
</head>
<body>
  <main>
    <h1>Share a Book Review</h1>
    <p>Tell future readers what you thought.</p>

    <form action="/review" method="post">
      <p>
        <label for="book">Book title</label><br>
        <input id="book" name="book" type="text" required>
      </p>
      <p>
        <label for="rating">Rating (1 to 5)</label><br>
        <input id="rating" name="rating" type="number" min="1" max="5" required>
      </p>
      <p>
        <label for="notes">Your review</label><br>
        <textarea id="notes" name="notes" rows="3"></textarea>
      </p>
      <button type="submit">Submit review</button>
    </form>
  </main>
</body>
</html>`
    },
    solutionMd: 'Every control has a matching `for`/`id` pair for accessibility and a `name` attribute (`book`, `rating`, `notes`) so Flask can read each field from `request.form`. Using `type="number"` with `min="1"` and `max="5"` lets the browser catch out-of-range ratings before sending the `POST` request to `/review`.'
  },
  quiz: [
    {
      q: 'Why does every `<input>` inside a form need a `name` attribute?',
      answer: 2,
      options: [
        ['So the browser draws a box around it', 'The browser draws the box because of the `<input>` tag and its `type`, even without `name`.'],
        ['To connect it to its `<label>`', 'Connecting `<label>` to an input uses `for` and `id`, not `name`.'],
        ['Because `name` becomes the key sent to the server with the user\'s input', 'Correct. Without `name`, the browser leaves that input out when submitting the form to Flask.'],
        ['Because HTML stops with a SyntaxError without it', 'Browsers forgive missing attributes silently; the bug only appears when the server tries to read the data.']
      ]
    },
    {
      q: 'Which line follows the HTML nesting rule correctly?',
      answer: 0,
      options: [
        ['`<p>Welcome to <strong>our club</strong>!</p>`', 'Yes. The inner `<strong>` tag closes before the outer `<p>` tag.'],
        ['`<p>Welcome to <strong>our club</p>!</strong>`', 'No. Here `</p>` closes the outer tag while `<strong>` is still open.'],
        ['`<p>Welcome to <strong>our club</p>`', 'No. `<strong>` was opened and never closed.'],
        ['`<strong><p>Welcome to our club</strong></p>`', 'No. `<p>` opened inside `<strong>`, so `</p>` must close before `</strong>`.']
      ]
    },
    {
      q: 'What happens if `<label for="username">` is paired with `<input id="user" name="username">`?',
      answer: 1,
      options: [
        ['Flask cannot read the input', 'Flask reads `name="username"`, which is still present, so the server still receives the value.'],
        ['Clicking the label does not focus the input, and screen readers cannot connect them', 'Correct. `for` must match `id` character for character for accessibility and click focus to work.'],
        ['The browser refuses to render the page', 'Browsers never show an error for mismatched `for` and `id`.'],
        ['The input switches from `text` to `password`', 'Only the `type` attribute controls whether text is masked.']
      ]
    },
    {
      q: 'When should a `<form>` use `method="post"` instead of `method="get"`?',
      answer: 3,
      options: [
        ['When building a public search box whose URL people might share', 'Search forms usually use `GET` so the query sits in the URL (`?q=...`) and can be bookmarked.'],
        ['Whenever the form has more than one `<input>`', 'Both `GET` and `POST` forms can have many inputs.'],
        ['Only when the form includes a `<select>` dropdown', 'Dropdowns work in both `GET` and `POST` forms.'],
        ['When sending passwords or submitting data that creates or changes something on the server', 'Yes. `POST` sends the data in the request body instead of exposing it in the URL.']
      ]
    },
    {
      q: 'Why is the `alt` attribute important on an `<img>` tag?',
      answer: 1,
      options: [
        ['It sets the width and height of the image', 'Dimensions are set with `width` and `height` (or CSS), not `alt`.'],
        ['Screen readers read it aloud for blind visitors, and browsers show it if the image fails to load', 'Correct. `alt` text is essential for accessibility and graceful fallback.'],
        ['It chooses which folder the image lives in', 'The file location comes from `src`, not `alt`.'],
        ['It encrypts the image during transfer', 'Encryption comes from `https://`, not HTML attributes.']
      ]
    }
  ],
  recap: [
    'HTML **tags** (`<p>`, `</p>`) wrap content to form **elements**, and **HTML attributes** (`href="..."`) add settings inside opening tags.',
    'Every page uses the HTML5 skeleton: `<!DOCTYPE html>`, `<html>`, `<head>` (`<meta charset="utf-8">`, `<title>`), and `<body>`.',
    'Nest elements like bowls: close the inner tag first, and use **semantic tags** (`<header>`, `<nav>`, `<main>`, `<footer>`) plus **`alt` text** on every `<img>`.',
    'In a **`<form>`**, `action` chooses the destination URL, `method` chooses `get` or `post`, `for`/`id` connect `<label>` to its control, and **`name`** becomes the key your Flask server receives.',
    'Browsers forgive HTML mistakes silently with no traceback, so inspect your tags, closing slashes, `for`/`id` pairs, and `name` attributes carefully.'
  ]
};
