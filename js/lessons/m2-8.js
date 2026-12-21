/* Module 2, Lesson 8: Functions: parameters, return values, scope. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-8'] = {
  id: 'm2-8',
  minutes: 25,
  goal: [
    'define reusable functions with def and call them with arguments',
    'tell the difference between a parameter and an argument, and set default parameters',
    'explain why return sends a value back to your code while print() only displays text',
    'predict where variables live using scope rules'
  ],
  analogy: {
    icon: '🍳',
    md: `Think of a **[[function]]** like a **recipe card** taped inside a kitchen cupboard.

Writing the recipe on a card does not cook dinner. It only writes down the name of the dish and the steps to make it once ingredients arrive. That is what \`def\` does in Python: it saves the recipe for later.

When you actually **[[call]]** the function by writing its name with parentheses, \`make_soup("tomato")\`. The chef steps up to the counter, takes your ingredient (the **[[argument]]**), follows the steps using private mixing bowls on that counter (its own **[[scope]]**), and slides the finished bowl of soup back out through the serving window (the **[[return value]]**).`
  },
  explain: `As programs grow longer than ten lines, copying and pasting the same math or formatting logic gets messy fast. A **[[function]]** lets you package a job once, give it a clear name, and reuse it anywhere.

### Defining vs calling a function

You create a function with the \`def\` keyword, a name, parentheses, and a colon \`:\`. Every line inside the function is [[indented|indentation]] by four spaces:

\`\`\`python
def area(width, height):
    return width * height
\`\`\`

Two important things happen here:

1. **Defining does not run the code.** Python reads \`def area(...):\` and remembers the recipe, without multiplying anything yet.
2. **Calling runs the code.** Writing \`result = area(3, 4)\` jumps into \`area\`, sets \`width = 3\` and \`height = 4\`, multiplies them, and sends \`12\` back into \`result\`.

### Parameters vs arguments

People often mix up these two words, yet the split is tidy:

- A **[[parameter]]** is the variable name listed inside the parentheses of \`def\`: \`width\` and \`height\` are parameters.
- An **[[argument]]** is the actual value you hand in when you call the function: \`3\` and \`4\` are arguments.`,
  diagram: 'function-call',
  sections: [
    {
      h: 'Default parameters: helpful fallback values',
      md: `Sometimes an argument stays the same most of the time, such as a standard 10% tax rate or a default greeting. You can give any [[parameter]] a fallback value right in the \`def\` line. That is called a **[[default parameter]]**:

\`\`\`python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"))               # Hello, Ada!
print(greet("Ada", "Welcome"))    # Welcome, Ada!
\`\`\`

If the caller leaves out the second argument, Python fills in \`"Hello"\`. If the caller supplies \`"Welcome"\`, that value wins.

One rule to keep in mind: **parameters with defaults must come after parameters without defaults**. Writing \`def greet(greeting="Hello", name):\` causes a \`SyntaxError\`, because Python would not know which parameter a single argument belongs to.

:::tip Keyword arguments make calls easier to read
You can also pass arguments by name, such as \`greet(name="Sam", greeting="Hi")\`. Naming arguments is especially helpful when a function has two or three default parameters and you want to override only one of them.
:::`
    },
    {
      h: 'return vs print(): the difference that trips up everyone once',
      md: `New Python learners often put \`print()\` at the end of a function when they actually meant \`return\`. Look closely at the difference:

- **\`print()\`** writes text onto the screen for a human to read. It gives **nothing** back to the rest of your Python code (technically, it returns \`None\`).
- **\`return\`** hands a **[[return value]]** back to the line that called the function, so you can store it in a variable, do more math with it, or pass it into another function.

Compare these two functions:

\`\`\`python
def double_bad(n):
    print(n * 2)      # shows 10 on screen, hands back None

def double_good(n):
    return n * 2      # hands back 10 so your code can use it
\`\`\`

If you try \`total = double_bad(5) + 1\`, Python crashes with a \`TypeError\`, because \`double_bad(5)\` gave back \`None\`, and you cannot add \`None + 1\`. With \`double_good(5) + 1\`, Python evaluates \`10 + 1\` and gets \`11\`.

Also note: as soon as Python hits a \`return\` statement, **the function finishes immediately** and jumps back to the caller. Any lines indented below \`return\` in the same branch will not run.`
    },
    {
      h: 'Scope: variables inside a function stay private',
      md: `Every variable created inside a function (including its parameters) is a **[[local variable]]**. Its **[[scope]]**, the part of the program where that name can be seen, is strictly inside that function.

\`\`\`python
def make_badge(name):
    label = f"Guest: {name}"   # label lives ONLY inside make_badge
    return label

badge = make_badge("Sam")
print(badge)    # Guest: Sam
# print(label)  # NameError! "label" disappeared when make_badge finished
\`\`\`

Once \`make_badge\` returns, \`label\` and \`name\` are cleaned up. If you try to read \`label\` outside the function, Python raises a \`NameError\`.

Even if a variable outside has the same name, creating \`total = 0\` inside a function creates a separate local variable on that function's private counter. It leaves the outer variable untouched.

:::why Why does Python hide variables inside functions?
Imagine a program with twenty functions. If every function shared the same \`total\` or \`count\` box, calling one helper function could silently overwrite a variable that another part of your program was still using. Local scope keeps each function self-contained and safe to reuse.
:::`
    }
  ],
  code: {
    lang: 'python',
    file: 'cafe_calc.py',
    src: `def line_total(price, qty=1):
    subtotal = price * qty
    return subtotal

def add_tax(amount, rate=0.10):
    tax = amount * rate
    return round(amount + tax, 2)

tea = line_total(3.50, 2)
muffin = line_total(4.00)
order_subtotal = tea + muffin
final_bill = add_tax(order_subtotal)

print("Tea:", tea, "Muffin:", muffin)
print("With 10% tax:", final_bill)`,
    notes: {
      1: ['Defines line_total with a required parameter price and a default parameter qty=1.', 'Sets up a reusable recipe for multiplying item price by quantity.'],
      2: ['Multiplies price by qty and stores the answer in local variable subtotal.', 'subtotal exists only inside line_total while this call runs.'],
      3: ['Returns subtotal back to whichever line called line_total().', 'Hands the computed number back so the main program can add items together.'],
      5: ['Defines add_tax with a required parameter amount and default rate=0.10.', 'Uses a 10% tax rate automatically unless the caller specifies another rate.'],
      6: ['Computes tax as a local variable inside add_tax.', 'Keeps the tax calculation cleanly separated inside its own function.'],
      7: ['Adds amount + tax, rounds to 2 decimal places, and returns the result.', 'Rounding prevents awkward floating-point tails like 12.100000000000001.'],
      9: ['Calls line_total(3.50, 2) and stores the returned 7.0 in tea.', 'Passes both price and qty arguments, overriding the default qty=1.'],
      10: ['Calls line_total(4.00) with one argument and stores 4.0 in muffin.', 'Because qty is omitted, Python automatically uses the default qty=1.'],
      11: ['Adds the two returned numbers (7.0 + 4.0) into order_subtotal.', 'Works because line_total used return instead of print().'],
      12: ['Passes order_subtotal into add_tax() and stores 12.1 in final_bill.', 'Uses the default 0.10 rate and captures the returned total.'],
      14: ['Prints the tea and muffin subtotals on one line.', 'Shows the values returned by our first two function calls.'],
      15: ['Prints the final bill including tax.', 'Displays the result returned by add_tax().']
    },
    run: true,
    trace: true
  },
  walkthrough: `Press **Next step** to watch Python skip over the \`def\` recipes first, jump into each function when called, create local variables that vanish on \`return\`, and build the final bill.`,
  output: `Tea: 7.0 Muffin: 4.0
With 10% tax: 12.1`,
  mistakes: [
    {
      title: 'NameError: reading a local variable outside its function',
      md: 'Variables made inside a function belong to that function\'s [[scope]] and disappear as soon as the function ends.',
      code: {
        lang: 'python',
        src: `def compute_bonus(sales):
    bonus = sales * 0.1
    return bonus

total_bonus = compute_bonus(200)
print(bonus)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(bonus)
          ^^^^^
NameError: name 'bonus' is not defined`,
      fix: `Print the variable that received the [[return value]] (\`total_bonus\`), not the local variable name \`bonus\`.`,
      fixed: {
        lang: 'python',
        src: `def compute_bonus(sales):
    bonus = sales * 0.1
    return bonus

total_bonus = compute_bonus(200)
print(total_bonus)`
      }
    },
    {
      title: 'TypeError: forgetting return (getting None instead of a number)',
      md: 'If your function calls `print()` instead of `return`, Python hands back `None`. Trying to do math with `None` crashes on the next line.',
      code: {
        lang: 'python',
        src: `def add(a, b):
    print(a + b)

result = add(3, 4)
print(result + 10)`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 5, in <module>
    print(result + 10)
          ~~~~~~~^~~~
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'`,
      fix: `Replace \`print(a + b)\` with \`return a + b\` inside the function, and print \`result\` outside.`,
      fixed: {
        lang: 'python',
        src: `def add(a, b):
    return a + b

result = add(3, 4)
print(result + 10)`
      }
    },
    {
      title: 'TypeError: missing a required argument',
      md: 'When a parameter has no default value, you must supply an argument for it every time you call the function.',
      code: {
        lang: 'python',
        src: `def rectangle_area(width, height):
    return width * height

print(rectangle_area(5))`
      },
      error: `Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(rectangle_area(5))
          ~~~~~~~~~~~~~~^^^
TypeError: rectangle_area() missing 1 required positional argument: 'height'`,
      fix: `Either pass both arguments (\`rectangle_area(5, 4)\`) or give \`height\` a [[default parameter]] like \`height=1\`.`,
      fixed: {
        lang: 'python',
        src: `def rectangle_area(width, height):
    return width * height

print(rectangle_area(5, 4))`
      }
    }
  ],
  project: {
    title: 'Bill splitter with tip',
    md: `Real programs rarely dump all their math into one big block. Instead, they split the job into small, focused functions where each function does one clear thing. Let's build a restaurant bill splitter out of small functions.

### Plan: features first

1. Ask the user for three numbers: the bill subtotal, the tip percentage, and the number of people sharing the bill.
2. Calculate the tip amount and the grand total (bill plus tip).
3. Divide the grand total evenly by the number of people.
4. Print a clean, rounded summary showing tip, total, and each person's share.

### How it works

We break the program into three tiny functions:

- **\`calculate_tip(bill, tip_percent=15)\`**: computes and returns the tip amount.
- **\`split_total(total, people)\`**: divides the total by \`people\` and returns the per-person amount rounded to 2 decimal places (guarding against \`people < 1\`).
- **\`print_receipt(bill, tip_percent, people)\`**: coordinates the other two functions and prints the formatted receipt.

Notice how easy each piece is to read on its own: \`calculate_tip\` does not worry about \`input()\`, and \`split_total\` does not worry about tip math.`,
    code: {
      lang: 'python',
      file: 'bill_splitter.py',
      src: `def calculate_tip(bill, tip_percent=15):
    return round(bill * (tip_percent / 100), 2)

def split_total(total, people):
    if people < 1:
        people = 1
    return round(total / people, 2)

def print_receipt(bill, tip_percent, people):
    tip = calculate_tip(bill, tip_percent)
    grand_total = round(bill + tip, 2)
    each = split_total(grand_total, people)
    print(f"Bill:  \${bill:.2f}")
    print(f"Tip ({tip_percent}%): \${tip:.2f}")
    print(f"Total: \${grand_total:.2f}")
    print(f"Each person pays: \${each:.2f}")

bill_input = float(input("Bill amount: $"))
tip_input = int(input("Tip percent (e.g. 15): "))
people_input = int(input("Number of people: "))

print_receipt(bill_input, tip_input, people_input)`,
      notes: {
        1: ['Defines calculate_tip with bill and a default tip_percent=15.', 'Separates tip math into its own small, testable function.'],
        2: ['Multiplies bill by tip_percent / 100, rounds to cents, and returns it.', 'Returns a clean float instead of printing directly.'],
        4: ['Defines split_total taking total and people.', 'Keeps the division logic in one dedicated place.'],
        5: ['Checks if people is less than 1.', 'Prevents a ZeroDivisionError if someone accidentally enters 0.'],
        6: ['Falls back to 1 person when people < 1.', 'Keeps the program safe on edge-case input.'],
        7: ['Divides total by people, rounds to 2 decimal places, and returns it.', 'Hands back the per-person share for the receipt.'],
        9: ['Defines print_receipt to coordinate the calculations and display.', 'Calls the two helper functions and formats all four receipt lines.'],
        10: ['Calls calculate_tip() and stores the return value in local variable tip.', 'Reuses calculate_tip instead of repeating percentage math.'],
        11: ['Adds bill and tip into grand_total, rounded to 2 decimals.', 'Gives the full amount before splitting.'],
        12: ['Calls split_total() to find what each person owes.', 'Shows how one function can call another function.'],
        13: ['Prints the original bill formatted to two decimal places (:.2f).', 'Always shows trailing zeros like $84.00.'],
        14: ['Prints the tip percentage and dollar tip amount.', 'Lets everyone see how much tip was added.'],
        15: ['Prints the grand total.', 'Summarizes bill plus tip before splitting.'],
        16: ['Prints each person\'s final share.', 'Answers the main question the user ran the app for.'],
        18: ['Asks for the bill amount and converts it to a float.', 'Allows decimal amounts such as 84.50.'],
        19: ['Asks for the tip percentage and converts it to an integer.', 'Turns text from input() into a number for math.'],
        20: ['Asks how many people are splitting and converts to an integer.', 'Prepares the count for split_total().'],
        22: ['Calls print_receipt() with the three user inputs.', 'Kicks off the whole calculation and prints the receipt.']
      },
      stdin: ['84.00', '18', '4'],
      run: true
    },
    output: `Bill amount: $84.00
Tip percent (e.g. 15): 18
Number of people: 4
Bill:  $84.00
Tip (18%): $15.12
Total: $99.12
Each person pays: $24.78`
  },
  exercise: {
    md: `Write two small functions for an online bookshop checkout:

1. Define \`apply_discount(price, percent=10)\` that calculates the discounted price (\`price * (1 - percent / 100)\`), rounds it to 2 decimal places with \`round(..., 2)\`, and **returns** it.
2. Define \`order_total(price, qty=1, percent=10)\` that calls \`apply_discount(price, percent)\`, multiplies the result by \`qty\`, rounds to 2 decimals, and **returns** it.
3. Print \`order_total(20.0)\` (uses both defaults: 1 book, 10% off) and \`order_total(20.0, 3, 25)\` (3 books, 25% off).`,
    starter: {
      lang: 'python',
      src: `# 1. Define apply_discount(price, percent=10)

# 2. Define order_total(price, qty=1, percent=10)

# 3. Call order_total twice and print both results
`,
      stdin: []
    },
    hints: [
      'Inside apply_discount, compute price * (1 - percent / 100) and return round(..., 2).',
      'Inside order_total, call unit_price = apply_discount(price, percent), then return round(unit_price * qty, 2).',
      'Make sure both functions use return (not print) so order_total can multiply the returned number.'
    ],
    solution: {
      lang: 'python',
      src: `def apply_discount(price, percent=10):
    discounted = price * (1 - percent / 100)
    return round(discounted, 2)

def order_total(price, qty=1, percent=10):
    unit_price = apply_discount(price, percent)
    return round(unit_price * qty, 2)

print("Default order:", order_total(20.0))
print("Bulk order:", order_total(20.0, 3, 25))`,
      stdin: []
    },
    solutionMd: `\`apply_discount\` handles one book using a default \`percent=10\`. \`order_total\` calls \`apply_discount\` first, multiplies by \`qty\`, and returns the final rounded price.`,
    output: `Default order: 18.0
Bulk order: 45.0`
  },
  quiz: [
    {
      q: 'In `def greet(name):`, what is `name`, and what is `"Ada"` in `greet("Ada")`?',
      answer: 0,
      options: [
        ['name is a parameter; "Ada" is an argument', 'Yes! A parameter is the placeholder name in def; an argument is the real value passed when calling the function.'],
        ['name is an argument; "Ada" is a parameter', 'No. Those two terms are swapped: parameters appear in def, arguments appear in the call.'],
        ['Both are return values', 'No. A return value is what comes back out from a return statement, not what goes in.']
      ]
    },
    {
      q: 'What happens if you write `def double(n): print(n * 2)` without a `return` statement and then run `x = double(5)`?',
      answer: 2,
      options: [
        ['x holds 10', 'No. print() displays 10 on screen, yet it does not send 10 back to x.'],
        ['Python raises a SyntaxError', 'No. A function without return is valid Python: it automatically returns None.'],
        ['10 is printed, and x holds None', 'Yes! Without return, Python hands back None, so storing the call in x gives None.']
      ]
    },
    {
      q: 'What happens when you try to print a variable created inside a function from outside that function?',
      answer: 1,
      options: [
        ['Python prints its last value', 'No. Local variables are cleaned up as soon as the function finishes.'],
        ['Python raises a NameError because the variable is out of scope', 'Yes! Variables created inside a function are local to that function and do not exist outside it.'],
        ['Python turns it into a global variable', 'No. Python keeps function variables local unless you explicitly return a value and save it outside.']
      ]
    },
    {
      q: 'Given `def power(base, exp=2): return base ** exp`, what does `power(5)` return?',
      answer: 1,
      options: [
        ['5', 'No. exp defaults to 2, so Python computes 5 ** 2.'],
        ['25', 'Yes! Because exp was omitted, Python uses the default parameter exp=2 and returns 5 ** 2 = 25.'],
        ['TypeError: missing argument exp', 'No. Giving exp=2 in def makes exp optional when calling the function.']
      ]
    }
  ],
  recap: [
    'Use def to define a reusable function; defining a function saves the recipe, and calling it with () runs it.',
    'Parameters are the variable names in def; arguments are the values you pass in. Default parameters (like rate=0.10) provide fallbacks when an argument is omitted.',
    'Use return to send a value back to the caller so your program can keep working with it; print() only shows text and returns None.',
    'Variables created inside a function have local scope and exist only while that function is running.'
  ]
};
