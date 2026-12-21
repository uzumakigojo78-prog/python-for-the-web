/* Module 2, lesson 12: Classes and objects. */
window.LESSONS = window.LESSONS || {};

window.LESSONS['m2-12'] = {
  id: 'm2-12',
  minutes: 35,
  goal: [
    'explain what a class, an object, and an instance are',
    'write a class with __init__, attributes, methods, and self',
    'create objects and read their attributes and call their methods with a dot',
    'use __str__ to give objects a friendly description, and build a child class that inherits from a parent'
  ],
  analogy: {
    icon: '🍪',
    md: `Think of a cookie cutter and a tray of cookies. The cookie cutter is the [[class|class]]: a shape that describes every cookie it can make. It is not a cookie itself. Each cookie pressed from it is an [[object|object]], also called an [[instance|instance]].

One cutter can make dozens of cookies, and each cookie has its own name iced on top and its own number of chocolate chips. Decorating one cookie does not change the cutter, and it does not change the other cookies.

That is exactly how classes and objects work in Python. The class is the description; each object is one real thing made from it, with its own data.`
  },
  explain: `Until now you have kept data in [[variables|variable]], [[lists|list]], and [[dictionaries|dictionary]], and actions in [[functions|function]]. That works for small programs. But a bank account has data (an owner and a balance) and actions (deposit and withdraw) that belong together. Passing the same dictionary from function to function gets messy quickly.

A **class** lets you design your own kind of [[data type]] that bundles data and actions in one place. Writing programs around classes and objects is called [[object-oriented programming|oop]] (OOP), a common way to organize larger programs.

### Defining a class

Here is a tiny class that counts clicks. We will take it apart line by line:

\`\`\`python
class Counter:
    def __init__(self):
        self.count = 0

    def click(self):
        self.count = self.count + 1
        return self.count

a = Counter()
b = Counter()
print(a.click(), a.click(), b.click())
\`\`\`

- \`class Counter:\` starts the definition of a class named \`Counter\`. Class names usually begin with a capital letter, ordinary variables with a lowercase letter, which helps readers tell blueprints from objects.
- \`def __init__(self):\` defines a special [[method]] called the [[constructor|constructor]]. Python runs it automatically every time a new \`Counter\` is created. The two underscores on each side mark a special built-in name.
- \`self\` is the first [[parameter]] of every method in a class. It means **this particular object**. Inside \`__init__\`, \`self\` is the brand-new object being set up.
- \`self.count = 0\` creates an [[attribute|attribute]] named \`count\` on that object and gives it the [[value]] \`0\`. An attribute is a variable that lives on an object.
- \`def click(self):\` is an ordinary method. It adds 1 to this object's \`count\` and returns the new total.
- \`a = Counter()\` and \`b = Counter()\` create two separate objects, each with its own \`count\` starting at \`0\`.

The output is \`1 2 1\`: clicking \`a\` twice changes only \`a\`, because every instance keeps its own attributes.

### Creating objects and reaching inside them

Writing a class name followed by parentheses, like \`Counter()\`, creates a new object, runs \`__init__\` automatically, and returns an [[instance]] of that class.

You reach an object's data with a dot: \`a.count\` reads the attribute. You call one of its methods the same way: \`a.click()\`. When you call a method, Python automatically hands the object in as \`self\`. That is why you write \`a.click()\` with no argument between the parentheses, even though the definition says \`def click(self):\`.

:::why Why does self need to be written in the definition?
When you write \`a.click()\`, Python turns it into \`Counter.click(a)\` behind the scenes. The method needs a name for that hidden first argument so it can read and change the object's own attributes; by convention the name is \`self\`, and every method lists it first.
:::

### __str__: a friendly description

If you print an object without any special setup, Python shows something like \`<__main__.Counter object at 0x000001...>\`, which is rarely what you want a user to see.

If your class defines a method named \`__str__(self)\`, Python calls it whenever it needs to turn the object into text, including inside \`print()\` and f-strings. The method must return a [[string]]:

\`\`\`python
class Cup:
    def __init__(self, size):
        self.size = size

    def __str__(self):
        return f"A {self.size} cup"

mug = Cup("large")
print(mug)
print(str(mug))
\`\`\`

Both print lines show \`A large cup\`. Returning a number from \`__str__\` raises a TypeError, so always return text, usually an f-string built from \`self\`'s attributes.

### Inheritance: a family of classes

Suppose you have a \`Dog\` class and now need a \`Puppy\` class. A puppy is a kind of dog: it has a name and an age and can do everything a dog can do, plus some things differently.

\`class Puppy(Dog):\` declares a **child class** that inherits everything from its **parent class** \`Dog\`. This idea is called [[inheritance]]. The child gets all the parent's attributes and methods without copying a line. If the child defines a method with the same name as the parent's, the child's version wins; programmers say the child **overrides** it.

The main example puts all of these ideas in one file so you can watch inheritance work in the visualizer.`,
  diagram: 'class-objects',
  sections: [
    {
      h: 'Anatomy of a class',
      md: `Every class you write is built from the same small set of parts. Use this table as a map while reading the code.

| Part | Plain meaning | Example |
|---|---|---|
| \`class\` | Starts a blueprint with a capitalized name | \`class Dog:\` |
| \`__init__\` | The constructor: sets up a new object | \`def __init__(self, name):\` |
| \`self\` | The one object this method is working on | \`self.name = name\` |
| attribute | Data stored on a particular object | \`rex.name\`, \`rex.age\` |
| method | A function that belongs to a class | \`rex.speak()\` |
| \`__str__\` | Text Python shows when you print the object | \`return f"{self.name}"\` |

Notice the difference between a parameter and an attribute. In \`def __init__(self, name):\`, \`name\` disappears when \`__init__\` finishes. In \`self.name = name\`, \`self.name\` is stored on the object and remains available later as \`rex.name\`.`
    },
    {
      h: 'Blueprint versus object, side by side',
      md: `Keep this comparison between a class and its objects in mind:

| Question | Class | Object (instance) |
|---|---|---|
| What is it? | The blueprint or cookie cutter | One real thing made from the blueprint |
| How many exist? | One definition in your code | As many as you create, each with its own attributes |
| How do you use it? | Name it in \`class Dog:\` | Create it with \`rex = Dog("Rex", 3)\` |
| Does it hold data? | Usually not: in this lesson it holds only the rules for the data | Yes, such as \`rex.name\` and \`rex.age\` |

When you write \`rex = Dog("Rex", 3)\`, Python creates a fresh object, passes it in as \`self\`, binds \`name\` to \`"Rex"\` and \`age\` to \`3\`, saves them as attributes, and hands the finished object back to \`rex\`.`,
    },
    {
      h: 'Inheritance in plain words',
      md: `The rule is simple: a child class receives every attribute and method of its parent, then may add new ones or replace old ones.

- **Inherits:** \`Puppy\` defines no \`__init__\` or \`__str__\`, yet \`Puppy("Pip", 1)\` works and \`print(pip)\` shows a friendly description, both from \`Dog\`.
- **Overrides:** \`Puppy\` defines its own \`speak()\`, so \`pip.speak()\` says \`Pip says yip!\` while \`rex.speak()\` still says \`Rex says woof!\`.
- **Specializes:** you can add methods the parent does not have, such as \`fetch()\` or \`nap()\`.

Inheritance fits when one thing **is a kind of** another: a puppy is a kind of dog, a savings account is a kind of bank account. If the relationship does not read as "is a kind of", two separate classes are often a better plan.`
    }
  ],
  code: {
    lang: 'python',
    file: 'dogs.py',
    src: `class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def speak(self):
        return f"{self.name} says woof!"

    def __str__(self):
        return f"{self.name} ({self.age})"

class Puppy(Dog):
    def speak(self):
        return f"{self.name} says yip!"

rex = Dog("Rex", 3)
pip = Puppy("Pip", 1)
print(rex)
print(f"{rex.name} is {rex.age} years old.")
print(rex.speak())
print(pip)
print(pip.speak())`,
    notes: {
      1: ['Starts the definition of a class named Dog.', 'A class is the blueprint that describes every dog object we create.'],
      2: ['Defines the constructor, which runs automatically whenever a new Dog is created.', 'It receives the new object as self plus the name and age we pass in.'],
      3: ['Stores the name on this particular object as the attribute self.name.', 'Attributes saved on self stay with the object after __init__ finishes.'],
      4: ['Stores the age on this object as the attribute self.age.', 'Each dog keeps its own age that methods can read later.'],
      6: ['Defines a method named speak that belongs to every Dog.', 'Methods are functions inside a class that work with the object\'s own attributes.'],
      7: ['Returns a sentence using this dog\'s name.', 'Using self.name means Rex and Pip each speak their own name.'],
      9: ['Defines the special __str__ method.', 'Python calls __str__ whenever it needs to turn the object into readable text.'],
      10: ['Returns a short description such as Rex (3).', 'Because __str__ returns a string, print(rex) shows this friendly text instead of a memory address.'],
      12: ['Defines a child class Puppy that inherits from the parent class Dog.', 'Puppy automatically receives Dog\'s __init__ and __str__ methods without repeating them.'],
      13: ['Defines a speak method in Puppy with the same name as Dog\'s method.', 'This overrides the parent\'s version for puppy objects.'],
      14: ['Returns a puppy-style sentence using the inherited self.name attribute.', 'Shows that the child can use the attributes set up by the parent\'s constructor.'],
      16: ['Creates a Dog object with name Rex and age 3 and stores it in rex.', 'Calling the class runs __init__ and gives us one concrete instance.'],
      17: ['Creates a Puppy object with name Pip and age 1 and stores it in pip.', 'Puppy uses the inherited constructor, and the result is a Puppy instance.'],
      18: ['Prints rex using Dog\'s __str__ method.', 'Shows the friendly description Rex (3).'],
      19: ['Prints rex.name and rex.age by reading the attributes with a dot.', 'Demonstrates that attributes are ordinary values stored on the object.'],
      20: ['Calls rex.speak() and prints what it returns.', 'Runs Dog\'s version of speak, so Rex says woof!'],
      21: ['Prints pip using the __str__ method inherited from Dog.', 'The child class reuses the parent\'s friendly description and shows Pip (1).'],
      22: ['Calls pip.speak() and prints what it returns.', 'Runs Puppy\'s own override, so Pip says yip! instead of woof!']
    },
    stdin: [],
    run: true,
    trace: true
  },
  walkthrough: `Watch the two objects being built. Python first defines the \`Dog\` blueprint and the \`Puppy\` child blueprint. Then \`Dog("Rex", 3)\` creates one object and runs \`__init__\` with \`self\` pointing to it, and \`Puppy("Pip", 1)\` creates a second object using the inherited \`__init__\`. Finally the print lines show each object's attributes, \`__str__\` text, and \`speak()\` result.`,
  output: `Rex (3)
Rex is 3 years old.
Rex says woof!
Pip (1)
Pip says yip!`,
  mistakes: [
    {
      title: 'Forgetting self in a method definition',
      md: 'The method `speak` is written without the first `self` parameter. When you call `rex.speak()`, Python passes the object automatically, so the method receives one argument but accepts none.',
      code: { lang: 'python', src: `class Dog:
    def speak():
        return "woof"

rex = Dog()
print(rex.speak())` },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(rex.speak())
          ~~~~~~~~~^^
TypeError: Dog.speak() takes 0 positional arguments but 1 was given`,
      fix: `Give every method in a class \`self\` as its first parameter, even ones that seem to need no data. Here \`def speak(self):\` fixes it.`,
      fixed: { lang: 'python', src: `class Dog:
    def speak(self):
        return "woof"

rex = Dog()
print(rex.speak())` }
    },
    {
      title: 'Forgetting self. when storing an attribute',
      md: 'Inside `__init__`, the line `name = name` only reassigns the temporary parameter. When `__init__` ends, that local name disappears and the object has no `name` attribute.',
      code: { lang: 'python', src: `class Dog:
    def __init__(self, name):
        name = name

rex = Dog("Rex")
print(rex.name)` },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(rex.name)
          ^^^^^^^^
AttributeError: 'Dog' object has no attribute 'name'`,
      fix: `Store the value on \`self\` so it lives on the object: \`self.name = name\`. The left side with the dot creates the attribute; the right side is the parameter you received.`,
      fixed: { lang: 'python', src: `class Dog:
    def __init__(self, name):
        self.name = name

rex = Dog("Rex")
print(rex.name)` }
    },
    {
      title: 'Forgetting the parentheses when creating an object',
      md: 'Writing `rex = Dog` gives the variable `rex` the class itself, not a new object. Calling `rex.speak()` then sends no object, so Python reports that `self` is missing.',
      code: { lang: 'python', src: `class Dog:
    def speak(self):
        return "woof"

rex = Dog
print(rex.speak())` },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(rex.speak())
          ~~~~~~~~~^^
TypeError: Dog.speak() missing 1 required positional argument: 'self'`,
      fix: `Add parentheses after the class name: \`rex = Dog()\`. The parentheses call the class and create a new object, which Python can then pass in as \`self\`.`,
      fixed: { lang: 'python', src: `class Dog:
    def speak(self):
        return "woof"

rex = Dog()
print(rex.speak())` }
    },
    {
      title: 'Creating an object without all the constructor arguments',
      md: 'The constructor asks for both `name` and `age`, but you create `Dog("Rex")` with only one value. Python has nothing to store in \`self.age\`.',
      code: { lang: 'python', src: `class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Dog("Rex")` },
      error: `Traceback (most recent call last):
  File "main.py", line 6, in <module>
    rex = Dog("Rex")
TypeError: Dog.__init__() missing 1 required positional argument: 'age'`,
      fix: `Pass a value for every parameter that \`__init__\` expects, in order: \`rex = Dog("Rex", 3)\`. A default such as \`def __init__(self, name, age=0):\` would make age optional.`,
      fixed: { lang: 'python', src: `class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

rex = Dog("Rex", 3)
print(rex.age)` }
    }
  ],
  project: {
    title: 'Bank account that refuses overdrafts',
    md: `### What it will do

- Model a bank account as an object with an owner and a balance.
- Start a new account with an optional opening balance of \`0\`.
- Add money with \`deposit(amount)\`, refusing amounts of zero or less.
- Take money out with \`withdraw(amount)\`, refusing any withdrawal larger than the balance.
- Print the account in a friendly form such as \`Ana: 50.00 dollars\` using \`__str__\`.

### How it works

1. \`__init__(self, owner, balance=0)\` stores two attributes on \`self\`. The \`=0\` default means \`BankAccount("Bo")\` and \`BankAccount("Ana", 50)\` both work.
2. \`deposit(amount)\` raises a \`ValueError\` if the amount is zero or negative; otherwise it adds the amount to \`self.balance\`.
3. \`withdraw(amount)\` raises a \`ValueError\` and leaves the balance untouched if the request is larger than \`self.balance\`; otherwise it subtracts the amount.
4. \`__str__\` returns the owner and balance with two decimal places, so \`print(account)\` shows readable text.
5. The main part opens Ana's account with 50, deposits 25, then tries to withdraw 100 inside \`try\`/\`except\`. The overdraft is refused, \`finally\` prints the account again, and the balance is still 75.00.

:::tip An object protects its own data
Because every deposit and withdrawal goes through a method, the class decides what is allowed: no withdrawal can take out more than the balance. (Two gaps are left for you to close: a negative opening balance, and a negative withdrawal, which would secretly add money.)
:::`,
    code: {
      lang: 'python',
      file: 'bank.py',
      src: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance = self.balance + amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Not enough money for that withdrawal")
        self.balance = self.balance - amount

    def __str__(self):
        return f"{self.owner}: {self.balance:.2f} dollars"

account = BankAccount("Ana", 50)
print(account)
account.deposit(25)
print(account)
try:
    account.withdraw(100)
except ValueError as err:
    print(f"Refused: {err}")
finally:
    print(account)`,
      notes: {
        1: ['Starts the definition of the BankAccount class.', 'Each account we create will be an object built from this blueprint.'],
        2: ['Defines the constructor with owner, balance, and a default balance of 0.', 'The default lets a new account open with no money while still allowing an opening deposit.'],
        3: ['Saves the owner on this account as self.owner.', 'The owner attribute is needed later by __str__ and by anyone using the account.'],
        4: ['Saves the starting balance on this account as self.balance.', 'Every account object keeps its own balance that the methods can change.'],
        6: ['Defines the deposit method, which takes the amount to add.', 'Depositing through a method lets the class check the amount before changing anything.'],
        7: ['Checks whether the deposit amount is zero or negative.', 'Negative deposits would secretly be withdrawals, so the class refuses them.'],
        8: ['Raises a ValueError explaining that deposits must be positive.', 'Raising a specific error lets the caller catch it and show a clear message.'],
        9: ['Adds the amount to this account\'s balance and stores the new total.', 'Changing self.balance updates the object itself, so later prints show the new amount.'],
        11: ['Defines the withdraw method, which takes the amount to take out.', 'Withdrawals need their own check so the balance never goes below zero.'],
        12: ['Checks whether the requested amount is larger than the current balance.', 'This is the overdraft guard the project is all about.'],
        13: ['Raises a ValueError refusing the withdrawal.', 'The balance is not changed, so the account stays safe when the request is too large.'],
        14: ['Subtracts the amount from the balance when the withdrawal is allowed.', 'Only reached when enough money is available, so the balance stays at zero or above.'],
        16: ['Defines the special __str__ method.', 'print(account) will call this method to get readable text.'],
        17: ['Returns the owner and balance formatted with two decimal places.', '__str__ must return a string, and .2f makes money look neat.'],
        19: ['Creates Ana\'s account with an opening balance of 50 and stores it in account.', 'Calling the class runs __init__ and gives us one real BankAccount object.'],
        20: ['Prints the new account using __str__.', 'Shows Ana: 50.00 dollars.'],
        21: ['Calls deposit(25) to add money to the account.', 'Tests that the deposit method updates the balance attribute.'],
        22: ['Prints the account again.', 'Shows the new balance of 75.00 dollars.'],
        23: ['Starts a try block for the risky withdrawal.', 'We expect the withdrawal of 100 to be refused with an exception.'],
        24: ['Calls withdraw(100), which is more than the balance of 75.', 'This triggers the overdraft check inside the method.'],
        25: ['Catches the ValueError raised by withdraw.', 'Lets the program explain the refusal instead of crashing.'],
        26: ['Prints the refusal message from the exception.', 'Tells the user the withdrawal was refused and why.'],
        27: ['Starts the finally block, which runs no matter what happened.', 'We want to show the final state of the account either way.'],
        28: ['Prints the account one last time.', 'Proves the balance is still 75.00 because the overdraft was refused.']
      },
      stdin: [],
      run: true
    },
    output: `Ana: 50.00 dollars
Ana: 75.00 dollars
Refused: Not enough money for that withdrawal
Ana: 75.00 dollars`
  },
  exercise: {
    md: `Practice writing a class, its methods, and a small child class.

1. Create a class named \`Book\` whose \`__init__(self, title, author, pages)\` saves all three values as attributes on \`self\`.
2. Add a method \`is_long(self)\` that returns \`True\` when \`self.pages\` is greater than \`300\`, and \`False\` otherwise.
3. Add \`__str__(self)\` that returns the title, the word \`"by"\`, and the author, like \`The Hidden Garden by Mira Sol\`.
4. Create a child class \`PictureBook(Book)\` that only overrides \`__str__\` to add \`" (picture book)"\` at the end.
5. Make a \`Book\` (\`"The Hidden Garden"\`, \`"Mira Sol"\`, \`420\` pages) and a \`PictureBook\` (\`"Moon Cat"\`, \`"Lee Park"\`, \`32\` pages). Print both objects, then print \`is_long()\` for each.`,
    starter: {
      lang: 'python',
      src: `# 1. Define class Book with __init__, is_long, and __str__.
# 2. Define class PictureBook(Book) that overrides __str__.
# 3. Create one Book and one PictureBook, print both, then print is_long() for each.
`,
      stdin: []
    },
    hints: [
      'In `__init__`, write three assignment lines: `self.title = title`, `self.author = author`, and `self.pages = pages`.',
      '`is_long` can return the comparison directly: `return self.pages > 300` gives `True` or `False`.',
      '`class PictureBook(Book):` inherits `__init__` and `is_long` automatically, so you only need to define its own `__str__` method.'
    ],
    solution: {
      lang: 'python',
      src: `class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

    def is_long(self):
        return self.pages > 300

    def __str__(self):
        return f"{self.title} by {self.author}"

class PictureBook(Book):
    def __str__(self):
        return f"{self.title} by {self.author} (picture book)"

paper = Book("The Hidden Garden", "Mira Sol", 420)
pictures = PictureBook("Moon Cat", "Lee Park", 32)
print(paper)
print(pictures)
print(paper.is_long())
print(pictures.is_long())`,
      stdin: []
    },
    solutionMd: `\`Book\` stores its three values as attributes on \`self\`, so every book object carries its own data. \`is_long()\` returns the boolean result of \`self.pages > 300\`: \`True\` for the 420-page novel and \`False\` for the 32-page picture book.

\`PictureBook\` inherits \`__init__\` and \`is_long\` from \`Book\`, so \`PictureBook("Moon Cat", "Lee Park", 32)\` works without extra code. Its own \`__str__\` overrides only the description, adding \`(picture book)\`.`,
    output: `The Hidden Garden by Mira Sol
Moon Cat by Lee Park (picture book)
True
False`
  },
  quiz: [
    {
      q: 'Which sentence best describes the difference between a class and an instance?',
      answer: 1,
      options: [
        ['A class is one real cookie, and an instance is the cookie cutter', 'No. That is backwards: the class is the cutter or blueprint, and the instance is the cookie.'],
        ['A class is the blueprint, and an instance is one object built from it', 'Yes! One class can create many instances, and each instance has its own attributes.'],
        ['They are two names for exactly the same thing', 'No. A class exists once in your code, while instances are created as you run it.']
      ]
    },
    {
      q: 'When does the code inside `__init__` run?',
      answer: 2,
      options: [
        ['Only when you call it by name, like `rex.__init__()`', 'No. Python runs __init__ automatically when the object is created.'],
        ['Once when the class is defined, before any object exists', 'No. Defining the class only stores the recipe; nothing runs until you create an instance.'],
        ['Automatically each time a new object is created from the class', 'Yes! Dog("Rex", 3) creates a fresh object, passes it in as self, and runs __init__.']
      ]
    },
    {
      q: 'Inside a method, what does `self` refer to?',
      answer: 0,
      options: [
        ['The specific object the method was called on', 'Yes! In rex.speak(), self is rex; in pip.speak(), self is pip.'],
        ['The class itself, shared by every object', 'No. The class is the blueprint; self points to one particular object made from it.'],
        ['The first argument the user typed inside parentheses', 'No. Python fills in self automatically from the object before the dot.']
      ]
    },
    {
      q: 'What does the special method `__str__` control?',
      answer: 1,
      options: [
        ['How many attributes an object can hold', 'No. Attributes are created by assignment lines such as self.name = name.'],
        ['The text Python uses when the object is turned into a string, such as by print()', 'Yes! __str__ lets print(rex) show friendly text, and it must return a string.'],
        ['Which methods a child class inherits', 'No. Inheritance comes from class Child(Parent):, not from __str__.']
      ]
    },
    {
      q: 'In `class Puppy(Dog):`, Puppy defines its own `speak()` method but no `__init__`. What happens when you run `pip = Puppy("Pip", 1)`?',
      answer: 2,
      options: [
        ['It fails, because Puppy has no constructor of its own', 'No. A child class inherits the parent\'s __init__ automatically when it does not define one.'],
        ['It creates an object with no attributes until you set them later', 'No. The inherited __init__ runs and sets self.name and self.age for the new Puppy.'],
        ['It runs the inherited __init__ to set name and age, and pip.speak() uses Puppy\'s version', 'Yes! Inheritance supplies the constructor, and overriding replaces only the methods the child redefines.']
      ]
    }
  ],
  recap: [
    'A class is a blueprint for a new kind of object; an instance is one real object created from that class.',
    'The constructor __init__ runs automatically when you create an object and stores data as attributes on self.',
    'Every method lists self first; it points to the specific object the method was called on, and attributes and methods are reached with a dot.',
    'Defining __str__ gives objects a friendly description that print() and f-strings use; it must return a string.',
    'A child class such as class Puppy(Dog): inherits its parent\'s attributes and methods, and can add new ones or override existing ones.'
  ]
};
