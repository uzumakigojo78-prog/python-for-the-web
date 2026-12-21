/* Module 2, Lesson 7: Lists, tuples, dictionaries, and sets. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-7'] = {
  id: 'm2-7',
  minutes: 30,
  goal: [
    'store ordered items in a list and read or slice them using zero-based and negative indexes',
    'add, remove, count, and search items in a list with methods, len(), and in',
    'store labelled data in a dictionary, look up keys safely with .get(), and loop over .items()',
    'choose between lists, tuples, dictionaries, and sets for different jobs'
  ],
  analogy: {
    icon: '🛒',
    md: `Up to now, a [[variable]] has held one [[value]] at a time, like a single sticky note. Real programs deal with groups of things: all the items in a cart, all the prices on a menu, or every guest who checked in. Python gives you four collection types for different jobs:

- A **[[list]]** is a **numbered shopping list**. Items sit in order from top to bottom. You can cross one off, add a new one at the bottom, or swap item 0 from \`"milk"\` to \`"oat milk"\`.
- A **[[dictionary]]** is a **wall of labelled drawers**. Instead of remembering "tea is in slot 2", you pull open the drawer labelled \`"tea"\` and find its price inside.
- A **[[tuple]]** is a **sealed shipping label**, such as GPS coordinates \`(40.7, -74.0)\`. The order matters, and once printed you do not alter it.
- A **[[set]]** is a **bowl of unique name badges**. Drop \`"Ada"\` in twice and there is still only one \`"Ada"\` inside.`
  },
  explain: `All four collections hold multiple values in one variable, yet each one is built for a different kind of data.

### Lists: ordered and changeable

You create a [[list]] with square brackets \`[]\`, separating items with commas:

\`\`\`python
fruits = ["apple", "banana", "cherry", "date"]
\`\`\`

Every item has a numbered position called an **[[index]]**. Here is the detail that surprises almost every newcomer at first: **Python starts counting at \`0\`, not \`1\`**.

- \`fruits[0]\` is \`"apple"\` (the first item).
- \`fruits[1]\` is \`"banana"\` (the second item).
- \`fruits[3]\` is \`"date"\` (the fourth item).

Python also lets you count backwards from the end using **negative indexes**:

- \`fruits[-1]\` is always the **last** item (\`"date"\`).
- \`fruits[-2]\` is the **second-to-last** item (\`"cherry"\`).

### Slicing: grabbing a sub-list

You can copy part of a list using a **[[slice]]** with a colon inside the brackets: \`fruits[start:stop]\`. Python includes the \`start\` index and stops *before* the \`stop\` index:

\`\`\`python
fruits = ["apple", "banana", "cherry", "date"]
print(fruits[1:3])   # ['banana', 'cherry']
print(fruits[:2])    # ['apple', 'banana'] (from the start up to index 2)
print(fruits[2:])    # ['cherry', 'date']  (from index 2 to the end)
\`\`\`

Slicing never crashes if an index goes past the end, and it leaves the original list untouched.`,
  diagram: 'list-index',
  sections: [
    {
      h: 'Changing lists, counting, and searching',
      md: `Lists are **[[mutable]]**, which means you can change them after creating them. You can replace one slot by assigning to its index, or use built-in list **[[methods|method]]**, functions attached to a value with a dot (\`.\`):

\`\`\`python
tasks = ["buy milk", "email Sam"]
tasks[0] = "buy oat milk"     # replace item at index 0
tasks.append("walk dog")      # add to the end
tasks.remove("email Sam")     # remove the first matching item
print(len(tasks))             # 2 (how many items are in the list)
print("walk dog" in tasks)    # True
\`\`\`

- **\`tasks.append(item)\`** adds a new item at the end of the list.
- **\`tasks.remove(item)\`** removes the first item equal to \`item\` (and raises a \`ValueError\` if it is not there).
- **\`len(tasks)\`** returns the number of items in any collection.
- **\`item in tasks\`** gives \`True\` or \`False\` depending on whether \`item\` is present.

:::tip Negative indexes save you from counting
You do not need \`fruits[len(fruits) - 1]\` to reach the final item. Write \`fruits[-1]\`. It works on lists, tuples, and strings alike.
:::`
    },
    {
      h: 'Tuples: ordered collections that stay locked',
      md: `A **[[tuple]]** looks like a list, except it uses parentheses \`()\` instead of square brackets:

\`\`\`python
coords = (40.71, -74.01)
print(coords[0])     # 40.71
print(coords[-1])    # -74.01
\`\`\`

You can index, slice, check with \`in\`, and measure a tuple with \`len()\`, exactly like a list. The big difference is that a tuple is **[[immutable]]**: once created, you cannot append to it, remove items, or overwrite \`coords[0]\`.

Why would anyone want a collection they cannot change? Because some things belong together as a fixed package: a pair of coordinates, a date \`(2026, 5, 14)\`, or a colour \`(255, 120, 0)\`. Making it a tuple tells both Python and human readers: "this group should stay fixed; catch me if I try to edit it by accident."

:::note A one-item tuple needs a trailing comma
Parentheses are also used in math like \`(2 + 3)\`, so \`(42)\` is an integer, not a tuple. To make a tuple with one item, include a comma: \`single = (42,)\`.
:::`
    },
    {
      h: 'Dictionaries: labelled drawers for your data',
      md: `When order by number feels clumsy (imagine storing a price list where you have to remember that slot \`0\` is eggs and slot \`1\` is bread), reach for a **[[dictionary]]** (\`dict\`).

A dictionary stores **[[key-value pairs|key-value pair]]** inside curly braces \`{}\`. Each **[[key]]** is a unique label (usually a [[string]]), followed by a colon \`:\` and its stored value:

\`\`\`python
prices = {"eggs": 3, "milk": 2}
print(prices["eggs"])          # 3
prices["bread"] = 4            # add a new key-value pair
prices["milk"] = 3             # update an existing key
\`\`\`

### Safe lookups with .get()

Using square brackets \`prices["tea"]\` crashes with a \`KeyError\` if \`"tea"\` is not in the dictionary. When a key might be missing, use **\`.get()\`**:

\`\`\`python
tea_price = prices.get("tea", 0)   # returns 0 instead of crashing
\`\`\`

The second argument to \`.get(key, default)\` is the fallback value returned when the key is absent (if you omit it, \`.get()\` returns \`None\`).

### Looping through a dictionary with .items()

To visit every key and its value together in a \`for\` [[loop]], call **\`.items()\`**:

\`\`\`python
for item, price in prices.items():
    print(f"{item}: \${price}")
\`\`\`

On each [[iteration]], Python unpacks one \`(key, value)\` pair into \`item\` and \`price\`.

:::warn Square brackets vs .get()
Use \`prices[key]\` when the key *must* exist (you want Python to tell you loudly if it is missing). Use \`prices.get(key, fallback)\` when a missing key is normal and should produce a default value.
:::`
    },
    {
      h: 'Sets: unique items with no duplicates',
      md: `A **[[set]]** holds an unordered collection of unique values inside curly braces \`{}\` (without colons):

\`\`\`python
badges = {"Ada", "Sam", "Ada"}
print(badges)                 # {'Ada', 'Sam'} in any order: duplicate removed
badges.add("Lin")             # add an item
badges.discard("Sam")         # remove if present (no error if missing)
print("Ada" in badges)        # True, very fast lookup
\`\`\`

Two quirks to remember about sets:

1. **Sets have no fixed order and no indexes.** You cannot write \`badges[0]\` because a set has no slot \`0\`.
2. **An empty set is \`set()\`, not \`{}\`.** Python reserves empty \`{}\` for an empty dictionary.

Sets shine when you want to remove duplicates from a list (\`unique = set(names)\`) or quickly test whether an item is allowed (\`if role in {"admin", "editor"}:\`).`
    },
    {
      h: 'Comparing all four collections',
      md: `Here is a quick guide to picking the right collection when you start a new task:

| Collection | Example | Ordered? | Mutable? | Duplicates? | Best for |
|---|---|---|---|---|---|
| **List** | \`["a", "b"]\` | Yes (by index) | Yes | Yes | Ordered items you add, remove, or reorder |
| **Tuple** | \`(10, 20)\` | Yes (by index) | No (immutable) | Yes | Fixed records like coordinates or RGB colors |
| **Dictionary** | \`{"a": 1}\` | Yes (in the order you added them) | Yes | Keys: No | Looking up values by a meaningful label |
| **Set** | \`{"a", "b"}\` | No | Yes | No | Unique items and fast \`in\` membership checks |`
    }
  ],
  code: {
    lang: 'python',
    file: 'pantry.py',
    src: `shopping = ["eggs", "milk", "bread"]
shopping.append("apples")
first_item = shopping[0]
last_two = shopping[-2:]

prices = {"eggs": 3, "milk": 2}
prices["bread"] = 4
tea_price = prices.get("tea", 0)

box_size = (10, 20)
tags = {"food", "daily", "food"}

print("First:", first_item, "Last two:", last_two)
print("Has milk:", "milk" in shopping, "Tea:", tea_price)
for item, cost in prices.items():
    print(f"{item}: \${cost}")
print("Box:", box_size, "Unique tags:", len(tags))`,
    notes: {
      1: ['Creates a list named shopping with three strings.', 'Lists keep items in order so we can read or change them by position.'],
      2: ['Calls .append("apples") on shopping to add a fourth item at the end.', 'Lists are mutable, so .append() modifies the list in place.'],
      3: ['Reads index 0 of shopping and stores it in first_item.', 'Python counts from 0, so index 0 gives the first item ("eggs").'],
      4: ['Slices shopping from index -2 to the end and stores the result in last_two.', 'Negative index -2 counts two steps back from the end, giving ["bread", "apples"].'],
      6: ['Creates a dictionary mapping item names (keys) to prices (values).', 'Dictionaries let us look up a price by its label instead of a number.'],
      7: ['Adds a new key "bread" with value 4 to prices.', 'Assigning to a new key inserts a key-value pair into the dictionary.'],
      8: ['Calls prices.get("tea", 0) to look up "tea" with 0 as a fallback.', '"tea" is not in prices, so .get() safely returns 0 instead of raising a KeyError.'],
      10: ['Creates a tuple named box_size with width 10 and height 20.', 'Tuples are immutable, making them ideal for fixed pairs like dimensions.'],
      11: ['Creates a set named tags with "food" listed twice.', 'Sets automatically discard duplicates, leaving only {"food", "daily"}.'],
      13: ['Prints first_item and the two-item slice last_two.', 'Shows how indexing picks one item while slicing returns a new list.'],
      14: ['Checks whether "milk" is in shopping and prints tea_price.', 'The in operator checks membership and returns True or False.'],
      15: ['Starts a for loop unpacking each key and value from prices.items().', '.items() yields every (key, value) pair in the dictionary one by one.'],
      16: ['Formats and prints each item name beside its price.', 'Shows how looping over .items() lets you use both the key and the value.'],
      17: ['Prints the tuple box_size and the count of unique items in tags.', 'len(tags) returns 2 because the duplicate "food" was removed by the set.']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to watch Python build a list, a dictionary, a tuple, and a set, then loop through the dictionary entries one pair at a time.`,
  output: `First: eggs Last two: ['bread', 'apples']
Has milk: True Tea: 0
eggs: $3
milk: $2
bread: $4
Box: (10, 20) Unique tags: 2`,
  mistakes: [
    {
      title: 'IndexError: asking for a position that does not exist',
      md: 'A list with three items has indexes `0`, `1`, and `2`. Asking for `fruits[3]` tries to read a fourth slot that is not there.',
      code: {
        lang: 'python',
        src: `fruits = ["apple", "banana", "cherry"]
print(fruits[3])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(fruits[3])
          ~~~~~~^^^
IndexError: list index out of range`,
      fix: `Remember that the last index of a list is \`len(fruits) - 1\`, or use \`fruits[-1]\` to grab the final item without counting.`,
      fixed: {
        lang: 'python',
        src: `fruits = ["apple", "banana", "cherry"]
print(fruits[-1])`
      }
    },
    {
      title: 'KeyError: looking up a missing dictionary key with []',
      md: 'Using `prices["tea"]` tells Python you are certain `"tea"` is a key in `prices`. When it is missing, Python stops with a `KeyError`.',
      code: {
        lang: 'python',
        src: `prices = {"eggs": 3, "milk": 2}
print(prices["tea"])`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(prices["tea"])
          ~~~~~~^^^^^^^
KeyError: 'tea'`,
      fix: `Use \`.get("tea", 0)\` when a key might not be present so Python returns your default value instead of crashing.`,
      fixed: {
        lang: 'python',
        src: `prices = {"eggs": 3, "milk": 2}
print(prices.get("tea", 0))`
      }
    },
    {
      title: 'TypeError: trying to modify a tuple',
      md: 'Tuples are [[immutable]]: once created with parentheses, Python refuses to let you overwrite one of their slots.',
      code: {
        lang: 'python',
        src: `point = (10, 20)
point[0] = 99`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    point[0] = 99
    ~~~~~^^^
TypeError: 'tuple' object does not support item assignment`,
      fix: `If you need to update items later, use a [[list]] with square brackets \`[10, 20]\` instead of a tuple.`,
      fixed: {
        lang: 'python',
        src: `point = [10, 20]
point[0] = 99
print(point)`
      }
    }
  ],
  project: {
    title: 'Terminal to-do list',
    md: `Now let's combine a [[list]], a \`while\` [[loop]], and \`input()\` into a practical interactive app: a to-do list in the terminal.

### Plan: features first

Before writing code, list what the app should do for the person using it:

1. Show a prompt asking for a command: \`add\`, \`show\`, \`done\`, or \`quit\`.
2. **\`add\`**: ask for a task name and append it to the list.
3. **\`show\`**: display every task with a human-friendly number starting at \`1\` (or say the list is empty).
4. **\`done\`**: ask for the task number, check that it is in the list's range, and remove that task. (Typing a word instead of a number still crashes the program; lesson 2.10 shows how to handle that.)
5. **\`quit\`**: print a goodbye message and stop the loop.

### How it works

The program keeps all tasks inside one list called \`tasks\`. A \`while True:\` loop repeatedly asks for a command using \`input()\`, normalizes it with \`.strip().lower()\`, and uses \`if / elif / else\` to run the matching action. Inside \`done\`, notice how we subtract \`1\` from the number the user types (\`num - 1\`): humans number lists from \`1\`, while Python indexes lists from \`0\`.`,
    code: {
      lang: 'python',
      file: 'todo.py',
      src: `tasks = []

while True:
    cmd = input("Command (add/show/done/quit): ").strip().lower()
    if cmd == "add":
        task = input("New task: ").strip()
        if task:
            tasks.append(task)
            print(f"Added: {task}")
    elif cmd == "show":
        if not tasks:
            print("No tasks yet.")
        else:
            for pos, task in enumerate(tasks, start=1):
                print(f"{pos}. {task}")
    elif cmd == "done":
        num = int(input("Task number finished: "))
        if 1 <= num <= len(tasks):
            removed = tasks.pop(num - 1)
            print(f"Completed: {removed}")
        else:
            print("That task number does not exist.")
    elif cmd == "quit":
        print("Goodbye!")
        break
    else:
        print("Unknown command. Try add, show, done, or quit.")`,
      notes: {
        1: ['Starts with an empty list named tasks.', 'Gives the to-do app a place to store tasks as the user adds them.'],
        3: ['Starts a loop that keeps running until break is reached.', 'Keeps the menu returning after each command until the user chooses quit.'],
        4: ['Reads a command from the user, strips outer spaces, and converts it to lowercase.', 'Makes "ADD", " add ", and "add" all behave the same way.'],
        5: ['Checks whether the user typed "add".', 'Branches into the code that adds a new task.'],
        6: ['Asks the user for the task description and trims whitespace.', 'Captures the text to store in the tasks list.'],
        7: ['Checks that the task string is not empty.', 'Prevents blank lines from cluttering the to-do list.'],
        8: ['Appends the new task to the end of tasks.', 'Saves the task inside the list so later commands can see it.'],
        9: ['Prints confirmation showing the task that was added.', 'Gives immediate feedback to the user.'],
        10: ['Checks whether the user typed "show".', 'Branches into the code that lists all current tasks.'],
        11: ['Checks if tasks is empty (an empty list counts as False).', 'Lets us print a friendly message when there is nothing to show yet.'],
        12: ['Prints "No tasks yet." when the list is empty.', 'Avoids printing nothing at all, which could look broken.'],
        13: ['Runs when tasks has at least one item.', 'Handles the non-empty case cleanly.'],
        14: ['Loops over tasks with enumerate(..., start=1) to pair each task with 1, 2, 3...', 'Displays 1-based numbers for humans while keeping 0-based indexing in Python.'],
        15: ['Prints each task number followed by the task text.', 'Shows the user a clear numbered list.'],
        16: ['Checks whether the user typed "done".', 'Branches into the code that marks a task complete and removes it.'],
        17: ['Asks for a task number and converts it to an integer with int().', 'We need a number so we can calculate the list index.'],
        18: ['Checks that num is between 1 and the length of tasks.', 'Guards against an IndexError if the user enters 0 or a number too high.'],
        19: ['Calls tasks.pop(num - 1) to remove and return the task at that 0-based index.', 'Subtracts 1 because user position 1 lives at Python index 0.'],
        20: ['Prints the task that was completed and removed.', 'Confirms the right item was crossed off.'],
        21: ['Runs when the entered number is out of range.', 'Handles mistakes politely without crashing.'],
        22: ['Prints an error hint when the number does not match any task.', 'Tells the user why nothing was removed.'],
        23: ['Checks whether the user typed "quit".', 'Gives the user a clean way to exit the menu loop.'],
        24: ['Prints a friendly goodbye message.', 'Signals that the program is ending intentionally.'],
        25: ['Exits the while True loop with break.', 'Stops the program cleanly instead of looping forever.'],
        26: ['Catches any command other than add, show, done, or quit.', 'Prevents typos from failing silently.'],
        27: ['Prints a helpful reminder of the four valid commands.', 'Guides the user back onto the happy path.']
      },
      stdin: ['add', 'Buy oat milk', 'add', 'Walk the dog', 'show', 'done', '1', 'show', 'quit'],
      run: true
    },
    output: `Command (add/show/done/quit): add
New task: Buy oat milk
Added: Buy oat milk
Command (add/show/done/quit): add
New task: Walk the dog
Added: Walk the dog
Command (add/show/done/quit): show
1. Buy oat milk
2. Walk the dog
Command (add/show/done/quit): done
Task number finished: 1
Completed: Buy oat milk
Command (add/show/done/quit): show
1. Walk the dog
Command (add/show/done/quit): quit
Goodbye!`
  },
  exercise: {
    md: `Build a small **movie tag summary** from a list of movie genres that contains duplicates:

1. Start with \`genres = ["sci-fi", "comedy", "sci-fi", "drama", "comedy"]\`.
2. Create a list \`first_two\` containing the first two entries using a [[slice]].
3. Create a dictionary \`ratings\` with \`"sci-fi": 5\` and \`"comedy": 4\`. Add \`"drama": 5\`, then safely look up \`"horror"\` with \`.get()\` using \`0\` as the fallback and store it in \`horror_rating\`.
4. Use a [[set]] to find how many **unique** genres exist in \`genres\`, and print the count alongside \`first_two\` and \`horror_rating\`.`,
    starter: {
      lang: 'python',
      src: `genres = ["sci-fi", "comedy", "sci-fi", "drama", "comedy"]
# 1. Slice the first two items into first_two

# 2. Build the ratings dictionary, add "drama", and look up "horror" with .get()

# 3. Use set() and len() to count unique genres, then print the results
`,
      stdin: []
    },
    hints: [
      'A slice from the beginning up to index 2 is written genres[:2].',
      'Add a key to a dictionary with ratings["drama"] = 5, and look up a missing key safely with ratings.get("horror", 0).',
      'Pass genres into set(genres) to remove duplicates, then wrap that in len(set(genres)) to count them.'
    ],
    solution: {
      lang: 'python',
      src: `genres = ["sci-fi", "comedy", "sci-fi", "drama", "comedy"]
first_two = genres[:2]

ratings = {"sci-fi": 5, "comedy": 4}
ratings["drama"] = 5
horror_rating = ratings.get("horror", 0)

unique_count = len(set(genres))
print("First two:", first_two)
print("Horror rating:", horror_rating)
print("Unique genres:", unique_count)`,
      stdin: []
    },
    solutionMd: `Slicing with \`genres[:2]\` grabs indexes \`0\` and \`1\`, \`.get("horror", 0)\` avoids a \`KeyError\`, and \`len(set(genres))\` turns the list into a set so duplicates vanish before counting.`,
    output: `First two: ['sci-fi', 'comedy']
Horror rating: 0
Unique genres: 3`
  },
  quiz: [
    {
      q: 'Given `colors = ["red", "green", "blue", "gold"]`, what does `colors[-2]` evaluate to?',
      answer: 2,
      options: [
        ['"red"', 'No. Positive index 0 is "red"; negative indexes count from the right end.'],
        ['"green"', 'No. "green" is at index 1 (or -3 from the end).'],
        ['"blue"', 'Yes! -1 is the last item ("gold"), so -2 is the second-to-last item ("blue").']
      ]
    },
    {
      q: 'You have a dictionary `stock = {"apples": 4}` and want to check `"pears"` without crashing if `"pears"` is missing. Which expression should you use?',
      answer: 1,
      options: [
        ['stock["pears"]', 'No. Square brackets raise a KeyError when the key is missing.'],
        ['stock.get("pears", 0)', 'Yes! .get() returns the default value (0) instead of raising a KeyError when the key is absent.'],
        ['stock.append("pears")', 'No. Dictionaries do not have an .append() method; that belongs to lists.']
      ]
    },
    {
      q: 'Which collection keeps items in order AND cannot be changed after it is created?',
      answer: 0,
      options: [
        ['A tuple', 'Yes! Tuples are ordered (indexed from 0) and immutable, meaning their items cannot be modified after creation.'],
        ['A list', 'No. Lists are ordered, yet they are mutable: you can change, append, and remove items.'],
        ['A set', 'No. Sets are mutable and unordered, and they remove duplicates.']
      ]
    },
    {
      q: 'What does `len(set(["cat", "dog", "cat", "bird", "dog"]))` return?',
      answer: 1,
      options: [
        ['5', 'No. Passing the list to set() removes the repeated "cat" and "dog".'],
        ['3', 'Yes! The set holds only the three unique strings {"cat", "dog", "bird"}, so len() returns 3.'],
        ['2', 'No. Only duplicates are removed; one copy of each unique string stays.']
      ]
    }
  ],
  recap: [
    'Lists ([]) are ordered and mutable; Python counts positions from index 0, and negative indexes like -1 count backwards from the end.',
    'Slicing (items[start:stop]) copies a sub-list, while .append(), .remove(), len(), and in let you update, measure, and search lists.',
    'Dictionaries ({key: value}) look up data by label; use .get(key, default) for safe lookups and .items() to loop through keys and values.',
    'Tuples (()) are ordered and immutable for fixed data, while sets ({item}) are unordered collections that automatically remove duplicates.'
  ]
};
