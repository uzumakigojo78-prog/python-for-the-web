/* Module 3, lesson 3: CSS basics: styling and layout. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m3-3'] = {
  id: 'm3-3',
  minutes: 45,
  goal: [
    'link a stylesheet to an HTML page and explain what CSS is for',
    'write CSS rules with element, class, and id selectors',
    'style colors, fonts, and sizes, and describe the box model',
    'predict which rule wins when two rules compete, using the cascade and specificity',
    'lay out a navigation bar and a row of cards with Flexbox, and stack them on small screens with a media query'
  ],
  analogy: {
    icon: '🏠',
    md: `Imagine building a house. First you put up the frame, the walls, the doors, and the windows. The frame decides where every room is and what it is for. It is plain and unfinished, but the house already works.

That frame is your [[html]]: headings, paragraphs, links, and the order they appear in.

**[[css]]** is everything that makes the house a home: the paint, the size and color of the furniture, and the space between the sofa and the table. You can redecorate without rebuilding the frame.

One limit: CSS cannot invent new rooms. It can only style elements that already exist in the HTML.`
  },
  explain: `In lesson 3.2 you built a web page from HTML, and it worked. It probably looked plain, though: black text on white, one heading size, everything stacked in a single column.

That is not a bug. HTML is for **structure and meaning**. It says "this is a heading" and "this is a paragraph". The browser adds a few default styles so the page is readable, then it stops. Colors, fonts, spacing, and side-by-side layout come from **[[css]]** (Cascading Style Sheets), usually kept in its own file called a **[[stylesheet]]**.

### Three ideas to keep nearby

1. **CSS has no error messages.** When the browser does not understand a declaration, it skips it and keeps going. A missing semicolon or a misspelled property never crashes the page. It only makes the page look different from what you pictured. Your eyes and the browser's [[devtools]] are how you find out.
2. **Competing rules are settled fairly.** When two rules style the same property of the same element, the cascade and specificity choose a winner. You will learn to predict it.
3. **Every element is a rectangle.** CSS arranges boxes, and the [[box model]] names the space inside and around each one.

:::tip Errors are clues, not failures, even when they are silent
In Python a mistake shouts with a traceback. In CSS it whispers. Treat a surprise as a clue: open DevTools, click the element, and read which rules the browser actually applied.
:::

### Linking a stylesheet

Keep CSS in a file ending in \`.css\`, such as \`style.css\`, sitting next to \`index.html\`. Connect it with a \`<link>\` element inside the HTML \`<head>\`:

\`\`\`html
<head>
  <title>Sunny Café</title>
  <link rel="stylesheet" href="style.css">
</head>
\`\`\`

\`rel="stylesheet"\` says what kind of file it is. \`href\` gives the file's location relative to the HTML file. When the browser reads this line, it sends a **second [[request]]** for \`style.css\` and receives a second [[response]]. A page with one stylesheet takes at least two requests.

:::note Later, in Flask
In Module 4, Flask keeps stylesheets in a folder called \`static\`, so the link becomes \`href="/static/style.css"\`. The browser still requests the file separately, and Flask answers with it.
:::`,
  diagram: 'box-model',
  sections: [
    {
      h: 'Rule anatomy',
      md: `Every CSS rule has the same shape:

\`\`\`css
p {
  color: #2d2a26;
  font-size: 1.125rem;
}
\`\`\`

The **[[selector]]** (\`p\`) chooses which elements the rule styles. Inside the curly braces, each line is a **[[declaration]]**: a **[[css property|CSS property]]** on the left (\`color\`), a colon, a value (\`#2d2a26\`), and a semicolon. The semicolon ends the declaration. Without it, the browser reads the next line as part of the same value.

Separate selectors with commas to share declarations, as in \`h1, h2, h3 { font-family: Georgia, serif; }\`. Comments start with \`/*\` and end with \`*/\`. Extra spaces and blank lines do not matter.`
    },
    {
      h: 'Selectors: elements, classes, and ids',
      md: `| Selector | Example HTML | CSS | Matches |
|---|---|---|---|
| Element | \`<p>Hi</p>\` | \`p\` | Every \`<p>\` on the page |
| Class | \`<p class="intro">Hi</p>\` | \`.intro\` | Every element with \`class="intro"\` |
| Id | \`<h1 id="site-title">Hi</h1>\` | \`#site-title\` | The one element with \`id="site-title"\` |

**Element selectors** are broad and suit page-wide defaults such as body text. **Class selectors** start with a dot. A **[[css class|class]]** is a reusable label: many elements can share it, which makes classes ideal for cards, buttons, and other repeated pieces. **Id selectors** start with a hash. An id belongs to one element, so use ids for anchors and JavaScript, and style with classes.

Writing selectors one after another with a space targets elements inside others: \`.nav a\` means every link inside the element with class \`nav\`, and \`.card h2\` means every \`h2\` inside a card.`
    },
    {
      h: 'Colors, fonts, and sizes',
      md: `Colors can be named (\`tomato\`, \`navy\`), written in hex (\`#3b2a1a\`; \`#ffffff\` is white and \`#000000\` is black), or written as \`rgb(59, 42, 26)\`. \`color\` sets the text; \`background-color\` paints behind it.

\`font-family: Georgia, "Times New Roman", serif;\` lists fonts from most wanted to a generic fallback that always exists (\`serif\`, \`sans-serif\`, or \`monospace\`). Quote names that contain spaces. \`font-weight: 700\` is bold, and \`400\` is normal.

Sizes use units. \`px\` is a fixed pixel size. \`rem\` is relative to the visitor's browser text size, usually 16px, so \`1.5rem\` is 24px and \`2rem\` is 32px. Because \`rem\` respects the visitor's settings, it is the friendlier choice for text. \`line-height: 1.5\` spaces lines comfortably, \`text-align: center\` centers text, and \`text-decoration: none\` removes a link's underline.`
    },
    {
      h: 'The box model',
      md: `Every element is a rectangle made of four layers. The diagram for this lesson shows them nested inside one another. From the inside out:

1. **Content**: the text or image in the middle.
2. **Padding**: space inside the box, between the content and the border. It takes the element's background color.
3. **Border**: the line around the padding, such as \`border: 2px solid #e0c9a6\`.
4. **Margin**: transparent space outside the border that pushes other elements away.

On a button, padding is the room between the word and the button's edge. Margin is the air between two buttons.

\`padding\` and \`margin\` take one to four values. One value sets all four sides. Two values mean top and bottom, then left and right: \`padding: 16px 24px\`. Four values go clockwise from the top. \`border-radius\` rounds corners, and \`border-radius: 50%\` on a square makes a circle.

:::note box-sizing
By default, \`width\` covers the content only, and padding and border are added on top. Many stylesheets start with \`* { box-sizing: border-box; }\` so \`width\` includes both.
:::`
    },
    {
      h: 'The cascade and specificity',
      md: `When two rules set the same property on the same element, the **[[cascade]]** settles it in a fixed order:

1. **[[specificity|Specificity]] first.** A selector's specificity counts ids, then classes, then elements. An id \`(1, 0, 0)\` beats a class \`(0, 1, 0)\`, which beats an element \`(0, 0, 1)\`. The higher score wins **even if its rule comes earlier**. So \`.card h2\` \`(0, 1, 1)\` beats plain \`h2\` \`(0, 0, 1)\`, and \`#site-title\` beats \`.site-header h1\`.
2. **Order breaks ties.** If two competing selectors have equal specificity, the later rule wins.
3. **Direct rules beat inheritance.** Styles such as \`color\` pass down from parent to child, but any rule aimed at the child wins over the inherited value.

So in \`p { color: black; } .note { color: green; }\`, a \`<p class="note">\` is green.

:::tip Read the cascade in DevTools
When a style seems ignored, click the element in DevTools and look at the Styles pane. It lists every matching rule. Losing declarations are crossed out, and the winner is not. Avoid \`!important\` as a fix: it overrides the cascade and causes trouble later.
:::`
    },
    {
      h: 'Flexbox: lining things up',
      md: `**[[flexbox]]** lays out a group of elements in a row or column. Put \`display: flex\` on the **container**, and its direct children become flex items.

\`\`\`css
.nav {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  align-items: center;
}
\`\`\`

- \`gap\` adds space between neighboring items.
- \`justify-content\` arranges items along the main axis, which is horizontal in a row: \`flex-start\`, \`center\`, \`flex-end\`, or \`space-between\` to push the first and last items to the edges.
- \`align-items\` arranges items on the cross axis, which is vertical in a row. \`center\` lines up items of different heights.
- \`flex-wrap: wrap\` lets items move to a new line when space runs out. \`flex-direction: column\` stacks them vertically.

On a card, \`flex: 1 1 240px\` means "start at 240px, grow to fill spare room, and shrink if needed". With wrapping, cards sit in a row on a laptop and stack into one column on a phone.`
    },
    {
      h: 'Responsive basics',
      md: `**[[responsive design]]** makes one page fit every screen. \`max-width\` lets boxes shrink, \`flex-wrap\` lets rows fold, and a **[[media query]]** applies extra rules only when a condition is true:

\`\`\`css
@media (max-width: 600px) {
  .site-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
\`\`\`

These rules apply only when the window is 600 pixels wide or narrower. On a laptop they are ignored. On a phone, the header stacks into a column with the navigation under the title. Resize the browser window slowly to watch the layout switch.`
    },
    {
      h: 'DevTools: your CSS magnifying glass',
      md: `Because CSS has no error messages, **[[devtools]]** is your magnifying glass. Open it with \`F12\` or \`Ctrl+Shift+I\` on Windows and Linux, or \`Cmd+Option+I\` on a Mac. You can also right-click any element and choose **Inspect**.

- **Elements** shows the page's HTML tree. Click an element to select it.
- **Styles** lists the rules matching that element, strongest first. Losing and misspelled declarations are crossed out. You can untick or edit them live to test an idea.
- **Console** shows errors, such as a **404** (or \`ERR_FILE_NOT_FOUND\` when you opened the page from your own disk) for a stylesheet with the wrong path.

If a saved change does not appear, refresh with \`Ctrl+F5\` (\`Cmd+Shift+R\` in Chrome or Firefox on a Mac) to bypass the browser's cache.`
    }
  ],
  code: {
    lang: 'css',
    file: 'style.css',
    preview: true,
    previewWith: `<header class="site-header">
  <h1 id="site-title">Sunny Café</h1>
  <nav class="nav">
    <a href="#menu">Menu</a>
    <a href="#story">Our story</a>
    <a href="#visit">Visit</a>
  </nav>
</header>
<main>
  <p class="intro">Fresh coffee and warm bread, made every morning on Maple Street.</p>
  <div class="cards">
    <section class="card">
      <h2>Espresso</h2>
      <p>Small, strong, and ready in a moment. $3</p>
    </section>
    <section class="card">
      <h2>Morning bun</h2>
      <p>Orange zest and cinnamon, baked at sunrise. $4</p>
    </section>
  </div>
</main>`,
    src: `/* style.css: how the Sunny Café page looks */

body {
  font-family: Georgia, "Times New Roman", serif;
  color: #2d2a26;
  background-color: #fdf8f0;
  margin: 0;
  line-height: 1.5;
}

.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  background-color: #3b2a1a;
  color: #ffffff;
}

#site-title {
  font-size: 1.5rem;
  margin: 0;
}

.nav {
  display: flex;
  gap: 16px;
}

.nav a {
  color: #ffe0b2;
  text-decoration: none;
}

.card h2 {
  margin-top: 0;
  color: #8a4b1f;
  font-size: 1.25rem;
}

h2 {
  color: #1f4e79;
}

.intro {
  max-width: 40rem;
  margin: 24px auto 0;
  padding: 0 24px;
  font-size: 1.125rem;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  max-width: 720px;
  margin: 24px auto;
  padding: 0 24px;
}

.card {
  flex: 1 1 240px;
  padding: 20px;
  border: 2px solid #e0c9a6;
  border-radius: 12px;
  background-color: #ffffff;
}

@media (max-width: 600px) {
  .site-header {
    flex-direction: column;
    align-items: flex-start;
  }
}`,
    notes: {
      1: ['A CSS comment naming the file and what it is for.', 'Browsers ignore comments. They exist so humans can read the file and understand its purpose.'],
      3: ['Starts a rule whose selector is `body`.', '`body` is the element that holds everything visible on the page, so its font and text color are inherited by most elements inside it.'],
      4: ['Sets the font to Georgia, with Times New Roman and then any serif font as fallbacks.', 'A font list tries each name from left to right. The generic `serif` at the end always matches something on any computer.'],
      5: ['Sets the text color to the dark brown hex value #2d2a26.', 'Dark brown is softer than pure black, and paragraphs inside the body inherit it.'],
      6: ['Paints the page background a warm cream color.', 'The browser extends the body\'s background color over the whole page, including the area outside the body\'s own box.'],
      7: ['Removes the browser default 8px margin around the body.', 'That default margin would leave a cream gap around the dark header. `0` lets the header touch the edges.'],
      8: ['Sets the line height to 1.5 times the font size.', 'Extra space between lines makes paragraphs easier to read.'],
      9: ['Closes the `body` rule.', 'Every opening curly brace needs a matching closing brace.'],
      11: ['Selects every element whose class attribute includes `site-header`.', 'The dot means class. The `<header class="site-header">` element matches this rule.'],
      12: ['Turns the header into a flex container.', 'Its direct children, the heading and the nav, are placed side by side in a row.'],
      13: ['Pushes the flex items apart along the row, with leftover space between them.', '`space-between` puts the title at the left edge and the navigation at the right edge.'],
      14: ['Centers the items vertically along the cross axis.', 'The heading and the links have different heights, so centering lines them up neatly.'],
      15: ['Adds at least 16px of space between the flex items.', 'A gap keeps the title and the navigation from touching when the screen gets narrow.'],
      16: ['Adds 16px of padding top and bottom, and 24px left and right.', 'Padding is space inside the header box, between its edge and its contents.'],
      17: ['Sets the header background to a deep coffee brown.', 'A dark bar separates the header from the cream page below it.'],
      18: ['Sets the text inside the header to white.', 'The heading has no color of its own, so it inherits white from the header and stands out on the dark bar.'],
      19: ['Closes the `.site-header` rule.', 'The browser now has a complete rule to match against elements.'],
      21: ['Selects the one element whose id is `site-title`.', 'The hash means id. An id should appear only once on a page.'],
      22: ['Sets the heading size to 1.5rem, which is 24px when the root size is 16px.', '`rem` scales with the visitor browser text setting, which is friendlier than a fixed pixel size.'],
      23: ['Removes the heading default top and bottom margin.', 'Those default margins would make the header taller than needed. Flex centering already positions the heading.'],
      24: ['Closes the `#site-title` rule.', 'Only the heading with that id is affected.'],
      26: ['Selects elements with class `nav`.', 'The `<nav class="nav">` element holds the three links.'],
      27: ['Makes the navigation a flex container too.', 'Its links become flex items in a row instead of stacking on separate lines.'],
      28: ['Puts 16px between each link.', 'Gap spaces the links evenly without adding margins to every link.'],
      29: ['Closes the `.nav` rule.', 'The links are now arranged in a row.'],
      31: ['Selects every `<a>` element inside an element with class `nav`.', 'This is a descendant selector. The first part finds the container, and the second part finds links inside it.'],
      32: ['Colors the links a warm light orange.', 'The dark header needs light link text to be readable.'],
      33: ['Removes the underline browsers add to links.', 'Navigation bars usually look cleaner without underlines.'],
      34: ['Closes the `.nav a` rule.', 'Only links inside `.nav` receive these styles.'],
      36: ['Selects every `h2` inside an element with class `card`.', 'This selector is one class plus one element, so it is more specific than a plain `h2` selector.'],
      37: ['Removes the heading default top margin.', 'The card padding already provides space above the heading.'],
      38: ['Colors these card headings a warm brown.', 'This matches the café palette.'],
      39: ['Sets these headings to 1.25rem (20px).', 'A card heading should be smaller than the page title.'],
      40: ['Closes the `.card h2` rule.', 'The rule is finished, and it will compete with the next rule.'],
      42: ['Selects every `h2` on the page.', 'On its own this would color all card headings blue. Watch what happens next.'],
      43: ['Colors `h2` headings blue.', 'This rule wants to color the card headings too, but it loses the contest explained below the code.'],
      44: ['Closes the `h2` rule.', 'Even though this rule comes later, its selector is less specific.'],
      46: ['Selects the paragraph with class `intro`.', 'The intro text under the header gets its own comfortable reading width.'],
      47: ['Limits the paragraph to 40rem (about 640px) wide.', 'Short lines are easier to read than lines that stretch across a wide monitor.'],
      48: ['Sets 24px top margin, auto left and right margins, and 0 bottom margin.', '`auto` on both sides centers a block that has a limited width.'],
      49: ['Adds 24px padding left and right, and none top and bottom.', 'Padding keeps the text away from the edges of narrow screens.'],
      50: ['Sets the intro text to 1.125rem (18px).', 'Slightly larger text welcomes the reader and introduces the page.'],
      51: ['Closes the `.intro` rule.', 'The paragraph now has a centered, readable column.'],
      53: ['Selects the container element with class `cards`.', 'This `<div class="cards">` holds the two card sections.'],
      54: ['Turns the cards container into a flex container.', 'The cards become flex items placed side by side in a row.'],
      55: ['Allows the cards to wrap onto a new line when they do not fit.', 'On a narrow screen the second card drops below the first instead of being squeezed.'],
      56: ['Adds 20px between cards, in both rows and columns.', 'Gap handles the space between boxes without margins.'],
      57: ['Limits the cards container to 720px wide.', 'The row stays a comfortable size on large screens.'],
      58: ['Sets 24px top and bottom margin and centers the container with auto left and right margins.', 'The cards sit in the middle of the page with breathing room above and below.'],
      59: ['Adds 24px padding left and right, and none top and bottom.', 'On small screens the padding keeps cards away from the window edges.'],
      60: ['Closes the `.cards` rule.', 'The container is now a centered, wrapping flex row.'],
      62: ['Selects every element with class `card`.', 'Both `<section class="card">` elements match, so one rule styles both cards.'],
      63: ['Sets the flex shorthand: grow 1, shrink 1, and start from a 240px base width.', 'Cards try to be 240px wide, grow to share extra space, and shrink or wrap when space runs out.'],
      64: ['Adds 20px of padding on all four sides inside each card.', 'Text needs space between itself and the card border.'],
      65: ['Draws a 2px solid light tan border around the card.', 'The border defines the visible edge of each card box.'],
      66: ['Rounds the card corners by 12px.', 'Soft rounded corners make the cards feel friendly.'],
      67: ['Sets each card background to white.', 'White cards stand out against the cream page.'],
      68: ['Closes the `.card` rule.', 'Both cards now share the same box, colors, and border.'],
      70: ['Starts a media query that applies only when the viewport is 600px wide or narrower.', 'This is the responsive part. On phones the rules inside take effect, and on large screens they are ignored.'],
      71: ['Selects the header inside this media query.', 'Only the header changes on narrow screens.'],
      72: ['Stacks the header items in a column instead of a row.', 'The navigation moves below the title so both fit on a phone screen.'],
      73: ['Aligns the stacked items to the left edge.', 'In a column, `align-items` controls left and right placement, so `flex-start` keeps both items left-aligned.'],
      74: ['Closes the `.site-header` rule inside the media query.', 'The narrow-screen override is complete.'],
      75: ['Closes the media query block.', 'Rules written after this line would apply at all widths again.']
    }
  },
  walkthrough: `Here is what the browser does from receiving this page to showing the café site.

1. **It fetches the page and the stylesheet.** The HTML arrives in a response. Its head links \`style.css\`, so the browser sends a second request and receives the CSS above. If that request returns a 404, the page stays plain and the rest of these steps do not happen.
2. **It reads the HTML and CSS.** The browser builds its live element tree from the HTML and reads the CSS into rules: each selector plus its declarations. Invalid declarations are skipped; in this file every declaration is valid.
3. **It matches selectors to elements.** \`body\` matches the body; \`.site-header\` the header; \`#site-title\` the h1; \`.nav\` the nav; \`.nav a\` each of the three links; \`.intro\` the intro paragraph; \`.cards\` the cards container; \`.card\` both card sections; and \`.card h2\` both card headings. Plain \`h2\` matches those headings too, creating one conflict.
4. **It resolves the conflict with specificity.** For the card headings, \`.card h2\` scores (0, 1, 1) and \`h2\` scores (0, 0, 1). The more specific rule wins: the headings are brown \`#8a4b1f\`, sized \`1.25rem\`, with no top margin. The blue \`h2\` rule comes later, but order only matters when specificity ties, so DevTools crosses it out.
5. **It works out boxes and inherited values.** The body gets Georgia text at line height 1.5, dark brown text, a cream background, and no margin. Its color is inherited by paragraphs and headings that do not set their own. Every element becomes a box with padding, border, and margin.
6. **It lays out the header with Flexbox.** The header is a flex row with 24px side padding, a dark brown background, and white text. \`space-between\` puts the title left and the nav right, \`align-items: center\` lines them up vertically, and \`gap: 16px\` separates them. The h1 is 24px with no margin. The nav is its own flex row with 16px gaps, so its links sit side by side in light orange with no underline.
7. **It lays out the intro.** The intro is at most 640px wide, centered by \`margin: 24px auto 0\`, with 24px side padding and 18px text.
8. **It lays out the cards and draws their boxes.** The cards container is a flex row at most 720px wide, centered, with 24px side padding, a 20px gap, and wrapping allowed. Each card starts at a 240px base width and grows to share the row. Its box runs from the inside out: text, 20px padding on white, a 2px solid tan border with 12px rounded corners, then its gap and outer margins. The heading stays brown by the step 4 result.
9. **It paints the page.** The browser fills in backgrounds, draws borders, and places the text. The finished café page appears.
10. **It watches the window width.** Above 600px the media query is ignored. At 600px or narrower, the header becomes a column with its items left-aligned, and the cards wrap into one column as space runs out. Widen the window and the earlier layout returns.`,
  output: `The preview shows a finished café page. A deep brown header bar spans the top: "Sunny Café" in white serif text at 24px on the left, and three light orange links (Menu, Our story, Visit) in a row on the right. Below, on a cream background, a centered intro line reads "Fresh coffee and warm bread, made every morning on Maple Street." Under it sit two white cards side by side with a 20px gap, 20px of inner padding, rounded corners, and a thin tan border. Each has a warm brown heading ("Espresso" and "Morning bun") and one paragraph of dark brown text.

On a screen 600px wide or narrower (a phone, or a browser window you drag narrow after opening your own copy of the page), the header stacks, with the navigation under the title, and the cards fold into one column. On a computer, the preview here is wider than that, so you see the desktop layout.

CSS prints nothing to a console, so a console panel would stay empty. To explore, open your own copy in a browser and use DevTools: click the Morning bun heading and see the blue \`h2\` color crossed out because \`.card h2\` wins.`,
  mistakes: [
    {
      title: 'A missing semicolon swallows the next declaration',
      md: 'A semicolon ends each declaration. Without one, the browser keeps reading and treats the next line as part of the same value. Here `background-color` and `border` become one broken declaration, so both are skipped.',
      code: { lang: 'css', src: `p {
  color: darkred;
  background-color: #fff3cd
  border: 2px solid darkred;
}` },
      error: `(no error message: the text turns dark red, but the paragraph has no pale yellow background and no border. The browser lumped background-color and border into one broken declaration and skipped both.)`,
      fix: 'End every declaration with a semicolon, including the last one before the closing brace.',
      fixed: { lang: 'css', src: `p {
  color: darkred;
  background-color: #fff3cd;
  border: 2px solid darkred;
}` }
    },
    {
      title: 'Forgetting the dot for a class selector',
      md: 'The HTML has `<p class="tip">Bring a friend for half price.</p>`. Writing `tip` without the dot makes the browser look for an element named `<tip>`, which does not exist.',
      code: { lang: 'css', src: `tip {
  color: #8a4b1f;
  font-weight: bold;
}` },
      error: `(no error message: the note looks exactly as before. "tip { ... }" looks for a <tip> element, but the HTML has a <p> with class="tip", so nothing matches.)`,
      fix: 'A class selector always starts with a dot. Write `.tip` to match every element whose class attribute includes `tip`.',
      fixed: { lang: 'css', src: `.tip {
  color: #8a4b1f;
  font-weight: bold;
}` }
    },
    {
      title: 'A misspelled property is silently ignored',
      md: 'Property names have fixed spellings, using American spelling. The browser skips declarations it does not recognize and applies the rest. In DevTools, unknown properties appear with a strikethrough and a small warning icon.',
      code: { lang: 'css', src: `.card {
  background-colour: #ffffff;
  paddng: 20px;
  border-radius: 12px;
}` },
      error: `(no error message: the card gets rounded corners from border-radius, but it has no white background and no space between its text and the border. DevTools shows background-colour and paddng struck through, and the browser skipped them.)`,
      fix: 'Spell properties exactly as CSS defines them: `background-color` and `padding`. If a declaration seems to do nothing, inspect the element and check whether that line is struck through.',
      fixed: { lang: 'css', src: `.card {
  background-color: #ffffff;
  padding: 20px;
  border-radius: 12px;
}` }
    },
    {
      title: 'A later rule loses to a more specific one',
      md: 'The HTML is `<header class="site-header"><h1 id="site-title">Sunny Café</h1></header>`. The `tomato` rule comes later, but `#site-title` is an id selector, which outweighs a class plus an element.',
      code: { lang: 'css', src: `#site-title {
  color: navy;
}

.site-header h1 {
  color: tomato;
}` },
      error: `(no error message: the heading stays navy even though the tomato rule comes later. #site-title is more specific than .site-header h1, so navy wins. DevTools shows color: tomato crossed out.)`,
      fix: 'Style with classes, and keep ids for unique anchors and JavaScript. Here the id keeps only the size, and the class-based rule sets the color.',
      fixed: { lang: 'css', src: `#site-title {
  font-size: 1.5rem;
}

.site-header h1 {
  color: tomato;
}` }
    },
    {
      title: 'The wrong path in the link tag',
      md: 'The page is `index.html`, and `style.css` sits in the same folder. The link tag points to `styles/style.css` instead, so the request goes to a file that does not exist.',
      code: { lang: 'html', src: `<head>
  <link rel="stylesheet" href="styles/style.css">
</head>` },
      error: `(no error message on the page itself: the page appears in plain black serif text on white, with none of the styles. DevTools Console shows: Failed to load resource: the server responded with a status of 404 (Not Found) for styles/style.css. If you opened the page from your own disk, it says: Failed to load resource: net::ERR_FILE_NOT_FOUND.)`,
      fix: 'The `href` path is relative to the HTML file. If the stylesheet is in the same folder, write `href="style.css"`. In Module 4, Flask serves it from the static folder as `/static/style.css`.',
      fixed: { lang: 'html', src: `<head>
  <link rel="stylesheet" href="style.css">
</head>` }
    }
  ],
  project: {
    title: 'A profile card',
    md: `### What it will do

- Show one person's profile in a centered card on a soft gray-blue page.
- Include a circular initials badge, name, role, short bio, skill chips, and a button.
- Reuse the design by copying the HTML and changing the text.
- Shrink gracefully on narrow phone screens.

### Plan and how it works

An \`<article class="profile-card">\` sits inside a \`<main class="page">\` wrapper. Each smaller piece has its own class: \`avatar\`, \`role\`, \`bio\`, \`skills\`, and \`button\`.

1. \`body\` sets a clean system font, a pale background, and dark text.
2. \`.page\` is a flex container with \`justify-content: center\`, so the card stays centered at any width.
3. \`.profile-card\` uses \`width: 100%\` with \`max-width: 420px\`: it fills a phone but stops growing at 420px. Padding, a thin border, rounded corners, and centered text complete the card.
4. \`.avatar\` is an 88px square with \`border-radius: 50%\` to make a circle. \`margin: 0 auto 12px\` centers it, and \`line-height: 88px\` centers the initials vertically.
5. \`.skills\` is a wrapping flex row of chips; \`list-style: none\` removes the bullets, and \`border-radius: 999px\` gives pill-shaped ends.
6. \`.button\` pads the link into a button shape and changes color on hover.
7. A media query at 420px reduces the card padding on tiny screens.

:::tip Make it yours
Change the hex colors, swap the skills, or try \`border-radius: 4px\` on \`.profile-card\` for a sharper look. The preview updates as you type.
:::`,
    code: {
      lang: 'css',
      file: 'profile.css',
      preview: true,
      previewWith: `<main class="page">
  <article class="profile-card">
    <div class="avatar" aria-hidden="true">AM</div>
    <h1>Ana Morales</h1>
    <p class="role">Web designer and coffee fan</p>
    <p class="bio">I turn rough ideas into friendly websites. Right now I am learning Python and Flask so I can build the whole app, not only its look.</p>
    <ul class="skills">
      <li>HTML</li>
      <li>CSS</li>
      <li>Python</li>
      <li>Flask</li>
    </ul>
    <a class="button" href="#contact">Say hello</a>
  </article>
</main>`,
      src: `/* profile.css: style one reusable profile card */

body {
  font-family: system-ui, sans-serif;
  background-color: #eef2f7;
  color: #1f2933;
  margin: 0;
}

.page {
  display: flex;
  justify-content: center;
  padding: 40px 16px;
}

.profile-card {
  width: 100%;
  max-width: 420px;
  padding: 28px;
  border: 1px solid #d5dde8;
  border-radius: 16px;
  background-color: #ffffff;
  text-align: center;
}

.avatar {
  width: 88px;
  height: 88px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background-color: #2f6f5e;
  color: #ffffff;
  font-size: 2rem;
  font-weight: 700;
  line-height: 88px;
}

.role {
  margin: 0 0 16px;
  color: #2f6f5e;
  font-weight: 700;
}

.bio {
  line-height: 1.6;
}

.skills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  padding: 0;
  margin: 20px 0;
  list-style: none;
}

.skills li {
  padding: 4px 12px;
  border-radius: 999px;
  background-color: #dff1eb;
  color: #1d4a3f;
  font-size: 0.9rem;
}

.button {
  display: inline-block;
  padding: 10px 20px;
  border-radius: 8px;
  background-color: #1f2933;
  color: #ffffff;
  text-decoration: none;
}

.button:hover {
  background-color: #2f6f5e;
}

@media (max-width: 420px) {
  .profile-card {
    padding: 20px;
  }
}`,
      notes: {
        1: ['A comment describing what this stylesheet does.', 'Good comments help any reader understand the file before reading the rules.'],
        3: ['Selects the body element.', 'The body wraps the whole page, so page-wide font and background settings belong here.'],
        4: ['Sets a clean sans-serif system font.', '`system-ui` uses the visitor operating system\'s own interface font, so the card feels native everywhere and loads instantly.'],
        5: ['Paints the page background a soft gray-blue.', 'A cool background makes the white card stand out.'],
        6: ['Sets the default text color to a dark slate.', 'Paragraphs and headings inherit this readable dark color.'],
        7: ['Removes the body default margin.', 'Without this, the browser\'s default 8px margin would add extra space around the page content.'],
        8: ['Closes the `body` rule.', 'The page defaults are complete.'],
        10: ['Selects the `<main class="page">` wrapper.', 'This wrapper is the flex container that centers the card.'],
        11: ['Turns the wrapper into a flex container.', 'Its single child, the card, can now be aligned along the flex axis.'],
        12: ['Centers the card along the horizontal main axis.', 'The card stays in the middle of the page at every window width.'],
        13: ['Adds 40px padding top and bottom, and 16px left and right.', 'Padding gives the card breathing room from the window edges on small screens.'],
        14: ['Closes the `.page` rule.', 'The centering wrapper is complete.'],
        16: ['Selects the card by its class.', 'The card design lives in one reusable rule.'],
        17: ['Makes the card take the full available width.', 'On a phone it fills the space between the wrapper padding.'],
        18: ['Caps the card width at 420px.', 'On a wide screen the 100% width stops growing at 420px, keeping the card a pleasant size.'],
        19: ['Adds 28px of padding inside the card on all sides.', 'The box model keeps the content away from the border.'],
        20: ['Draws a thin light gray-blue border.', 'A subtle outline separates the white card from the pale background.'],
        21: ['Rounds the card corners by 16px.', 'Rounded corners give the card a soft, modern feel.'],
        22: ['Sets the card background to white.', 'White is the surface the content sits on.'],
        23: ['Centers all inline text inside the card.', 'The name, role, and bio are centered, and the avatar inherits this alignment.'],
        24: ['Closes the `.profile-card` rule.', 'The card box design is complete.'],
        26: ['Selects the circular initials badge.', 'The avatar gets its own color and shape.'],
        27: ['Sets the badge width to 88px.', 'Together with the height, this makes a square that will become a circle.'],
        28: ['Sets the badge height to 88px.', 'An equal width and height is what lets 50% border-radius make a perfect circle.'],
        29: ['Sets margin top 0, left and right auto, bottom 12px.', 'Auto side margins center the badge horizontally, and 12px separates it from the name below.'],
        30: ['Rounds the corners by 50% of the box size.', 'A 50% radius on a square turns it into a circle.'],
        31: ['Paints the badge a deep teal green.', 'This is the accent color of the card.'],
        32: ['Sets the initials to white.', 'White text contrasts clearly with the teal background.'],
        33: ['Sets the initials to 2rem (32px).', 'Large initials are easy to read inside the 88px circle.'],
        34: ['Sets the initials to bold weight 700.', 'Bold letters make the badge look confident and balanced.'],
        35: ['Sets the line height to 88px, equal to the circle height.', 'The line box matches the height of the circle, so the initials sit vertically centered.'],
        36: ['Closes the `.avatar` rule.', 'The circular badge is complete.'],
        38: ['Selects the role line under the name.', 'This paragraph gets its own accent styling.'],
        39: ['Removes the top margin and adds 16px below.', 'It sits close to the name and leaves clear space before the bio.'],
        40: ['Colors the role text teal green.', 'Reusing the avatar accent color ties the card together.'],
        41: ['Makes the role text bold.', 'Extra weight makes the job title noticeable.'],
        42: ['Closes the `.role` rule.', 'The role styling is complete.'],
        44: ['Selects the bio paragraph.', 'This paragraph holds the longer description.'],
        45: ['Sets line height to 1.6.', 'Extra spacing makes the longer bio comfortable to read.'],
        46: ['Closes the `.bio` rule.', 'The bio paragraph is styled.'],
        48: ['Selects the skills list.', 'The `<ul class="skills">` holds four skill items.'],
        49: ['Turns the list into a flex container.', 'The list items become flex items arranged in a row.'],
        50: ['Allows the chips to wrap onto another line if needed.', 'On narrow screens the chips flow naturally onto a second row instead of overflowing.'],
        51: ['Centers the chips along the row.', 'The row of chips looks balanced in the middle of the centered card.'],
        52: ['Adds 8px between chips.', 'A small, even gap separates the labels.'],
        53: ['Removes the default left padding of the list.', 'Browsers indent lists by default, which would push the chips off center.'],
        54: ['Sets 20px top and bottom margin and 0 left and right.', 'The list gets breathing room above and below without shifting left or right.'],
        55: ['Removes the bullet points.', 'Chips do not need list markers.'],
        56: ['Closes the `.skills` rule.', 'The list layout is complete.'],
        58: ['Selects each skill item inside the skills list.', 'The descendant selector targets only items inside `.skills`.'],
        59: ['Adds 4px padding top and bottom, and 12px left and right.', 'Padding turns each label into a small pill shape with room around the text.'],
        60: ['Rounds the corners with a very large 999px radius.', 'Any radius larger than half the height gives fully rounded pill ends.'],
        61: ['Paints each chip a pale mint green.', 'A light tint keeps the chips quiet but visible.'],
        62: ['Colors the chip text dark green.', 'Dark green on pale mint is easy to read.'],
        63: ['Sets the chip font to 0.9rem (about 14px).', 'Slightly smaller text makes the chips feel like labels.'],
        64: ['Closes the `.skills li` rule.', 'Each skill item is now a styled chip.'],
        66: ['Selects the link styled as a button.', 'The `<a class="button">` becomes a call to action.'],
        67: ['Makes the link an inline-block box.', 'Padding and width work properly on an inline-block, which plain inline links ignore vertically.'],
        68: ['Adds 10px padding top and bottom, and 20px left and right.', 'Padding gives the button a comfortable clickable area.'],
        69: ['Rounds the button corners by 8px.', 'Slightly rounded corners match the card style.'],
        70: ['Sets the button background to dark slate.', 'A strong dark button draws the eye.'],
        71: ['Sets the button text to white.', 'White text is readable on the dark background.'],
        72: ['Removes the link underline.', 'A button should look like a button, not like underlined body text.'],
        73: ['Closes the `.button` rule.', 'The button is styled.'],
        75: ['Selects the button only while the mouse pointer is over it.', '`:hover` is a state selector, so the style applies only during hovering.'],
        76: ['Changes the button background to teal on hover.', 'The color change tells the visitor the button is interactive.'],
        77: ['Closes the `.button:hover` rule.', 'The hover effect is complete.'],
        79: ['Starts a media query for screens 420px wide or narrower.', 'Small phones get one small adjustment.'],
        80: ['Selects the profile card inside the media query.', 'Only the card changes on tiny screens.'],
        81: ['Reduces the card padding from 28px to 20px.', 'Less padding leaves more room for the text on a narrow phone.'],
        82: ['Closes the `.profile-card` rule inside the media query.', 'The narrow-screen override is complete.'],
        83: ['Closes the media query.', 'Rules after this line would apply at every width again.']
      }
    },
    output: `The preview shows a single centered white card on a soft gray-blue background. At the top of the card is a teal circle containing the bold white initials "AM". Below it is the name "Ana Morales" as a large heading, then the bold teal role line "Web designer and coffee fan". A short bio paragraph follows in comfortable line spacing. Under the bio sit four pale mint pill-shaped chips (HTML, CSS, Python, Flask), centered and wrapping onto a second row if space is narrow. At the bottom is a dark slate button reading "Say hello" in white. Hovering the button turns it teal. On a window 420px wide or narrower, the card padding shrinks from 28px to 20px.`
  },
  exercise: {
    md: `Style a small weekend menu. The HTML is already in the preview:

\`\`\`html
<section class="menu">
  <h2>Weekend menu</h2>
  <p class="dish">Lemon pancakes — $7</p>
  <p class="dish">Berry waffles — $8</p>
  <p class="dish sold-out">Maple oats — $5</p>
</section>
\`\`\`

Edit the CSS so that:

1. **\`body\`:** sans-serif font, \`#fff7ed\` background, \`#3b2f2f\` text, and no margin.
2. **\`.menu\`:** \`max-width: 480px\`, centered with \`margin: 40px auto\`, white background, \`24px\` padding, and \`12px\` rounded corners.
3. **\`.menu h2\`:** \`margin-top: 0\` and color \`#9a3412\`.
4. **\`.dish\`:** \`margin: 0 0 10px\`, \`padding: 12px 16px\`, \`8px\` rounded corners, and \`#ffedd5\` background.
5. **\`.sold-out\`:** gray text \`#9ca3af\` and a line through it with \`text-decoration: line-through\`.

The last paragraph has two classes, \`dish sold-out\`, so both rules match it. Both selectors are single classes of equal specificity, so the later one wins a shared property. (Here they share no property, so both apply in full.)`,
    starter: {
      lang: 'css',
      preview: true,
      previewWith: `<section class="menu">
  <h2>Weekend menu</h2>
  <p class="dish">Lemon pancakes — $7</p>
  <p class="dish">Berry waffles — $8</p>
  <p class="dish sold-out">Maple oats — $5</p>
</section>`,
      src: `/* Style the weekend menu. Follow the five steps in the task. */

body {
  /* 1. sans-serif font, #fff7ed background, #3b2f2f text, no margin */
}

.menu {
  /* 2. max-width 480px, centered, white, 24px padding, 12px rounded corners */
}

.menu h2 {
  /* 3. no top margin, #9a3412 color */
}

.dish {
  /* 4. margin 0 0 10px, padding 12px 16px, 8px rounded corners, #ffedd5 background */
}

.sold-out {
  /* 5. #9ca3af text and a line through it */
}`
    },
    hints: [
      'For `.menu`, use `margin: 40px auto;` to center the box, and `max-width: 480px;` to stop it stretching across the preview.',
      'Use `border-radius: 8px;` on `.dish`. For the sold-out dish, `text-decoration: line-through;` draws the line and `color: #9ca3af;` makes it gray.',
      'The last dish keeps its pale orange box from `.dish` and gets gray struck-through text from `.sold-out`, because both rules match it and they set different properties.'
    ],
    solution: {
      lang: 'css',
      preview: true,
      previewWith: `<section class="menu">
  <h2>Weekend menu</h2>
  <p class="dish">Lemon pancakes — $7</p>
  <p class="dish">Berry waffles — $8</p>
  <p class="dish sold-out">Maple oats — $5</p>
</section>`,
      src: `body {
  font-family: system-ui, sans-serif;
  background-color: #fff7ed;
  color: #3b2f2f;
  margin: 0;
}

.menu {
  max-width: 480px;
  margin: 40px auto;
  padding: 24px;
  border-radius: 12px;
  background-color: #ffffff;
}

.menu h2 {
  margin-top: 0;
  color: #9a3412;
}

.dish {
  margin: 0 0 10px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: #ffedd5;
}

.sold-out {
  color: #9ca3af;
  text-decoration: line-through;
}`
    },
    solutionMd: `Each rule matches one step. \`body\` gives the page a warm cream background, a clean sans-serif font, and no default margin. \`.menu\` caps the width at 480px with \`margin: 40px auto\` to center it; its \`24px\` padding sits inside the white box, and \`border-radius: 12px\` rounds the corners. \`.menu h2\` removes the heading's default top margin and colors it burnt orange.

\`.dish\` removes the top margin, adds 10px below each dish, and turns each line into a rounded pale orange strip. The last paragraph has both classes, so it gets its box from \`.dish\` and gray crossed-out text from \`.sold-out\`. The two rules set different properties, so there is no conflict. The gray replaces the dark text color inherited from \`body\`, because a direct rule beats an inherited value.`,
    output: `The preview shows a white, rounded menu box centered on a warm cream page. A burnt orange heading reads "Weekend menu". Below it are three pale orange rounded strips: "Lemon pancakes — $7" and "Berry waffles — $8" in dark text, and "Maple oats — $5" in gray with a line through it.`
  },
  quiz: [
    {
      q: 'Which selector styles every element written as `<p class="intro">`?',
      answer: 1,
      options: [
        ['`intro`', 'No. Without a dot, this looks for a non-existent `<intro>` element.'],
        ['`.intro`', 'Yes. The dot marks a class selector, which matches every element with that class.'],
        ['`#intro`', 'No. The hash marks an id selector, and intro is a class here.']
      ]
    },
    {
      q: '`<h2 class="card-title">` matches `h2 { color: blue; }` first and `.card-title { color: green; }` later. What color wins, and why?',
      answer: 0,
      options: [
        ['Green, because a class is more specific than an element.', 'Yes. Specificity is checked before order; order only breaks ties between equal selectors.'],
        ['Blue, because element rules always win.', 'No. Element selectors are the weakest kind.'],
        ['Blue, because the first rule cannot be overridden.', 'No. A later or more specific rule can override an earlier one.']
      ]
    },
    {
      q: 'Which layer of the box model is the space outside the border that pushes neighboring elements away?',
      answer: 3,
      options: [
        ['Content', 'No. Content is the text or image in the middle.'],
        ['Padding', 'No. Padding is the space inside the border.'],
        ['Border', 'No. The border is the line around the padding.'],
        ['Margin', 'Yes. Margin is transparent space outside the border that pushes other elements away.']
      ]
    },
    {
      q: 'What does adding `display: flex; gap: 16px;` to `.cards` do?',
      answer: 1,
      options: [
        ['Turns each card into a separate row.', 'No. display: flex goes on the container and arranges its children.'],
        ['Places the cards in a row with 16px between them.', 'Yes. Children line up in a row, gap spaces neighbors, and flex-wrap: wrap lets them fold.'],
        ['Adds 16px of padding inside every card.', 'No. Inner space is set with padding on .card itself.']
      ]
    }
  ],
  recap: [
    'HTML gives a page structure; CSS gives it looks. Link a stylesheet with `<link rel="stylesheet" href="style.css">` in the HTML head.',
    'A rule is a selector plus declarations (`property: value;`). Element, class (`.name`), and id (`#name`) selectors choose which elements are styled.',
    'Every element is a box: content, padding, border, and margin. Pixel sizes are fixed; rem scales with the visitor\'s text size.',
    'Specificity breaks conflicts first (ids beat classes, classes beat elements), then order: later rules win. DevTools shows losing and misspelled declarations with a strikethrough.',
    'Flexbox lays out rows and columns with `display: flex`, `gap`, `justify-content`, `align-items`, and `flex-wrap`; media queries reshape the page for small screens.'
  ]
};
