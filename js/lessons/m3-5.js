/* Module 3, Lesson 5: JSON: what it is and why APIs use it. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m3-5'] = {
  id: 'm3-5',
  minutes: 30,
  goal: [
    'explain what JSON is and why programs use it to share data',
    'write valid JSON and spot the rules that break it (single quotes, trailing commas, comments)',
    'convert JSON text into Python data with `json.loads()`, and back with `json.dumps()`',
    'save and load data in a file with `json.dump()` and `json.load()`',
    'read a real API response and know how JavaScript and Flask use the same JSON'
  ],
  analogy: {
    icon: '📮',
    md: `Imagine posting a parcel from Brazil to Japan. The two post offices speak different languages, use different forms inside their own buildings, and sort mail in different ways. The parcel still arrives, because the **shipping label** follows one shared, international layout: name here, street here, country here. Every post office in the world can read that label, whatever language its staff speak.

**[[JSON]]** is that shipping label for data. A Python program, a JavaScript program running in a browser, and a phone app written in some other language all store data in their own way inside themselves. When they need to send data to each other, they write it out as JSON: plain text in one agreed layout. The receiver reads the label and rebuilds the data in its own language.

Python has its own way of writing a dictionary. JavaScript has its own way of writing an object. JSON is the shared form in the middle that both of them can fill in and both of them can read.`
  },
  explain: `**JSON** (say it like the name "Jason") stands for *JavaScript Object Notation*. It is a **text format for data**: a set of rules for writing numbers, words, lists, and labelled groups of values as ordinary characters, so the data can be saved in a file or sent across the internet.

Here is a small piece of JSON describing a person:

\`\`\`json
{
  "name": "Ada",
  "age": 36,
  "skills": ["Python", "HTML"],
  "admin": false,
  "pet": null
}
\`\`\`

If that looks almost exactly like a Python [[dictionary]] holding a [[list]], you are right. JSON borrowed its shape from JavaScript, and Python's dictionaries and lists happen to look very similar. That family resemblance makes JSON easy for you to read.

Two words you will see a lot in this lesson:

- To **[[serialize]]** means to turn data inside your program (a dictionary, a list) into text that can travel. Python does this with \`json.dumps()\`.
- To **[[parse]]** means to read text, check it follows the rules, and build real data from it. Python does this with \`json.loads()\`.

The important idea: **JSON is always text.** A JSON file or a JSON message is a [[string]] of characters. It only becomes a dictionary you can look things up in after a program parses it. You will see this difference in the code below, where \`type()\` shows \`str\` before parsing and \`dict\` after.`,
  diagram: 'json-shape',
  sections: [
    {
      h: 'The rules of JSON (they are strict)',
      md: `JSON has very few rules, and a program reading JSON follows them exactly. One wrong character and the whole message is rejected. Here is everything JSON allows:

- A **[[JSON object]]** is a group of name-and-value pairs inside curly braces \`{ }\`. Each name is a string, followed by a colon, followed by the value. Pairs are separated by commas: \`{"name": "Ada", "age": 36}\`.
- A **[[JSON array]]** is an ordered list of values inside square brackets \`[ ]\`, separated by commas: \`["Python", "HTML"]\`.
- A **string** is text inside **double quotes only**: \`"Ada"\`. Single quotes (\`'Ada'\`) are not allowed, not even for the names in an object.
- A **number** is written without quotes: \`36\`, \`-2\`, \`3.14\`.
- The words \`true\` and \`false\` (all lowercase) are the two [[boolean]] values.
- The word \`null\` (lowercase) means "no value here". You will meet it as **[[null]]**.

Objects and arrays can sit inside each other as deeply as you like: an object can hold an array of objects, each holding more arrays. That is how JSON describes complicated things like a whole shopping basket or a week of weather.

And two things JSON does **not** allow, which catch everybody at first:

- **No [[trailing comma]].** \`[1, 2, 3,]\` is fine in Python but broken in JSON. The last item must not have a comma after it.
- **No comments.** There is no \`#\` or \`//\` in JSON. Everything in a JSON text is data.

:::warn Python is more relaxed than JSON
Python lets you use single quotes, trailing commas, and comments. JSON allows none of them. When you type JSON by hand, read it once more looking for exactly these three things.
:::`
    },
    {
      h: 'JSON and Python: the translation table',
      md: `When Python parses JSON, each JSON type turns into a Python [[data type]]. When Python serializes, it goes the other way:

| JSON | Python | Example (JSON → Python) |
|---|---|---|
| object \`{ }\` | \`dict\` | \`{"a": 1}\` → \`{'a': 1}\` |
| array \`[ ]\` | \`list\` | \`[1, 2]\` → \`[1, 2]\` |
| string \`"..."\` | \`str\` | \`"hi"\` → \`'hi'\` |
| number (whole) | \`int\` | \`36\` → \`36\` |
| number (with a dot) | \`float\` | \`3.5\` → \`3.5\` |
| \`true\` / \`false\` | \`True\` / \`False\` | \`true\` → \`True\` |
| \`null\` | \`None\` | \`null\` → \`None\` |

Notice the small spelling changes: lowercase \`true\` becomes \`True\` with a capital T, and \`null\` becomes \`None\`. Python handles all of this for you; you only need to recognize the pairs when you read JSON.

:::note Some Python types have no JSON partner
JSON has no tuple, no [[set]], and no way to store your own [[class]] objects. A tuple is quietly written as a JSON array (and comes back as a list). A set causes an error, which you will see in the common mistakes below.
:::`
    },
    {
      h: 'The json module: four functions to know',
      md: `Python's [[standard library]] includes a [[module]] called \`json\`. You [[import]] it with \`import json\`, and you get four functions. The ones ending in **s** work with a **s**tring; the ones without an s work with a **file**.

| Function | Direction | Works with |
|---|---|---|
| \`json.loads(text)\` | JSON text → Python data | a string |
| \`json.dumps(data)\` | Python data → JSON text | a string |
| \`json.load(file)\` | JSON text → Python data | an open file |
| \`json.dump(data, file)\` | Python data → JSON text | an open file |

A memory trick: **loads** = "load from a string", **dumps** = "dump to a string".

### Making the output readable: indent and sort_keys

By default, \`json.dumps()\` writes everything on one line, which is compact but hard for people to read. Two optional [[arguments|argument]] help:

- \`indent=2\` puts each item on its own line and indents nested items by 2 spaces.
- \`sort_keys=True\` writes the names of each object in alphabetical order, which makes two outputs easy to compare.

\`\`\`python
import json

data = {"name": "Ada", "age": 36}
print(json.dumps(data))
print(json.dumps(data, sort_keys=True))
print(json.dumps(data, indent=2))
\`\`\`

The first line prints \`{"name": "Ada", "age": 36}\`. The second prints \`{"age": 36, "name": "Ada"}\` (alphabetical). The third prints the same data spread over four lines.

### Saving to a file: json.dump and json.load

In [lesson 2.9](#/lesson/m2-9) you saved text with \`open()\` and \`with\`. JSON files work the same way, except that \`json.dump()\` writes the text for you and \`json.load()\` reads and parses it in one go:

\`\`\`python
import json

scores = {"Ada": 12, "Sam": 9}

with open("scores.json", "w", encoding="utf-8") as file:
    json.dump(scores, file, indent=2)

with open("scores.json", "r", encoding="utf-8") as file:
    loaded = json.load(file)

print(loaded["Ada"])
\`\`\`

This prints \`12\`. The dictionary went into the file as text and came back out as a real dictionary. This is the simplest way to make a program **remember** things between runs, and it is exactly what the mini-project below does.

:::tip Letters beyond English
By default \`json.dumps()\` writes letters such as é or ü as codes like \`\\u00e9\`. That is still valid JSON and reads back correctly. If you want the letters themselves in the text, pass \`ensure_ascii=False\`.
:::`
    },
    {
      h: 'Why APIs use JSON',
      md: `An **[[API]]** is a way for one program to ask another program for data. On the web, a program sends an HTTP [[request]] to a [[url]], and the server sends back data instead of a web page. That data, the **[[API response]]**, is almost always JSON. Three reasons:

1. **Language-neutral.** The server might be written in Python and the client in JavaScript, Swift, or Go. Every popular language can parse JSON, so nobody has to agree on anything else.
2. **Readable.** It is plain text that a person can open and understand, which makes finding mistakes much easier.
3. **Compact.** It has very little extra punctuation, so messages stay small and travel quickly.

Here is what a weather API might send back when a program asks for the weather in Lagos:

\`\`\`json
{
  "city": "Lagos",
  "temp_c": 31,
  "raining": false,
  "forecast": [
    {"day": "Mon", "high": 32},
    {"day": "Tue", "high": 30}
  ]
}
\`\`\`

In Python, after \`weather = json.loads(text)\`, you would read Tuesday's high with \`weather["forecast"][1]["high"]\`: the \`"forecast"\` key gives the array, \`[1]\` picks its second item, and \`["high"]\` picks the number inside it. Reading nested JSON is always this: one step at a time, from the outside in.

### How JavaScript reads the same JSON

In [lesson 3.4](#/lesson/m3-4) you saw that JavaScript runs inside the browser. When a web page asks a server for data, it uses \`fetch()\`, and the response's \`.json()\` [[method]] parses the JSON text into a JavaScript object, the same job \`json.loads()\` does in Python:

\`\`\`javascript
fetch("/api/weather")
  .then(response => response.json())
  .then(weather => {
    console.log(weather.city);
  });
\`\`\`

The server never knows or cares that the reader is JavaScript. It sent JSON, and JSON is the shared label.

### Coming later: Flask sends JSON too

In Module 6 you will build your own API with [[Flask]]. A Flask [[route]] that returns a Python dictionary sends it to the browser as JSON automatically. Here is a preview (you will not run this yet; Flask is installed in Module 4):

\`\`\`python
@app.route("/api/todos")
def list_todos():
    return {"todos": ["Buy milk", "Learn JSON"]}
\`\`\`

Python dictionary in, JSON text out, JavaScript object on the other side. Everything you learn in this lesson is the foundation for that.`
    }
  ],
  code: {
    lang: 'python',
    file: 'json_demo.py',
    src: `import json

text = '{"name": "Ada", "age": 36, "skills": ["Python", "HTML"], "admin": false, "pet": null}'

data = json.loads(text)
print(type(data))
print(data["name"], "is", data["age"])
print("First skill:", data["skills"][0])
print("Admin?", data["admin"])
print("Pet:", data["pet"])

data["age"] = 37
data["skills"].append("JSON")

back = json.dumps(data, indent=2)
print(back)
print(type(back))`,
    notes: {
      1: ['Imports the json module from Python\'s standard library.', 'json.loads() and json.dumps() live in this module; without the import, Python does not know the name json.'],
      3: ['Stores a piece of JSON in the variable text. The outer single quotes make it a Python string; the double quotes inside are part of the JSON.', 'This stands in for JSON that arrived from a file or a web API. At this point it is only text, not a dictionary.'],
      5: ['Calls json.loads() to parse the text and stores the result in data.', 'Parsing turns the JSON object into a Python dictionary, so you can look values up by key.'],
      6: ['Prints the type of data.', 'Shows <class \'dict\'>: proof that the text became a real dictionary.'],
      7: ['Looks up the "name" and "age" keys and prints them.', 'Once parsed, JSON data is used exactly like any dictionary from lesson 2.7.'],
      8: ['Gets the "skills" list, then picks its first item with [0].', 'A JSON array became a Python list, so list indexing works on it.'],
      9: ['Prints the value of "admin".', 'The JSON word false became Python\'s False, with a capital F.'],
      10: ['Prints the value of "pet".', 'The JSON word null became Python\'s None.'],
      12: ['Changes the age in the dictionary to 37.', 'Parsed data is ordinary Python data, so you can change it freely.'],
      13: ['Adds "JSON" to the end of the skills list.', 'Shows that nested lists inside parsed JSON can be changed too.'],
      15: ['Calls json.dumps() with indent=2 to serialize the dictionary back into JSON text, and stores it in back.', 'This is the step a program does before saving data or sending it to another program. indent=2 makes it easy for people to read.'],
      16: ['Prints the JSON text.', 'Notice False is written as false and None as null again, and every string uses double quotes.'],
      17: ['Prints the type of back.', 'Shows <class \'str\'>: JSON is always text, even when it looks like a dictionary.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to watch the program. Keep your eye on the variables table: \`text\` is one long string, but after \`json.loads()\` runs, \`data\` is a dictionary. At the end, \`back\` is a string again. Text in, data in the middle, text out.`,
  output: `<class 'dict'>
Ada is 36
First skill: Python
Admin? False
Pet: None
{
  "name": "Ada",
  "age": 37,
  "skills": [
    "Python",
    "HTML",
    "JSON"
  ],
  "admin": false,
  "pet": null
}
<class 'str'>`,
  mistakes: [
    {
      title: 'Using single quotes inside JSON',
      md: 'Python is happy with single quotes, so it is natural to write JSON the same way. JSON only accepts double quotes. The traceback below is longer than usual because the error happens *inside* the json module. Read the first frame (your line in `main.py`) to see *where*, and the last line to see *what*. The frames in between are the json module\'s own code; you can skip them.',
      code: {
        lang: 'python',
        src: `import json

text = "{'name': 'Ada'}"
data = json.loads(text)
print(data["name"])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    data = json.loads(text)
           ^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/decoder.py", line 337, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/decoder.py", line 353, in raw_decode
    obj, end = self.scan_once(s, idx)
               ^^^^^^^^^^^^^^^^^^^^^^
json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)`,
      fix: `Use double quotes for every string and every name inside the JSON. Wrap the whole JSON text in **single** quotes on the Python side, so the double quotes inside do not end the Python string early. The message even tells you where to look: \`line 1 column 2\` is the \`'\` right after the \`{\`.`,
      fixed: {
        lang: 'python',
        src: `import json

text = '{"name": "Ada"}'
data = json.loads(text)
print(data["name"])`
      }
    },
    {
      title: 'Leaving a trailing comma',
      md: 'When you add or remove items by hand, a comma is easily left after the last one. Python lists forgive this; JSON does not. (Python 3.13 and newer word this message more clearly: `Illegal trailing comma before end of object`. Both mean the same thing.)',
      code: {
        lang: 'python',
        src: `import json

text = '{"name": "Ada", "age": 36,}'
data = json.loads(text)
print(data)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    data = json.loads(text)
           ^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/__init__.py", line 346, in loads
    return _default_decoder.decode(s)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/decoder.py", line 337, in decode
    obj, end = self.raw_decode(s, idx=_w(s, 0).end())
               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/decoder.py", line 353, in raw_decode
    obj, end = self.scan_once(s, idx)
               ^^^^^^^^^^^^^^^^^^^^^^
json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 27 (char 26)`,
      fix: `Delete the comma after the last item. The message says Python expected another name after the comma (that is what "expecting property name" means) and found the closing \`}\` instead, at column 27.`,
      fixed: {
        lang: 'python',
        src: `import json

text = '{"name": "Ada", "age": 36}'
data = json.loads(text)
print(data)`
      }
    },
    {
      title: 'Trying to save a set (or another type JSON does not know)',
      md: 'JSON only knows objects, arrays, strings, numbers, true/false, and null. A Python [[set]] has no JSON partner, so `json.dumps()` refuses it. "Serializable" means "can be turned into JSON text".',
      code: {
        lang: 'python',
        src: `import json

data = {"name": "Ada", "tags": {"python", "web"}}
text = json.dumps(data)
print(text)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    text = json.dumps(data)
           ^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/__init__.py", line 231, in dumps
    return _default_encoder.encode(obj)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/encoder.py", line 200, in encode
    chunks = self.iterencode(o, _one_shot=True)
             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/encoder.py", line 258, in iterencode
    return _iterencode(o, 0)
           ^^^^^^^^^^^^^^^^^
  File "/usr/lib/python3.12/json/encoder.py", line 180, in default
    raise TypeError(f'Object of type {o.__class__.__name__} '
TypeError: Object of type set is not JSON serializable`,
      fix: `Turn the set into a list before serializing. \`sorted()\` does this and also puts the items in alphabetical order (\`list()\` works too, but a set has no fixed order, so the order could change from run to run). Lists become JSON arrays. (Python 3.13 and newer add a helpful extra line under the error, \`when serializing dict item 'tags'\`, naming the exact key.)`,
      fixed: {
        lang: 'python',
        src: `import json

data = {"name": "Ada", "tags": sorted({"python", "web"})}
text = json.dumps(data)
print(text)`
      }
    },
    {
      title: 'Forgetting json.loads() and indexing the text',
      md: 'JSON text *looks* like a dictionary, so it is tempting to look up a key straight away. But until you parse it, it is a string, and strings are indexed by position numbers, not by names.',
      code: {
        lang: 'python',
        src: `import json

text = '{"name": "Ada", "age": 36}'
print(text["name"])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(text["name"])
          ~~~~^^^^^^^^
TypeError: string indices must be integers, not 'str'`,
      fix: `Parse the text first with \`json.loads()\`, then look keys up on the result. If you are ever unsure what you have, \`print(type(x))\`: \`str\` means "still JSON text", \`dict\` means "ready to use".`,
      fixed: {
        lang: 'python',
        src: `import json

text = '{"name": "Ada", "age": 36}'
data = json.loads(text)
print(data["name"])`
      }
    }
  ],
  project: {
    title: 'A to-do list that remembers',
    md: `Most programs you have written so far forget everything when they end (the journal in lesson 2.9 was an exception). This to-do list saves your tasks to a file called \`todos.json\`, so the next time you run it, your list is still there.

### Plan: features first

1. When the program starts, try to load \`todos.json\`. If the file does not exist yet (the very first run), start with an empty list.
2. Ask for new to-dos with \`input()\`, one at a time, until the user presses Enter on an empty line.
3. Store each to-do as a small dictionary: \`{"task": "Buy milk", "done": False}\`. A dictionary leaves room for more details later, such as marking a task done.
4. Save the whole list back to \`todos.json\` with \`json.dump()\`.
5. Print the numbered list.

### How it works

\`json.load()\` reads the file and rebuilds the list of dictionaries in one step. The \`try\` / \`except FileNotFoundError\` from [lesson 2.10](#/lesson/m2-10) handles the first run, when there is no file to load. At the end, \`json.dump(todos, file, indent=2)\` writes the list as neatly indented JSON, overwriting the old file with the complete, updated list.

Run it, add two tasks, then press **Run** again and add one more: the count at the top shows the earlier tasks were remembered. (In the browser, the file lasts until you reload the page.)`,
    code: {
      lang: 'python',
      file: 'todos.py',
      src: `import json

FILENAME = "todos.json"

try:
    with open(FILENAME, "r", encoding="utf-8") as file:
        todos = json.load(file)
except FileNotFoundError:
    todos = []

print(f"You have {len(todos)} saved to-dos.")

while True:
    task = input("New to-do (press Enter to stop): ").strip()
    if task == "":
        break
    todos.append({"task": task, "done": False})

with open(FILENAME, "w", encoding="utf-8") as file:
    json.dump(todos, file, indent=2)

print("Your to-do list:")
for number, todo in enumerate(todos, start=1):
    print(f"{number}. {todo['task']}")
print(f"Saved {len(todos)} to-dos to {FILENAME}.")`,
      notes: {
        1: ['Imports the json module.', 'Gives the program json.load() and json.dump() for reading and writing the file.'],
        3: ['Stores the file name in a constant called FILENAME.', 'The name is used three times; keeping it in one place means a typo cannot make the reading and writing use different files.'],
        5: ['Starts a try block.', 'Opening a file that does not exist raises FileNotFoundError; try lets the program handle that instead of crashing.'],
        6: ['Opens todos.json for reading with UTF-8 encoding.', 'The with block closes the file automatically when it ends.'],
        7: ['Calls json.load() to read the whole file and parse it into Python data.', 'The file holds a JSON array of objects, so todos becomes a list of dictionaries.'],
        8: ['Catches the error raised when todos.json does not exist yet.', 'On the very first run there is no file, and that is normal, not a problem.'],
        9: ['Starts with an empty list.', 'Gives the rest of the program a list to add to, whether or not a file existed.'],
        11: ['Prints how many to-dos were loaded.', 'Lets you see that earlier tasks were remembered.'],
        13: ['Starts a loop that repeats until a break.', 'The program cannot know in advance how many tasks you will type.'],
        14: ['Asks for a to-do and removes spaces from both ends with .strip().', 'Stripping means a line of only spaces counts as empty.'],
        15: ['Checks whether the user typed nothing.', 'An empty line is the signal to stop adding.'],
        16: ['Leaves the loop.', 'Moves on to saving.'],
        17: ['Adds a new dictionary with the task text and done set to False.', 'json.dump() later writes this as {"task": "...", "done": false}.'],
        19: ['Opens todos.json for writing, which replaces the old contents.', 'The program always writes the complete list, so replacing the old file is exactly what we want.'],
        20: ['Calls json.dump() to serialize the list into JSON text and write it into the file, indented by 2 spaces.', 'This is the step that makes the list survive after the program ends. indent=2 keeps the file readable if you open it.'],
        22: ['Prints a heading.', 'Makes the output clear.'],
        23: ['Loops over the list, counting from 1 with enumerate().', 'Numbers each to-do for display.'],
        24: ['Prints the number and the task text from each dictionary.', 'Single quotes are used for the key inside the f-string because the f-string itself uses double quotes.'],
        25: ['Prints how many to-dos were saved, and where.', 'Confirms the save to the user.']
      },
      stdin: ['Buy milk', 'Learn JSON', ''],
      run: true
    },
    output: `You have 0 saved to-dos.
New to-do (press Enter to stop): Buy milk
New to-do (press Enter to stop): Learn JSON
New to-do (press Enter to stop): 
Your to-do list:
1. Buy milk
2. Learn JSON
Saved 2 to-dos to todos.json.`
  },
  exercise: {
    md: `A weather API has sent your program the JSON text in \`response_text\`. Write a program that:

1. Parses it with \`json.loads()\`.
2. Prints \`Lagos is 31 degrees right now.\` using the city and temperature from the data.
3. Loops over the forecast and prints each day and its high, like \`Mon: high of 32\`.
4. Finds the hottest high in the forecast, builds a summary dictionary with the keys \`"city"\`, \`"hottest"\`, and \`"days"\` (how many days are in the forecast), and prints it with \`json.dumps(..., sort_keys=True)\`.`,
    starter: {
      lang: 'python',
      src: `import json

response_text = '{"city": "Lagos", "temp_c": 31, "forecast": [{"day": "Mon", "high": 32}, {"day": "Tue", "high": 30}, {"day": "Wed", "high": 33}]}'

# 1. Parse response_text with json.loads()

# 2. Print the city and the temperature

# 3. Loop over the forecast and print each day and its high

# 4. Build a summary dictionary and print it with json.dumps(..., sort_keys=True)
`
    },
    hints: [
      '`weather = json.loads(response_text)` gives you a dictionary. `weather["forecast"]` is a list of dictionaries, so `for day in weather["forecast"]:` gives you one day\'s dictionary at a time.',
      'To find the hottest, start a variable at the first day\'s high, then inside the loop replace it whenever `day["high"]` is bigger. `len(weather["forecast"])` counts the days.',
      'Inside an f-string that uses double quotes, use single quotes for keys: `f"{day[\'day\']}: high of {day[\'high\']}"`.'
    ],
    solution: {
      lang: 'python',
      src: `import json

response_text = '{"city": "Lagos", "temp_c": 31, "forecast": [{"day": "Mon", "high": 32}, {"day": "Tue", "high": 30}, {"day": "Wed", "high": 33}]}'

weather = json.loads(response_text)
print(f"{weather['city']} is {weather['temp_c']} degrees right now.")

hottest = weather["forecast"][0]["high"]
for day in weather["forecast"]:
    print(f"{day['day']}: high of {day['high']}")
    if day["high"] > hottest:
        hottest = day["high"]

summary = {"city": weather["city"], "hottest": hottest, "days": len(weather["forecast"])}
print(json.dumps(summary, sort_keys=True))`
    },
    solutionMd: `\`json.loads()\` turns the text into a dictionary whose \`"forecast"\` value is a list of dictionaries, so the loop reads one day at a time. \`hottest\` starts at the first day's high and is replaced whenever a bigger one appears. Finally, the summary dictionary is serialized back to JSON; \`sort_keys=True\` puts \`"city"\`, \`"days"\`, and \`"hottest"\` in alphabetical order, which is why \`"days"\` comes before \`"hottest"\` even though you wrote it last.`,
    output: `Lagos is 31 degrees right now.
Mon: high of 32
Tue: high of 30
Wed: high of 33
{"city": "Lagos", "days": 3, "hottest": 33}`
  },
  quiz: [
    {
      q: 'Which of these is valid JSON?',
      answer: 2,
      options: [
        ["{'name': 'Ada'}", 'No. JSON strings and names must use double quotes. Single quotes cause a JSONDecodeError.'],
        ['{"name": "Ada",}', 'No. The comma after the last pair is a trailing comma, which JSON does not allow.'],
        ['{"name": "Ada", "admin": true}', 'Yes. Double quotes everywhere, lowercase true, and no comma after the last pair.'],
        ['{"name": "Ada", "admin": True}', 'No. JSON spells it true in lowercase. True with a capital T is Python, not JSON.']
      ]
    },
    {
      q: 'You run `data = json.loads(\'{"pet": null}\')`. What is `data["pet"]`?',
      answer: 1,
      options: [
        ['The string "null"', 'No. null is a JSON keyword, not text in quotes, so Python does not turn it into a string.'],
        ['None', 'Yes. JSON null becomes Python None.'],
        ['0', 'No. null means "no value", which is different from the number zero.'],
        ['It raises an error', 'No. null is perfectly valid JSON.']
      ]
    },
    {
      q: 'What is the difference between `json.dumps()` and `json.dump()`?',
      answer: 0,
      options: [
        ['dumps returns a string; dump writes into an open file', 'Yes. The s stands for string. Use dump with a file opened in "w" mode.'],
        ['dumps reads JSON; dump writes JSON', 'No. Both write (serialize). Reading is loads and load.'],
        ['dump is the old name; dumps is the new one', 'No. Both are current and both are used; they differ in where the JSON text goes.'],
        ['There is no difference', 'No. json.dump() needs a file as its second argument; json.dumps() does not.']
      ]
    },
    {
      q: 'Why do most web APIs send their data as JSON?',
      answer: 3,
      options: [
        ['Because only Python can read it', 'No. The opposite: almost every language can read JSON. That is the point.'],
        ['Because it can store any Python object, including sets', 'No. JSON cannot store sets or your own classes; it has only a few simple types.'],
        ['Because it is a picture format that browsers display', 'No. JSON is plain text describing data, not an image or a web page.'],
        ['Because it is plain text that every language can parse, and it is readable and compact', 'Yes. A Python server and a JavaScript page can share data without knowing anything else about each other.']
      ]
    },
    {
      q: '`text = \'{"age": 36}\'` and then `print(text["age"])` crashes. Why?',
      answer: 1,
      options: [
        ['The JSON is invalid', 'No. {"age": 36} is valid JSON. The problem is in the Python.'],
        ['text is still a string, and strings are indexed by numbers, not names', 'Yes. Call json.loads(text) first to get a dictionary you can look up by key.'],
        ['"age" should be written without quotes', 'No. Keys in JSON and in Python dictionaries are strings, so the quotes are right.'],
        ['print() cannot show numbers', 'No. print() shows numbers fine. The crash happens before print() runs, at text["age"].']
      ]
    }
  ],
  recap: [
    'JSON is a **text format** for data that every programming language can read and write: the shared shipping label between programs.',
    'JSON rules: objects `{ }`, arrays `[ ]`, strings in **double quotes only**, numbers, `true`/`false`, `null`. No trailing commas, no comments.',
    'Object → `dict`, array → `list`, `true` → `True`, `null` → `None`.',
    '`json.loads()` parses JSON text into Python data; `json.dumps()` serializes Python data into JSON text (`indent=2` for readability, `sort_keys=True` for order).',
    '`json.load()` and `json.dump()` do the same with an open file: the easiest way to make a program remember things.',
    'APIs send JSON; JavaScript parses it with `response.json()`, and in Module 6 your Flask routes will send it.'
  ]
};
