/* Module 8, lesson 2: Project ideas and learning resources. The last lesson of the course. */
window.LESSONS = window.LESSONS || {};

// The diagram of this lesson. js/diagrams.js is loaded before the lessons (tools/check.py loads no diagrams).
if (window.Diagrams) {
  window.Diagrams['project-loop'] = () => {
    const box = (x, y, w, title, sub, cls = 'dg-box') => `<rect x="${x}" y="${y}" width="${w}" height="62" rx="10" class="${cls}"/><text x="${x + w / 2}" y="${y + 27}" class="dg-text" text-anchor="middle">${title}</text><text x="${x + w / 2}" y="${y + 47}" class="dg-small" text-anchor="middle">${sub}</text>`;
    const arrow = d => `<path d="${d}" class="dg-line" marker-end="url(#pl-a)"/>`;
    return {
      alt: 'Diagram with two rows. Top row, on paper: one sentence, then cut the list, then sketch. An arrow leads down to the second row, at the keyboard: build one step, then run and test it, then commit. From commit, an arrow goes back to build one step. Another arrow leads on to: use it, and choose what is next.',
      caption: 'Top: about half an hour on paper. Bottom: the loop you repeat for every small step.',
      svg: `<svg viewBox="0 0 760 300" role="img" aria-label="From an idea to a running app"><defs><marker id="pl-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="dg-head"/></marker></defs>
      <text x="16" y="20" class="dg-small">On paper</text>
      ${box(16, 32, 200, 'One sentence', 'who, what, why')}${arrow('M220 63 L276 63')}
      ${box(280, 32, 200, 'Cut the list', 'at most 3 features')}${arrow('M484 63 L540 63')}
      ${box(544, 32, 200, 'Sketch', 'table, routes, page')}
      ${arrow('M644 98 L644 128 L91 128 L91 164')}
      <text x="380" y="150" class="dg-small" text-anchor="middle">At the keyboard</text>
      ${box(16, 168, 150, 'Build one step', 'small enough to run', 'dg-hl')}${arrow('M170 199 L206 199')}
      ${box(210, 168, 150, 'Run it, test it', 'does it work?', 'dg-hl')}${arrow('M364 199 L400 199')}
      ${box(404, 168, 130, 'Commit', 'a safe point', 'dg-hl')}${arrow('M538 199 L590 199')}
      ${box(594, 168, 150, 'Use it', 'then choose the next')}
      ${arrow('M469 234 L469 268 L91 268 L91 236')}
      <text x="280" y="288" class="dg-small" text-anchor="middle">again, for the next small step</text>
      </svg>`
    };
  };
}

(function () {
  // Files that this lesson shows in more than one place.
  const V1_APP = `import os
from datetime import date

from flask import Flask, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///plants.db")

db = SQLAlchemy(app)


class Plant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False)
    last_watered = db.Column(db.Date)


with app.app_context():
    db.create_all()


def check_plant(name):
    if not name:
        return "Please type a name for the plant."
    if len(name) > 60:
        return "The name can have at most 60 characters."
    return ""


def plants_page(error="", name=""):
    query = db.select(Plant).order_by(Plant.name)
    plants = db.session.execute(query).scalars().all()
    return render_template("index.html", plants=plants, error=error, name=name)


@app.route("/")
def index():
    return plants_page()


@app.route("/add", methods=["POST"])
def add_plant():
    name = request.form.get("name", "").strip()
    error = check_plant(name)
    if error:
        return plants_page(error, name), 400
    db.session.add(Plant(name=name))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/plant/<int:plant_id>/water", methods=["POST"])
def water_plant(plant_id):
    plant = db.get_or_404(Plant, plant_id)
    plant.last_watered = date.today()
    db.session.commit()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run()
`;
  const V1_INDEX = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plant Care</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Plant Care</h1>

  <ul class="plants">
    {% for plant in plants %}
    <li>
      <strong>{{ plant.name }}</strong>
      <span>Last watered: {{ plant.last_watered or "not yet" }}</span>
      <form method="post" action="{{ url_for('water_plant', plant_id=plant.id) }}">
        <button type="submit">Watered today</button>
      </form>
    </li>
    {% else %}
    <li>No plants yet. Add your first one below.</li>
    {% endfor %}
  </ul>

  <h2>Add a plant</h2>
  {% if error %}
  <p class="error" role="alert">{{ error }}</p>
  {% endif %}
  <form method="post" action="{{ url_for('add_plant') }}">
    <label for="name">Name</label>
    <input type="text" id="name" name="name" value="{{ name }}" maxlength="60" required>
    <button type="submit">Add plant</button>
  </form>
</body>
</html>
`;
  const CSS = `body {
  font-family: system-ui, sans-serif;
  max-width: 36rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  color: #1f2a22;
  background: #f6faf5;
}

.plants {
  padding: 0;
  list-style: none;
}

.plants li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 1rem;
  padding: 0.7rem 1rem;
  margin: 0.6rem 0;
  background: white;
  border: 1px solid #cfe0cf;
  border-radius: 0.4rem;
}

label {
  display: block;
  margin-top: 0.6rem;
  font-weight: 600;
}

input {
  padding: 0.4rem;
  font-size: 1rem;
}

button {
  padding: 0.4rem 0.9rem;
  font-size: 1rem;
  color: white;
  background: #2f6b3a;
  border: 0;
  border-radius: 0.3rem;
}

.thirsty {
  padding: 0.1rem 0.6rem;
  font-weight: 700;
  color: #7a2e00;
  background: #ffe6cf;
  border-radius: 0.3rem;
}

.error {
  padding: 0.6rem 1rem;
  background: #fde8e4;
  border-left: 5px solid #c0392b;
}
`;
  const V2_APP = `import os
from datetime import date

from flask import Flask, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///plants.db")

db = SQLAlchemy(app)


class Plant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False)
    last_watered = db.Column(db.Date)
    every_days = db.Column(db.Integer, nullable=False)

    def days_left(self, today):
        if self.last_watered is None:
            return 0
        days_since = (today - self.last_watered).days
        return self.every_days - days_since


with app.app_context():
    db.create_all()


def check_plant(name, days_text):
    if not name:
        return "Please type a name for the plant."
    if len(name) > 60:
        return "The name can have at most 60 characters."
    try:
        days = int(days_text)
    except ValueError:
        return "Please type the days as a whole number, for example 7."
    if days < 1 or days > 60:
        return "The number of days must be from 1 to 60."
    return ""


def plants_page(error="", name="", days_text="7"):
    query = db.select(Plant).order_by(Plant.name)
    plants = db.session.execute(query).scalars().all()
    return render_template("index.html", plants=plants, today=date.today(),
                           error=error, name=name, days_text=days_text)


@app.route("/")
def index():
    return plants_page()


@app.route("/add", methods=["POST"])
def add_plant():
    name = request.form.get("name", "").strip()
    days_text = request.form.get("every_days", "").strip()
    error = check_plant(name, days_text)
    if error:
        return plants_page(error, name, days_text), 400
    db.session.add(Plant(name=name, every_days=int(days_text)))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/plant/<int:plant_id>/water", methods=["POST"])
def water_plant(plant_id):
    plant = db.get_or_404(Plant, plant_id)
    plant.last_watered = date.today()
    db.session.commit()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run()
`;
  const V2_INDEX = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plant Care</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Plant Care</h1>

  <ul class="plants">
    {% for plant in plants %}
    <li>
      <strong>{{ plant.name }}</strong>
      {% if plant.days_left(today) <= 0 %}
      <span class="thirsty">Thirsty today</span>
      {% else %}
      <span>Days left: {{ plant.days_left(today) }}</span>
      {% endif %}
      <span>Last watered: {{ plant.last_watered or "not yet" }}</span>
      <form method="post" action="{{ url_for('water_plant', plant_id=plant.id) }}">
        <button type="submit">Watered today</button>
      </form>
    </li>
    {% else %}
    <li>No plants yet. Add your first one below.</li>
    {% endfor %}
  </ul>

  <h2>Add a plant</h2>
  {% if error %}
  <p class="error" role="alert">{{ error }}</p>
  {% endif %}
  <form method="post" action="{{ url_for('add_plant') }}">
    <label for="name">Name</label>
    <input type="text" id="name" name="name" value="{{ name }}" maxlength="60" required>
    <label for="every_days">Water every ... days</label>
    <input type="number" id="every_days" name="every_days" value="{{ days_text }}" min="1" max="60" required>
    <button type="submit">Add plant</button>
  </form>
</body>
</html>
`;
  const UPGRADE = `import sqlite3

connection = sqlite3.connect("instance/plants.db")
connection.execute("ALTER TABLE plant ADD COLUMN every_days INTEGER NOT NULL DEFAULT 7")
connection.commit()
connection.close()
print("Done. Every plant now has every_days = 7.")
`;
  const CONFTEST = `import os

os.environ["DATABASE_URL"] = "sqlite:///:memory:"

import pytest

from app import app, db


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.app_context():
        assert db.engine.url.database == ":memory:", "Stop: this is not the test database"
        db.drop_all()
        db.create_all()
    return app.test_client()
`;
  const TESTS = `from datetime import date

from app import Plant


def test_days_left_across_the_new_year():
    fern = Plant(name="Fern", every_days=7, last_watered=date(2026, 12, 28))
    assert fern.days_left(date(2027, 1, 3)) == 1


def test_thirsty_on_the_exact_day():
    fern = Plant(name="Fern", every_days=7, last_watered=date(2026, 12, 28))
    assert fern.days_left(date(2027, 1, 4)) == 0


def test_new_plant_needs_water_at_once():
    fern = Plant(name="Fern", every_days=7)
    assert fern.days_left(date(2027, 1, 4)) == 0


def test_watering_a_thirsty_plant(client):
    page = client.post("/add", data={"name": "Fern", "every_days": "7"}, follow_redirects=True)
    assert "Thirsty today" in page.text
    page = client.post("/plant/1/water", follow_redirects=True)
    assert "Thirsty today" not in page.text
    assert "Days left: 7" in page.text


def test_bad_numbers_are_refused(client):
    for text in ["", "soon", "0", "61"]:
        response = client.post("/add", data={"name": "Fern", "every_days": text})
        assert response.status_code == 400
    assert "No plants yet." in client.get("/").text
`;
  const V3_APP = `import os
from datetime import date

from flask import Flask, redirect, render_template, request, url_for
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///plants.db")

db = SQLAlchemy(app)


class Plant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False)
    last_watered = db.Column(db.Date)
    every_days = db.Column(db.Integer, nullable=False)

    def days_left(self, today):
        if self.last_watered is None:
            return 0
        days_since = (today - self.last_watered).days
        return self.every_days - days_since


with app.app_context():
    db.create_all()


def check_plant(name, days_text):
    if not name:
        return "Please type a name for the plant."
    if len(name) > 60:
        return "The name can have at most 60 characters."
    try:
        days = int(days_text)
    except ValueError:
        return "Please type the days as a whole number, for example 7."
    if days < 1 or days > 60:
        return "The number of days must be from 1 to 60."
    return ""


def plants_page(error="", name="", days_text="7"):
    query = db.select(Plant).order_by(Plant.name)
    plants = db.session.execute(query).scalars().all()
    return render_template("index.html", plants=plants, today=date.today(),
                           error=error, name=name, days_text=days_text)


@app.route("/")
def index():
    return plants_page()


@app.route("/add", methods=["POST"])
def add_plant():
    name = request.form.get("name", "").strip()
    days_text = request.form.get("every_days", "").strip()
    error = check_plant(name, days_text)
    if error:
        return plants_page(error, name, days_text), 400
    db.session.add(Plant(name=name, every_days=int(days_text)))
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/plant/<int:plant_id>/water", methods=["POST"])
def water_plant(plant_id):
    plant = db.get_or_404(Plant, plant_id)
    plant.last_watered = date.today()
    db.session.commit()
    return redirect(url_for("index"))


@app.route("/plant/<int:plant_id>/remove", methods=["POST"])
def remove_plant(plant_id):
    plant = db.get_or_404(Plant, plant_id)
    db.session.delete(plant)
    db.session.commit()
    return redirect(url_for("index"))


if __name__ == "__main__":
    app.run()
`;
  const V3_INDEX = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Plant Care</title>
  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
</head>
<body>
  <h1>Plant Care</h1>

  <ul class="plants">
    {% for plant in plants %}
    <li>
      <strong>{{ plant.name }}</strong>
      {% if plant.days_left(today) <= 0 %}
      <span class="thirsty">Thirsty today</span>
      {% else %}
      <span>Days left: {{ plant.days_left(today) }}</span>
      {% endif %}
      <span>Last watered: {{ plant.last_watered or "not yet" }}</span>
      <form method="post" action="{{ url_for('water_plant', plant_id=plant.id) }}">
        <button type="submit">Watered today</button>
      </form>
      <form method="post" action="{{ url_for('remove_plant', plant_id=plant.id) }}">
        <button type="submit">Remove</button>
      </form>
    </li>
    {% else %}
    <li>No plants yet. Add your first one below.</li>
    {% endfor %}
  </ul>

  <h2>Add a plant</h2>
  {% if error %}
  <p class="error" role="alert">{{ error }}</p>
  {% endif %}
  <form method="post" action="{{ url_for('add_plant') }}">
    <label for="name">Name</label>
    <input type="text" id="name" name="name" value="{{ name }}" maxlength="60" required>
    <label for="every_days">Water every ... days</label>
    <input type="number" id="every_days" name="every_days" value="{{ days_text }}" min="1" max="60" required>
    <button type="submit">Add plant</button>
  </form>
</body>
</html>
`;
  const V3_TEST = `def test_removing_a_plant(client):
    client.post("/add", data={"name": "Fern", "every_days": "7"})
    assert client.get("/plant/1/remove").status_code == 405
    assert "Fern" in client.get("/").text
    page = client.post("/plant/1/remove", follow_redirects=True)
    assert "Fern" not in page.text
`;
  const NONE_APP = `from datetime import date


def days_left(every_days, last_watered, today):
    days_since = (today - last_watered).days
    return every_days - days_since


print(days_left(7, date(2026, 12, 20), date(2026, 12, 22)))
print(days_left(7, None, date(2026, 12, 22)))
`;
  const OLD_APP = `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plants.db"

db = SQLAlchemy(app)


@app.before_first_request
def create_tables():
    db.create_all()
`;
  const OLD_FIXED = `from flask import Flask
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plants.db"

db = SQLAlchemy(app)


with app.app_context():
    db.create_all()
`;
  const FSTR_APP = `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plants.db"

db = SQLAlchemy(app)


class Plant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add_all([Plant(name="Fern"), Plant(name="Cactus")])
    db.session.commit()


@app.route("/search")
def search():
    word = request.args.get("q", "")
    rows = db.session.execute(f"SELECT name FROM plant WHERE name LIKE '%{word}%'")
    return {"names": [row.name for row in rows]}
`;
  const FSTR_FIXED = `from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///plants.db"

db = SQLAlchemy(app)


class Plant(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), nullable=False)


with app.app_context():
    db.create_all()
    db.session.add_all([Plant(name="Fern"), Plant(name="Cactus")])
    db.session.commit()


@app.route("/search")
def search():
    word = request.args.get("q", "")
    query = db.select(Plant).where(Plant.name.contains(word, autoescape=True))
    plants = db.session.execute(query).scalars().all()
    return {"names": [plant.name for plant in plants]}
`;

  window.LESSONS['m8-2'] = {
    id: 'm8-2',
    minutes: 100,
    goal: [
      'turn an idea into one clear sentence and a small first version',
      'build that version in steps that each run, and then add one feature without breaking the rest',
      'look up something this course never taught, and judge whether an answer is good',
      'ask a person or an AI assistant for help in a way that gets you a useful answer',
      'choose a project, and decide what to learn next and what can wait'
    ],
    analogy: {
      icon: '🧳',
      md: `Until now you traveled with a tour guide. The guide knew the way, bought the tickets, and told you where to look. You saw a lot, and you walked every step yourself.

Now you plan a trip of your own. You need four plain things:

- **A destination you can reach.** One town for a weekend, not a whole continent. (That is a small first version.)
- **A short packing list.** Everything else stays at home. (That is cutting features.)
- **A map, and the habit of looking at it.** Even people who travel all the time look at the map. (That is the documentation.)
- **A good question for a stranger,** when the map does not help: "I am at the station, I want to go to the museum, and bus 5 did not come." (That is asking for help well.)

This lesson is about these four things.`
    },
    explain: `In every project so far, a lesson had already made the big decisions: which features, which table, which routes, what comes first. That was on purpose, because you had enough to learn. But it means that one skill is still missing: **making these decisions yourself**.

It is a skill like the others. It has steps, and you can practice them.

### The way of working

You know most of these pieces already. This is the order in which they go together:

| Step | What you do | You met it in |
|---|---|---|
| 1. Say it | write **one sentence**: who is it for, what can they do, and why | new |
| 2. Cut it | list every [[feature]] you can think of, then keep **at most three** for version 1 | [6.1](#/lesson/m6-1) |
| 3. Sketch it | the table, the routes, and the main page on paper | [5.1](#/lesson/m5-1), [6.1](#/lesson/m6-1) |
| 4. Build it | one small step at a time, and every step runs | [6.1](#/lesson/m6-1), [6.2](#/lesson/m6-2), [6.3](#/lesson/m6-3) |
| 5. Check it | try it by hand, and write tests for the parts with rules | [7.2](#/lesson/m7-2) |
| 6. Save it | commit after every step that works | [7.3](#/lesson/m7-3) |
| 7. Decide where it lives | go through **Doors, People, Secrets, Settings**, then publish it or keep it at home | [7.4](#/lesson/m7-4), [7.5](#/lesson/m7-5) |
| 8. Use it | live with it for a few days, then choose the next feature | new |

### Why the first version must be small

The [[first version]] has one job: to be **finished and useful**. Not pretty, not complete. There are three reasons:

- **A running app teaches you what you need next.** An unfinished one only teaches you that you are not finished.
- **Some of your guesses are wrong.** Everybody's are. After three days of use, the feature you found so important may not matter at all, and you miss something you never thought of.
- **You keep going.** Something small that works on Sunday evening makes you want to continue. A huge plan that does not run after three weeks usually ends in a drawer.

Now you will see all eight steps on one real example, a new app that no earlier lesson has built. Read it as a pattern. At the end of the lesson you do the same with an idea of your own.`,
    diagram: 'project-loop',
    sections: [
      {
        h: 'On paper: from an idea to a plan',
        md: `The idea: *"I have eight plants, and I never remember when I watered which one."*

### Say it in one sentence

> This app lets **me** note when I watered each plant, so that **no plant dries out**.

The sentence has three parts: **who**, **what**, and **why**. It looks harmless, but it decides a lot. "Me" means one person: no accounts, no passwords. If you cannot write the sentence, the idea is not clear yet. Better to notice that now than after two weeks of code.

### List everything, then cut

First write down **all** features, without judging them. Then ask of each one: **is the app useless without it?** Only "yes" goes into version 1.

| Feature | Version 1? | Why |
|---|---|---|
| add a plant | **yes** | without plants, there is nothing to show |
| see when each plant was last watered | **yes** | this is the reason for the app |
| press "Watered today" | **yes** | otherwise the date never changes |
| see which plants are thirsty today | version 2 | useful, but I can look at the dates myself for a week |
| remove a plant | later | I can live with one plant too many |
| photos of the plants | later | file uploads are a new topic with their own dangers |
| an email when a plant is thirsty | later | needs a mail service, and a program that runs by itself |
| flatmates can log in, too | later | accounts, passwords, permissions: a project of its own |

The other ideas are not lost. They are on the list.

### Sketch the data, the routes, and the page

What must the app remember? One table is enough:

| Column | Type | Rule |
|---|---|---|
| \`id\` | \`db.Integer\` | primary key |
| \`name\` | \`db.String(60)\` | required |
| \`last_watered\` | \`db.Date\` | may be empty: a new plant was never watered |

Which addresses does it need? As always, a change is a \`POST\`:

| Address | Method | What it does |
|---|---|---|
| \`/\` | GET | shows all plants and the form |
| \`/add\` | POST | saves a new plant |
| \`/plant/<id>/water\` | POST | sets the date to today |

And the page, as a [[wireframe]]:

\`\`\`text
+--------------------------------------------------------+
| Plant Care                                             |
|                                                        |
|  Cactus   Last watered: not yet       [Watered today]  |
|  Fern     Last watered: 2026-12-22    [Watered today]  |
|                                                        |
|  Add a plant                                           |
|  Name [______________]  [Add plant]                    |
+--------------------------------------------------------+
\`\`\`

### Write down when it is done

> Version 1 is done when I can add my eight plants, press a button after watering, and still see the right dates tomorrow.

Without this line, a project never ends, because there is always one more thing to improve. This is the last part of the plan. So far, you have not written any code.`
      },
      {
        h: 'At the keyboard: version 1',
        md: `Even this small app is built in steps that each run: first the page with an empty list, then the table, then the form, then the button. You know these steps from lesson [6.1](#/lesson/m6-1), so here you see the result.

\`\`\`text
plant-care/
├── .venv/                  <- your virtual environment (never shared)
├── .gitignore
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
├── static/
│   └── style.css
└── instance/
    └── plants.db           <- created automatically (never shared)
\`\`\`

**\`requirements.txt\`** (the newest versions on 22 December 2026)

\`\`\`text
Flask==3.1.3
Flask-SQLAlchemy==3.1.1
\`\`\`

**\`.gitignore\`**

\`\`\`text
.venv/
__pycache__/
instance/
*.db
.env
\`\`\`

**\`templates/index.html\`**

\`\`\`html
${V1_INDEX}\`\`\`

In \`{{ plant.last_watered or "not yet" }}\`, the word \`or\` takes the second value when the first one is empty. So a plant without a date shows "not yet" and not "None".

**\`static/style.css\`** (it already contains the \`.thirsty\` style for version 2)

\`\`\`css
${CSS}\`\`\`

### Two small decisions in the code

- **There is no secret key.** This app has no login and no \`flash()\`, so it uses no [[session]], and there is nothing to sign. When a form is wrong, the message goes straight into the page. The day you add a session, add the key from lesson [7.4](#/lesson/m7-4).
- **\`DATABASE_URL\` is already there.** It costs a few characters now, and the tests need it later (lesson [7.2](#/lesson/m7-2)).

Create the folder and the files, and start the app. The complete \`app.py\` is below these commands, and you can also run it on this page.`,
        tabs: [
          {
            label: 'Windows (PowerShell)',
            md: `\`\`\`terminal
$ mkdir plant-care
$ cd plant-care
$ mkdir templates
$ mkdir static
$ python -m venv .venv
$ .venv\\Scripts\\Activate.ps1
\`\`\`

Now put the five files into the folder. Then:

\`\`\`terminal
(.venv) $ python -m pip install -r requirements.txt
(.venv) $ flask --app app run --debug
\`\`\`

Lesson [6.1](#/lesson/m6-1) explains each of these commands. Open \`http://127.0.0.1:5000\`, and stop the server with **Ctrl+C**.`
          },
          {
            label: 'macOS and Linux',
            md: `\`\`\`terminal
$ mkdir plant-care
$ cd plant-care
$ mkdir templates
$ mkdir static
$ python3 -m venv .venv
$ source .venv/bin/activate
\`\`\`

Now put the five files into the folder. Then:

\`\`\`terminal
(.venv) $ python -m pip install -r requirements.txt
(.venv) $ flask --app app run --debug
\`\`\`

Lesson [6.1](#/lesson/m6-1) explains each of these commands. Open \`http://127.0.0.1:5000\`, and stop the server with **Ctrl+C**.`
          }
        ],
        code: {
          lang: 'python',
          flask: true,
          file: 'app.py',
          src: V1_APP,
          files: { 'templates/index.html': V1_INDEX, 'static/style.css': CSS },
          requests: [
            { method: 'GET', path: '/', expect: { status: 200, contains: 'No plants yet.' } },
            { method: 'POST', path: '/add', data: { name: 'Fern' }, expect: { status: 302, location: '/' } },
            { method: 'GET', path: '/', expect: { status: 200, contains: ['<strong>Fern</strong>', 'Last watered: not yet'] } },
            { method: 'POST', path: '/plant/1/water', expect: { status: 302, location: '/' } },
            { method: 'GET', path: '/', expect: { status: 200, contains: 'Last watered: 20' } },
            { method: 'POST', path: '/add', data: { name: '<b>Big</b> cactus' }, expect: { status: 302, location: '/' } },
            { method: 'GET', path: '/', expect: { status: 200, contains: '&lt;b&gt;Big&lt;/b&gt; cactus' } },
            { method: 'POST', path: '/add', data: { name: '   ' }, expect: { status: 400, contains: 'Please type a name for the plant.' } },
            { method: 'GET', path: '/plant/1/water', expect: { status: 405 } },
            { method: 'POST', path: '/plant/99/water', expect: { status: 404 } }
          ],
          notes: {
            1: ['Imports Python\'s `os` module.', 'Needed for `os.environ`, where the tests put the address of their own database.'],
            2: ['Imports `date`.', '`date.today()` gives the current day.'],
            4: ['Imports the Flask tools.', 'There is no `flash` and no `session` here, so no secret key is needed.'],
            5: ['Imports Flask-SQLAlchemy.', 'It connects Flask to the database.'],
            7: ['Creates the app.', 'Everything else is attached to this object.'],
            8: ['Chooses the database: the address from outside if there is one, and otherwise `instance/plants.db`.', 'In daily use, nothing is set, so your plants are in the file. The tests in version 2 set an address for a separate database.'],
            10: ['Creates the `db` object.', 'It reads the setting from the line above, so it must come after it.'],
            13: ['The model `Plant`, in the table `plant`.', 'One object is one plant.'],
            14: ['The primary key.', 'The button of each plant uses this number in its address.'],
            15: ['The name, required, with at most 60 characters.', 'It is the only thing you have to type.'],
            16: ['The date of the last watering. There is no `nullable=False`, so it may be empty.', 'A new plant was never watered. An empty date says that honestly.'],
            19: ['Opens an application context.', 'Start-up code needs one before it may use the database.'],
            20: ['Creates the table if it is missing.', 'It never changes a table that exists. This matters in version 2.'],
            23: ['A function that checks the typed name. It returns a message, or an empty text when all is well.', 'All rules are in one place, so version 2 can add to them easily.'],
            24: ['Is the name empty?', 'Spaces were removed before, so a name of only spaces is empty, too.'],
            25: ['The message for that case.', 'It says what to do.'],
            26: ['Is the name too long?', 'The form has a limit as well, but anybody can send a request without the form.'],
            27: ['The message for that case.', 'SQLite itself does not enforce the 60, so the check must.'],
            28: ['No problem was found.', 'An empty text counts as false in the `if` below.'],
            31: ['A function that builds the page.', 'Two routes show the same page: the home page, and a failed form. So the work is written once.'],
            32: ['Prepares the question: all plants, sorted by name.', 'Without a sort order, the database may use any order.'],
            33: ['Runs the query and makes a list of `Plant` objects.', 'The template loops over this list.'],
            34: ['Renders the page with the plants, the message, and the typed name.', 'Jinja escapes the names, so `<b>` in a name stays text.'],
            37: ['Registers the home page.', 'It only shows things, so it is a GET.'],
            38: ['The view function of the home page.', 'Its name is used in `url_for("index")`.'],
            39: ['Shows the page without a message.', 'The defaults of `plants_page` are empty texts.'],
            42: ['Registers `/add` for POST only.', 'It changes data.'],
            43: ['The view function that adds a plant.', 'The form in the template sends its data here.'],
            44: ['Reads the field and removes spaces at both ends.', '`.get()` with a second value does not crash when the field is missing.'],
            45: ['Checks the name.', 'The server checks everything, every time.'],
            46: ['Was there a problem?', 'A text that is not empty counts as true.'],
            47: ['Shows the page again, with the message, the typed name, and the status `400`.', 'You do not lose what you typed, and the status tells the truth.'],
            48: ['Puts the new plant on the list of things to save.', '`last_watered` is not set, so it is empty.'],
            49: ['Saves it.', 'Without the commit, the plant would be lost.'],
            50: ['Sends the browser back to the list.', 'Post/Redirect/Get: a refresh does not add the plant twice.'],
            53: ['Registers the address of the button, with the number of the plant in it.', '`int:` accepts only whole numbers.'],
            54: ['The view function. It receives the number.', 'One function serves every plant.'],
            55: ['Loads the plant, or answers 404.', 'Somebody can type a number that does not exist.'],
            56: ['Sets the date to today.', '`date.today()` is asked at the moment of the click.'],
            57: ['Saves the change.', 'SQLAlchemy writes an `UPDATE`.'],
            58: ['Back to the list, which now shows the new date.', 'The same pattern as after adding.'],
            61: ['Is this file started directly?', 'When a test or a server imports the file, the answer is no.'],
            62: ['Starts the development server, without debug mode.', 'For debug mode at home, type `flask --app app run --debug`.']
          }
        }
      },
      {
        h: 'Check it, save it, decide where it lives',
        md: `### Check it by hand

Go through your own sentence "Version 1 is done when...". Then try to break it:

- Add a plant, press the button, stop the server, start it again. Is the date still there?
- Send a name that is only spaces. Then add a plant called \`<b>Big</b> cactus\`. The page must show these characters as text.
- Type \`/plant/1/water\` into the address bar. The answer must be "Method Not Allowed", because opening an address never changes data.

### Save it

\`\`\`terminal
$ git init
$ git add .
$ git status
$ git commit -m "Version 1: add plants and note the watering"
\`\`\`

Read what \`git status\` prints before you commit. You should see five files, and no \`.venv\` or \`instance\`. From now on you can always come back to a version that works. That is what makes the next change relaxed.

### Decide where it lives

Now the checklist from lesson [7.4](#/lesson/m7-4), **Doors, People, Secrets, Settings**, as you did it for Daily Quote:

- **Doors:** the template has no \`|safe\`, SQLAlchemy builds the queries, and the server checks the name.
- **People:** there are no accounts, and the forms have no [[CSRF token|csrf token]]. While the app runs only on my computer, nobody else can open it. The worst that a strange website could do is to send a form that changes my plant list.
- **Secrets:** there are none.
- **Settings:** \`debug=True\` is not in the code. I type \`--debug\` myself.

**The result: this app stays at home.** It has a text box and no login. On the internet, anybody could fill the page with rubbish. If I want to use it on my phone one day, it first gets a login (lesson [6.2](#/lesson/m6-2)) and CSRF tokens (lesson [7.4](#/lesson/m7-4)), and only then a host (lesson [7.5](#/lesson/m7-5)).

"It stays at home" is a good result. An app does not have to be public to be real.

### Use it

This is the step that most people skip. Use version 1 for a few days and write down what annoys you. Here it is the counting: *"The fern was watered on the 28th. Is a week over?"* So experience chooses the next feature, and not a guess: **show which plants are thirsty today**.`
      },
      {
        h: 'Find out what you do not know yet',
        md: `Version 2 has to answer: "How many days are there between two dates?" This course never taught that. From now on, this will happen in every project, and it is normal. Professional programmers look things up every day.

### Read the documentation

The [[documentation]] is the manual, written by the people who make the tool. It feels dry at first, because it wants to be complete. You do not read it like a book. You **look things up** in it:

1. **Say what you need in the words of the tool.** Not "plants", but "Python days between two dates".
2. **Go to the right page.** Here it is the page of the [\`datetime\` module](https://docs.python.org/3/library/datetime.html), because \`date\` comes from there.
3. **Search on the page** with Ctrl+F (Cmd+F on a Mac). Look at examples and tables first, and read the text around them afterwards.
4. **Check the version.** It is at the top of the page. Look for remarks such as "Added in version 3.14": is your Python new enough?
5. **Try it in three lines** before you put it into your app.

In the part about \`date\` there is a table, "Supported operations". One line says \`timedelta = date1 - date2\`. So you can subtract two dates and get a \`timedelta\`, which is a length of time. Now try it. With your virtual environment switched on, type \`python\` in your terminal, and then the lines after \`>>>\`:

\`\`\`terminal
>>> from datetime import date
>>> date(2027, 1, 3) - date(2026, 12, 28)
datetime.timedelta(days=6)
>>> (date(2027, 1, 3) - date(2026, 12, 28)).days
6
\`\`\`

It even works across the new year. \`exit()\` brings you back to the normal terminal. That is the whole method: **find it, try it, then use it**.

Documentation comes in different kinds. A **tutorial** takes you by the hand. A **guide** or "how-to" solves one task. A **reference** lists everything, one entry after the other. When a page makes no sense to you, you may be in the wrong kind: look for the tutorial of the same project.

### Judge a tutorial or an answer

A search also finds blogs, videos, and old forum answers. Some are excellent. Some were right ten years ago. Some were never right. Look at these points before you copy anything:

| Look at | Good sign | Warning sign |
|---|---|---|
| **the date and the version** | it says which version it uses, such as Flask 3 | no date at all, or Python 2 (\`print "hello"\` without parentheses) |
| **the SQL** | placeholders, or \`db.select(...)\` | an f-string or \`+\` that builds SQL |
| **the server** | says that the development server is only for your own computer | \`debug=True\` or \`host="0.0.0.0"\` on a public site |
| **passwords and keys** | password hashes, and the key from the environment | passwords saved as plain text, or a key in the code |
| **the explanation** | says **why** it works | "paste this and it works" |
| **the fix** | repairs the cause | switches off a check, a warning, or HTTPS |

You can use this table only because you know what these things mean.

:::note Old, but not wrong
Many Flask examples use \`Plant.query.all()\`. That still works, but the [Flask-SQLAlchemy documentation](https://flask-sqlalchemy.readthedocs.io/en/stable/queries/) calls this style "legacy", which means "old, please use the new one". Translate it into \`db.session.execute(db.select(Plant)).scalars().all()\`.
:::`
      },
      {
        h: 'Ask a person, or an AI assistant',
        md: `First use the four moves from lesson [7.1](#/lesson/m7-1): read the message again, search for its last line, explain it out loud, make a [[minimal example]]. If you are still stuck after half an hour, ask. That is not a defeat. It is part of the work.

### A question that gets an answer

> My plant app doesn't work, can someone help??

Nobody can answer this. Compare it with:

> **Counting days with \`date\` fails for a plant without a date**
>
> I want to show how many days are left until a plant needs water. For a plant that was never watered, I expected 0. Instead I get a TypeError. I use Python 3.15 on Windows 11.

After that comes the smallest program that shows the problem (a few lines, as text and not as a screenshot), and then the **full** [[traceback]]. So a good question has four parts: **what I want, what I expected, what happened, and how you can see it yourself.** Very often you find the answer while you write it.

Remove passwords, keys, and names of real people before you post anything. A public question stays public.

Good places are a friend, a teacher, or a local programming group, the [Python Help forum](https://discuss.python.org/c/help/7), and Stack Overflow. The last one is strict, so read [its page about good questions](https://stackoverflow.com/help/how-to-ask) first. Be kind, say what you have tried, and when you have found the solution, write it down under your question. It helps the next person.

### AI assistants: a fast helper that can be wrong

An AI assistant answers in seconds and explains the same thing five times in five ways, if you want. It can also invent a function that does not exist, use an old version, or leave out a security check, and it sounds equally sure every time. So use it, and check it:

- **Try first, for a quarter of an hour.** What you work out yourself stays with you.
- **Ask for explanations, not only for code.** "Why does this line need \`commit()\`?" teaches you more than "write it for me".
- **Tell it your versions and your rules,** for example "Flask 3.1, SQLAlchemy 2.1, no hand-made SQL strings".
- **Take small pieces, run them, and test them.** Do not put a line into your app that you cannot explain. You are responsible for it, not the assistant.
- **Check names and settings in the official documentation.**
- **Never paste secrets:** no \`SECRET_KEY\`, no passwords, no \`.env\` file, no data of real people, and no code that your school or employer wants to keep private.

The table for tutorials works for AI answers, too. And your tests do not care who wrote the code.`
      },
      {
        h: 'Resources worth a bookmark',
        md: `A long list of links helps nobody. These are few, and each one has a job. All of them were opened on **22 December 2026**. All are free to read or use on the web. Where a book or an e-book costs money, it says so.

### Look things up

| Resource | Good for | Use it when |
|---|---|---|
| [Python documentation: library](https://docs.python.org/3/library/) | every module that comes with Python | you wonder "can Python already do this?" |
| [Flask documentation](https://flask.palletsprojects.com/en/stable/) | everything Flask can do, with a chapter of "patterns" for common tasks | you build with Flask |
| [Flask-SQLAlchemy](https://flask-sqlalchemy.readthedocs.io/en/stable/) and [SQLAlchemy](https://docs.sqlalchemy.org/en/21/tutorial/) | models and queries. The first is short, the second is long and thorough | a query is harder than the ones in this course |
| [SQL as understood by SQLite](https://sqlite.org/lang.html) | the exact grammar of every SQL command | SQLite reports a syntax error |
| [MDN: Learn web development](https://developer.mozilla.org/en-US/docs/Learn_web_development) | HTML, CSS, and JavaScript, both to learn and to look up | something happens in the browser and not in Python |
| [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/) | short, practical rules for one security topic at a time | you touch passwords, uploads, or sessions |

### Learn step by step

| Resource | Good for | Use it when |
|---|---|---|
| [The Python Tutorial](https://docs.python.org/3/tutorial/) | the language, explained quickly. It says itself that it is not for people who are new to programming. After this course, you can read it | you want to fill gaps from Module 2 |
| [The Flask tutorial](https://flask.palletsprojects.com/en/stable/tutorial/) | a blog again, but arranged like a bigger project, with several files and tests | your \`app.py\` gets too long |
| [The Flask Mega-Tutorial](https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world) by Miguel Grinberg | one big app in 23 chapters. The book and the e-book cost money. The text is from December 2023, so check versions and hosts yourself | you want a long, guided project |
| [javascript.info](https://javascript.info/) | JavaScript from the beginning, with small tasks. The e-book costs money | lesson [3.4](#/lesson/m3-4) left you curious |

### Practice, and books

| Resource | Good for | Use it when |
|---|---|---|
| [Exercism, Python track](https://exercism.org/tracks/python) | about 150 small exercises that are checked for you. You need a free account | you want to practice Python for 20 minutes |
| [SQLBolt](https://sqlbolt.com/) | short SQL lessons that you solve in the browser, without an account | joins still feel strange |
| [Flexbox Froggy](https://flexboxfroggy.com/) | 24 small puzzles about CSS flexbox | your boxes never stand where you want them |
| [Automate the Boring Stuff with Python](https://automatetheboringstuff.com/), 3rd edition | useful programs for files, spreadsheets, and email. The printed book costs money | you want Python to do your office work |
| [Think Python](https://allendowney.github.io/ThinkPython/), 3rd edition | the ideas behind programming, explained calmly. The printed book costs money | you want to understand Module 2 more deeply |

:::tip One at a time
Pick **one** resource, and only when your project needs it. Collecting courses feels like learning, but it is not. If you catch yourself reading a third introduction to Python, close it and add a feature to your app.
:::`
      },
      {
        h: 'Version 2: one more feature',
        md: `Now back to the plants. You know how to count days. The feature in one sentence: **"I see at once which plants are thirsty today."**

### What changes

Think it through on paper first, as before. Only a few places are touched:

| Part | Change |
|---|---|
| the table | one new column, \`every_days\`: a fern wants water every 7 days, a cactus every 21 |
| the model | a method \`days_left(today)\` that does the counting |
| the form and its check | a second field, a whole number from 1 to 60 |
| the page | a "Thirsty today" label, or the number of days left |
| the routes | **nothing new** |

The complete new \`app.py\` is the main code of this lesson, right after this part.

**\`templates/index.html\`**, complete:

\`\`\`html
${V2_INDEX}\`\`\`

### Your data already exists

Here is a problem that the practice area on this page does not show, because it starts empty each time. On your own computer, \`instance/plants.db\` holds your real plants, in a table **without** the new column. \`db.create_all()\` never changes a table that exists (lesson [5.4](#/lesson/m5-4)). Until now, the advice was: delete the file and start again. But this app is in use. You do not want to type your plants in again.

SQL can add a column to a table that is full of rows. Save this as **\`upgrade_v2.py\`** next to \`app.py\`:

\`\`\`python
${UPGRADE}\`\`\`

- \`ALTER TABLE plant ADD COLUMN ...\` means "change the table \`plant\` and give it one more column".
- \`DEFAULT 7\` fills the new column for the rows that are already there. Without it, SQLite refuses a column that is \`NOT NULL\`, because the old rows would have nothing in it.

**Stop the server**, copy the file \`instance/plants.db\` to a safe place, and run the script **once**, from the project folder:

\`\`\`terminal
(.venv) $ python upgrade_v2.py
Done. Every plant now has every_days = 7.
\`\`\`

If you run it again, SQLite refuses with \`duplicate column name: every_days\`, and nothing is damaged.

You have written a small [[migration]] by hand. Bigger projects use a tool for this, and it is the first topic on the list of what to learn next.

### Test the part with the rule

You do not want to wait a week to find out whether the label appears on the right day. A test can choose the date. The method gets \`today\` as a parameter for exactly this reason: the page passes the real date, and a test passes any date it likes.

**\`conftest.py\`** is the same as in lesson [7.2](#/lesson/m7-2). It gives the tests their own database:

\`\`\`python
${CONFTEST}\`\`\`

The tests are in **\`test_app.py\`**. The first three need no database and no page: they make a plant in memory and ask the method. Install pytest with \`python -m pip install pytest\`, and run \`python -m pytest -v\`:`,
        code: {
          lang: 'python',
          file: 'test_app.py',
          src: TESTS,
          run: {
            pytest: true,
            args: '-v',
            files: { 'app.py': V2_APP, 'conftest.py': CONFTEST, 'templates/index.html': V2_INDEX },
            expect: { passed: 5 }
          },
          notes: {
            1: ['Imports `date`.', 'The tests make their own dates.'],
            3: ['Imports the model.', '`conftest.py` runs first, so the app already has its test database.'],
            6: ['A watering before the new year, a check after it.', 'The change of month and year is the place where home-made counting goes wrong.'],
            7: ['Makes a plant in memory. It is not saved.', 'To test the counting, no database is needed.'],
            8: ['From 28 December to 3 January are 6 days, so 1 of the 7 is left.', 'Count it once on your fingers. The expected value must come from you, not from the program.'],
            11: ['The edge: exactly 7 days later.', 'One day too early or too late is the most likely mistake.'],
            12: ['The same plant as above.', 'Each test prepares its own data.'],
            13: ['0 days are left, so it is thirsty today.', 'The template asks for `<= 0`.'],
            16: ['A plant that was never watered.', 'The empty case.'],
            17: ['No `last_watered` is given, so it is `None`.', 'This is how every new plant starts.'],
            18: ['The rule we chose: it needs water now.', 'If somebody changes the rule by accident, this test fails.'],
            21: ['The main path, through the real pages.', 'It uses the fixture `client` from `conftest.py`.'],
            22: ['Adds a plant and follows the redirect.', '`page` is the list, as you would see it.'],
            23: ['The new plant has the label.', 'The method and the template work together.'],
            24: ['Presses the button.', 'The database is empty at the start of each test, so this plant has the number 1.'],
            25: ['The label is gone.', 'There is only one plant, so the text must not be on the page at all.'],
            26: ['And the days are full again.', 'A second check, for the number.'],
            29: ['Bad entries for the days.', 'Never trust a form.'],
            30: ['Nothing, a word, and the first numbers outside both limits.', 'One loop saves four nearly equal tests.'],
            31: ['Sends the bad entry.', 'The name is fine, so only the days can be the reason for a refusal.'],
            32: ['Each one is refused.', 'If one is not, the report shows which value it was.'],
            33: ['And nothing was saved.', 'A refusal that saves the plant all the same would be a bug.']
          }
        }
      }
    ],
    code: {
      lang: 'python',
      flask: true,
      file: 'app.py',
      src: V2_APP,
      files: { 'templates/index.html': V2_INDEX, 'static/style.css': CSS },
      requests: [
        { method: 'GET', path: '/', expect: { status: 200, contains: 'No plants yet.' } },
        { method: 'POST', path: '/add', data: { name: 'Fern', every_days: '7' }, expect: { status: 302, location: '/' } },
        { method: 'POST', path: '/add', data: { name: 'Cactus', every_days: '21' }, expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['<strong>Fern</strong>', 'Thirsty today', 'Last watered: not yet'] } },
        { method: 'POST', path: '/plant/1/water', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Days left: 7', 'Thirsty today'] } },
        { method: 'POST', path: '/plant/2/water', expect: { status: 302, location: '/' } },
        { method: 'GET', path: '/', expect: { status: 200, contains: ['Days left: 7', 'Days left: 21'] } },
        { method: 'POST', path: '/add', data: { name: 'Basil', every_days: 'often' }, expect: { status: 400, contains: ['Please type the days as a whole number', 'value="Basil"', 'value="often"'] } },
        { method: 'POST', path: '/add', data: { name: 'Basil', every_days: '0' }, expect: { status: 400, contains: 'from 1 to 60' } },
        { method: 'GET', path: '/plant/1/water', expect: { status: 405 } },
        { method: 'POST', path: '/plant/99/water', expect: { status: 404 } }
      ],
      notes: {
            1: ['Imports Python\'s `os` module.', 'Needed for `os.environ` in the database setting.'],
            2: ['Imports `date`.', 'For today\'s date.'],
            4: ['Imports the Flask tools.', 'Nothing new here since version 1.'],
            5: ['Imports Flask-SQLAlchemy.', 'It connects Flask to the database.'],
            7: ['Creates the app.', 'Everything else is attached to it.'],
            8: ['Takes the database address from outside if there is one, and otherwise uses the file.', '`conftest.py` sets it, so that the tests never touch your real plants.'],
            10: ['Creates the `db` object.', 'It must come after the setting.'],
            13: ['The model `Plant`.', 'One object is one plant.'],
            14: ['The primary key.', 'The buttons use it in their addresses.'],
            15: ['The name, required.', 'Unchanged.'],
            16: ['The date of the last watering, which may be empty.', 'Unchanged. The method below has to think of the empty case.'],
            17: ['**New:** after how many days the plant wants water again. Required.', 'Every plant is different. An old database needs `upgrade_v2.py` to get this column.'],
            19: ['**New:** a method. It answers "how many days are left?" for this plant.', 'It gets `today` from outside. So a test can ask about any day.'],
            20: ['Was the plant never watered?', 'Without this question, the next lines would subtract `None` and crash.'],
            21: ['Then it needs water now.', 'This is a decision about the app. The test `test_new_plant_needs_water_at_once` writes it down.'],
            22: ['Subtracts the two dates and takes the number of days.', 'You found this in the documentation: a date minus a date is a `timedelta`, and `.days` is its number of days.'],
            23: ['The allowed days minus the days that have passed.', '`0` means "today". A negative number means "late".'],
            26: ['Opens an application context.', 'Start-up code needs one.'],
            27: ['Creates the table if it is missing.', 'It does not add the new column to an old table.'],
            30: ['The check now looks at two fields.', 'All rules stay in one place.'],
            31: ['Is the name empty?', 'Unchanged.'],
            32: ['The message for that case.', 'Unchanged.'],
            33: ['Is the name too long?', 'Unchanged.'],
            34: ['The message for that case.', 'Unchanged.'],
            35: ['**New:** tries something that can fail.', 'A form always sends text, and the text may not be a number.'],
            36: ['Turns the text into a whole number.', '`"7"` becomes `7`. `"often"` and an empty text raise a `ValueError`.'],
            37: ['Catches exactly that error.', 'A wrong entry should give a message and not a crash.'],
            38: ['The message for that case.', 'It gives an example of a good entry.'],
            39: ['Is the number outside the allowed range?', '`0` or `-5` days make no sense, and 60 is long enough for a cactus in winter.'],
            40: ['The message for that case.', 'It names both limits.'],
            41: ['No problem was found.', 'The route may save the plant.'],
            44: ['Builds the page. The new default `"7"` fills the second field.', 'A week is a good start for many plants, and you can change it.'],
            45: ['Prepares the question: all plants, by name.', 'Unchanged.'],
            46: ['Runs it and makes a list.', 'Unchanged.'],
            47: ['Renders the page. **New:** the template also gets today\'s date.', 'The template passes it on to `plant.days_left(today)`. So all plants are measured against the same day.'],
            48: ['The message and the typed values.', 'After a mistake, both fields keep what you typed.'],
            51: ['Registers the home page.', 'Unchanged.'],
            52: ['Its view function.', 'Unchanged.'],
            53: ['Shows the page without a message.', 'All defaults are used.'],
            56: ['Registers `/add` for POST only.', 'It changes data.'],
            57: ['The view function that adds a plant.', 'The form sends two fields now.'],
            58: ['Reads the name.', 'Unchanged.'],
            59: ['**New:** reads the days as text.', 'The check needs the original text, and so does the form when it is shown again.'],
            60: ['Checks both fields.', 'One call, one message.'],
            61: ['Was there a problem?', 'Unchanged.'],
            62: ['Shows the page again with the message and both values, and the status `400`.', 'Nothing is saved.'],
            63: ['Adds the plant, with the days as a number.', '`int(...)` cannot fail here, because `check_plant` has already tried it.'],
            64: ['Saves it.', 'Unchanged.'],
            65: ['Back to the list.', 'The new plant is there, and it is thirsty.'],
            68: ['Registers the address of the button.', 'Unchanged.'],
            69: ['The view function.', 'Unchanged.'],
            70: ['Loads the plant, or answers 404.', 'Unchanged.'],
            71: ['Sets the date to today.', 'The days left are not stored. They follow from this date.'],
            72: ['Saves the change.', 'Unchanged.'],
            73: ['Back to the list, where the plant is no longer thirsty.', 'Unchanged.'],
            76: ['Is this file started directly?', 'Tests import the file, so for them the answer is no.'],
            77: ['Starts the development server, without debug mode.', 'For your own computer only.']
          }
    },
    walkthrough: `You have added a fern that wants water every 7 days. The page says "Thirsty today", and you press **Watered today**. This is what happens:

1. **The browser sends \`POST /plant/1/water\`.** The address comes from \`url_for('water_plant', plant_id=plant.id)\` in the template. The form has no fields, because the address says everything.
2. **Flask finds the route** and calls \`water_plant(1)\`. \`db.get_or_404(Plant, 1)\` loads the row. For a number that does not exist, the visit would end here with a 404.
3. **The date changes.** \`plant.last_watered = date.today()\` changes the object, and \`db.session.commit()\` writes it into the database.
4. **Redirect.** The answer is \`302 FOUND\` with the address \`/\`. A refresh cannot send the form a second time.
5. **The browser sends \`GET /\`.** \`index()\` calls \`plants_page()\`, which loads all plants, sorted by name, and gives the template today's date.
6. **The template asks each plant:** \`plant.days_left(today)\`. For the fern, the last watering is today, so \`days_since\` is \`0\`, and \`7 - 0\` is \`7\`.
7. **\`7 <= 0\` is false,** so the template shows "Days left: 7" and not the label.

Tomorrow the same page shows 6, although nobody has touched the database. The app stores only the **facts** (the date, and the number of days) and works out the rest at every visit. A stored "days left" would be wrong the next morning.

When everything works, save it:

\`\`\`terminal
(.venv) $ python -m pytest
(.venv) $ git add .
(.venv) $ git commit -m "Version 2: show which plants are thirsty"
\`\`\`

Then the round starts again: use it, find out what is missing, choose **one** thing.`,
    output: `Practice browser, in order:

/ : "Plant Care" and "No plants yet. Add your first one below."
Add "Fern" with 7 days, and "Cactus" with 21 days: both are in the list, with the orange label "Thirsty today" and "Last watered: not yet"
Press Watered today on the fern: "Days left: 7" and "Last watered:" with today's date. The cactus is still thirsty
Press Watered today on the cactus: "Days left: 21"
/plant/1/water in the address bar: "Method Not Allowed"

Server log (practice area):
GET /  →  200 OK
POST /add  form: {"name":"Fern","every_days":"7"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /add  form: {"name":"Cactus","every_days":"21"}  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /plant/1/water  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
POST /plant/2/water  →  302 FOUND
  (redirect: the browser now visits /)
GET /  →  200 OK
GET /plant/1/water  →  405 METHOD NOT ALLOWED

Then change type="number" to type="text" in templates/index.html and press Run app again. Now the browser lets you type a word.
Add "Basil" with the days "often": the same page with a red box "Please type the days as a whole number, for example 7.", and both values still in the form. The server log says:
POST /add  form: {"name":"Basil","every_days":"often"}  →  400 BAD REQUEST`,
    mistakes: [
      {
        title: 'Version 1 is too big',
        md: `Compare two lists for the same idea:

| Too big | Small enough |
|---|---|
| accounts, plants, photos, reminders by email, a plant encyclopedia, a phone app | add a plant, see the date, press the button |

The left list is not wrong. It is the plan for a year. As a first version, it often ends like this: after three weeks there is a login page, half of an upload, and nothing you can use.`,
        error: '(no error message: the app is never ready to use)',
        fix: 'Ask of each feature: **is the app useless without it?** Move everything else to "later". If version 1 still needs more than two or three evenings, cut again. Good candidates for "later" are accounts, uploads, email, and everything with the word "also" in it. When an idea will not leave you alone, write it on the list. Then it is safe, and you can go on.'
      },
      {
        title: 'The model has a new column, and the old database does not (OperationalError)',
        md: 'You add `every_days` to the model, start the app, and the page fails. In the practice area it works, because the database is new each time. This is the end of the real traceback, from version 2 with the `plants.db` of version 1:',
        code: {
          lang: 'text',
          src: `the table from version 1:   id | name | last_watered
version 2 asks for:         id | name | last_watered | every_days`
        },
        error: `sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such column: plant.every_days
[SQL: SELECT plant.id, plant.name, plant.last_watered, plant.every_days
FROM plant ORDER BY plant.name]
(Background on this error at: https://sqlalche.me/e/21/e3q8)`,
        fix: 'Do not delete the file if you want to keep the data. Stop the server, make a copy of `instance/plants.db`, and run `upgrade_v2.py` once. Is there nothing in the database that you will miss? Then deleting the file is still the shortest way.'
      },
      {
        title: 'Forgetting the empty case (TypeError)',
        md: 'The counting works for the plant you try it with. Then a new plant arrives that was **never** watered, and its date is `None`. This small program shows it. The first call works and prints 5. The second one fails:',
        code: { lang: 'python', src: NONE_APP },
        error: `Traceback (most recent call last):
  File "main.py", line 10, in <module>
    print(days_left(7, None, date(2026, 12, 22)))
          ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "main.py", line 5, in days_left
    days_since = (today - last_watered).days
                  ~~~~~~^~~~~~~~~~~~~~
TypeError: unsupported operand type(s) for -: 'datetime.date' and 'NoneType'`,
        fix: 'Read it as: "I cannot subtract nothing from a date." For every column that may be empty, ask **what should happen then?** That is a decision about your app, and Python cannot make it for you. Here the answer is "a new plant needs water today", so the function returns 0.',
        fixed: {
          lang: 'python',
          src: `from datetime import date


def days_left(every_days, last_watered, today):
    if last_watered is None:
        return 0
    days_since = (today - last_watered).days
    return every_days - days_since


print(days_left(7, date(2026, 12, 20), date(2026, 12, 22)))
print(days_left(7, None, date(2026, 12, 22)))`
        }
      },
      {
        title: 'Following an old tutorial (AttributeError)',
        md: 'You find a nice Flask tutorial, type everything exactly as shown, and it fails at once. You did nothing wrong. The tutorial is from the time before Flask 2.3 (2023), and this part of Flask no longer exists:',
        code: { lang: 'python', flask: true, file: 'app.py', src: OLD_APP },
        error: `Traceback (most recent call last):
  File "app.py", line 10, in <module>
    @app.before_first_request
     ^^^^^^^^^^^^^^^^^^^^^^^^
AttributeError: 'Flask' object has no attribute 'before_first_request'. Did you mean '.before_request' instead of '.before_first_request'?`,
        fix: 'When something no longer exists, look it up in the list of changes of the project. Flask has [such a page](https://flask.palletsprojects.com/en/stable/changes/). Search it for `before_first_request`, and you read that it was removed, and that set-up code should run when the app is created. **Be careful with "Did you mean".** Python only looks for a similar name. `before_request` exists, but it would run the code before **every** request. And do not install an old Flask to make an old tutorial work: an old version misses the security repairs that came later.',
        fixed: { lang: 'python', flask: true, file: 'app.py', src: OLD_FIXED, requests: [{ method: 'GET', path: '/', expect: { status: 404 } }] }
      },
      {
        title: 'A quick fix that opens a door (ArgumentError)',
        md: 'You want a search for your plants, and an answer from the internet or from an AI assistant gives you this query. SQLAlchemy refuses it:',
        code: {
          lang: 'python', flask: true, file: 'app.py', src: FSTR_APP,
          requests: [{ method: 'GET', path: '/search?q=fern' }]
        },
        error: `sqlalchemy.exc.ArgumentError: Textual SQL expression 'SELECT name FROM plant WH...' should be explicitly declared as text('SELECT name FROM plant WH...')`,
        fix: 'The tempting fix is to do what the message says: wrap the string in `db.text(...)`. The error disappears, the search works, and your app now has the [[SQL injection|sql injection]] hole from lesson [7.4](#/lesson/m7-4), because what the visitor types is still glued into the SQL. **"It works now" is not the same as "it is right".** Before you accept a fix, ask what the message is protecting you from. Here the good way is the one you already know:',
        fixed: {
          lang: 'python', flask: true, file: 'app.py', src: FSTR_FIXED,
          requests: [
            { method: 'GET', path: '/search?q=fern', expect: { status: 200, json: { names: ['Fern'] } } },
            { method: 'GET', path: '/search?q=%25', expect: { status: 200, json: { names: [] } } }
          ]
        }
      }
    ],
    project: {
      title: 'choose your own app',
      md: `Your turn. In lesson [0.3](#/lesson/m0-3) you wrote down **one app you would love to build**. Look for that note. If you still like the idea, take it: your own wish is the best reason to continue on a rainy Tuesday. If not, choose one of these ten, or change one until it fits your life.

"Look up" tells you which lessons help. "Watch out" names the point where this app could go wrong.

### Level 1: one table or none, no accounts

#### 1. Paint calculator (home)

Type the width and height of a wall, and see how many liters of paint you need.

- **Look up:** [4.4](#/lesson/m4-4), [4.6](#/lesson/m4-6), [7.2](#/lesson/m7-2)
- **First version:** one form, one result, no database.
- **Next steps:** subtract doors and windows; a second coat; several walls.
- **Watch out:** \`0\`, negative numbers, and a comma instead of a point. It stores nothing, so it is a good first app to publish.

#### 2. Which game tonight? (hobby)

You type "4 players, 30 minutes", and the app shows the board games on your shelf that fit.

- **Look up:** [5.4](#/lesson/m5-4), [6.1](#/lesson/m6-1)
- **First version:** add a game (name, fewest and most players, minutes), and filter the list.
- **Next steps:** a button that picks one at random; note when you last played it.
- **Watch out:** the fewest players must not be more than the most. Check it on the server.

#### 3. What's on (school or club)

A public page with the next dates of your club. Past dates disappear by themselves.

- **Look up:** [2.7](#/lesson/m2-7), [4.4](#/lesson/m4-4), [7.5](#/lesson/m7-5)
- **First version:** the dates are a list in a Python file, as in Daily Quote. You change the file and deploy it.
- **Next steps:** a page for each event; a JSON address for other programs.
- **Watch out:** names, phone numbers, and photos of members do not belong on a public page unless they agree. For a children's group, ask the people in charge before you publish times and places.

### Level 2: two tables, or some JavaScript

#### 4. Word trainer (school)

Flash cards for a language or a subject.

- **Look up:** [5.4](#/lesson/m5-4) (relationships), [6.3](#/lesson/m6-3)
- **First version:** one set of cards, and a page that shows a word and, after a click, the answer.
- **Next steps:** several sets; show the cards you got wrong more often; load the next card with \`fetch()\`.
- **Watch out:** do not publish whole word lists copied from a school book. They belong to somebody.

#### 5. Trail log (hobby)

Your hikes, runs, or bike rides, with a total.

- **Look up:** [5.4](#/lesson/m5-4), [6.1](#/lesson/m6-1)
- **First version:** add a tour (date, name, kilometers), and see the list and the total.
- **Next steps:** totals by month; a second table for routes you repeat; download everything as a file.
- **Watch out:** routes and times show where you live and when you are away. Keep it at home.

#### 6. Who has my drill? (home)

Things you own, and who has borrowed them.

- **Look up:** [5.4](#/lesson/m5-4), [5.5](#/lesson/m5-5)
- **First version:** things and loans, with "lent on" and "returned on".
- **Next steps:** show what has been away for more than a month; keep the history of each thing.
- **Watch out:** you store something about **other people**. Initials are enough, and the app stays on your computer.

#### 7. A quiz with its own API (school)

An [[API|api]] that hands out questions, and a page that plays the quiz.

- **Look up:** [3.4](#/lesson/m3-4), [6.3](#/lesson/m6-3), [7.2](#/lesson/m7-2)
- **First version:** ten questions, one at a time, and a score at the end.
- **Next steps:** topics; a page for adding questions, only on your own computer.
- **Watch out:** if the API sends the right answer together with the question, anybody can read it in the Network panel. Let the server check the answer.

### Level 3: accounts and other people (repeat 6.2 and 7.4 first)

#### 8. Menu of the day (small business)

A café changes its menu every morning. Everybody can read it, and only the owner can change it.

- **Look up:** [6.2](#/lesson/m6-2), [7.4](#/lesson/m7-4), [7.5](#/lesson/m7-5)
- **First version:** one owner account that you create with a small script, no page for signing up, and a list of dishes.
- **Next steps:** prepare tomorrow's menu; mark a dish as sold out.
- **Watch out:** a wrong price or a wrong word about allergies can harm real people. Leave allergies to the staff, and let the owner check the page before it goes online.

#### 9. Shared shopping list (home)

The people in one home share a list.

- **Look up:** [6.2](#/lesson/m6-2), [7.4](#/lesson/m7-4)
- **First version:** accounts, and **one** list for everybody.
- **Next steps:** several households, each with its own list; see who added what.
- **Watch out:** with several households, **every** route must check that this person belongs to this list. Forget it once, and strangers can read along.

#### 10. Book a time slot (club or small business)

A repair café or a music teacher offers times, and people book one.

- **Look up:** [6.2](#/lesson/m6-2), [7.2](#/lesson/m7-2), [7.4](#/lesson/m7-4)
- **First version:** you enter the free times, and a visitor books one with a **made-up** name.
- **Next steps:** cancel a booking; delete old bookings after a week.
- **Watch out:** two people can press "Book" at the same moment. A \`unique\` rule in the database stops the second one. Real names and phone numbers are personal data, and many countries have laws about them, such as the GDPR in the European Union. Find out the rules before a real person types a real name.

:::warn What to leave alone for now
Do not start with an app that stores **health or money details, identity documents, or private messages between other people**, not even for friends. The same goes for a shop with payments, a password manager, or an app for children. A mistake in the plant app costs a plant. A mistake here hurts somebody who trusted you. Such apps need people who know the law and who test the security.
:::

### What to learn next, and what can wait

This course left things out on purpose, so that you could finish it. You do not need all of this at once. **Learn a topic when your project asks for it.** The order is a suggestion:

| Topic | What it is | Learn it when... |
|---|---|---|
| **1. Migrations.** Start here: [Flask-Migrate](https://flask-migrate.readthedocs.io/en/latest/) | a tool that changes your tables and keeps the data. You did it by hand today | you would be sad to lose your data |
| **2. More SQL.** Start here: [SQLBolt](https://sqlbolt.com/) | more about joins, and \`GROUP BY\` for totals per month or per person. SQL has been in use for decades and works with every programming language | you want numbers from your data |
| **3. PostgreSQL.** Start here: [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html) | a [[database server|postgresql]]. Your models stay almost the same | your host does not keep files, or many people write at once |
| **4. CSS layout.** Start here: [MDN: CSS layout](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout) | flexbox, grid, and pages that fit a phone | your page looks bad on a phone. You can do this at any time |
| **5. More JavaScript.** Start here: [javascript.info](https://javascript.info/) | pages that react without loading again | you want more than one or two \`fetch()\` calls. Learn plain JavaScript before a framework such as React |
| **6. A bigger structure.** Start here: [Flask tutorial](https://flask.palletsprojects.com/en/stable/tutorial/) | \`create_app()\` and [[blueprints|blueprint]], which spread an app over several files | you get lost in your \`app.py\` |
| **7. More testing.** Start here: [pytest](https://docs.pytest.org/en/stable/), then [GitHub Actions](https://docs.github.com/en/actions/get-started/quickstart) | more of pytest, and [[continuous integration]]: GitHub runs your tests after each push | you are afraid to change something |
| **8. Type hints.** Start here: [mypy: cheat sheet](https://mypy.readthedocs.io/en/stable/cheat_sheet_py3.html) | notes such as \`def days_left(self, today: date) -> int:\`. Python does not enforce them. Your editor, and tools such as mypy, use them to find mistakes | your project has several files, or you try FastAPI (lesson [8.1](#/lesson/m8-1)) |
| **9. Docker.** Start here: [Docker: what is a container?](https://docs.docker.com/learn/content/what-is-a-container/) | a program that packs an app with everything it needs into a [[container]], so that it runs the same way everywhere | a host or a team asks for it. **It can wait:** in lesson 7.5 you put an app online without it |

And another framework? Lesson [8.1](#/lesson/m8-1) compares FastAPI and Django with Flask. Finish one Flask project of your own first. After that, a second framework is easier, because you will recognize the parts.

Three more gaps are there on purpose: **payments, password reset by email, and file uploads.** Half-knowledge there can hurt other people. When you need one of them, start with the [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/), and use a well-known package or service instead of your own invention.`
    },
    exercise: {
      md: `This is the last exercise. It has two parts, and the first one matters more.

### Part 1: plan your own project (about 30 minutes)

Copy this and fill it in for **your** app. Save it as \`PLAN.md\` in a new project folder.

\`\`\`text
PROJECT PLAN

 1. One sentence:   This app lets ____ (who) ____ (do what),
                    so that ____ (why).
 2. Every feature I can think of:
 3. Version 1 (at most 3 of them):
 4. Later:
 5. What the app must remember (table, columns, may it be empty?):
 6. Routes (address, GET or POST, what it does):
 7. Sketch of the main page (on paper)
 8. Steps, each one runs:   a) ____   b) ____   c) ____
 9. People: whose data is this? What if a stranger saw it?
    It lives:  [ ] at home   [ ] on the internet
10. Version 1 is done when I can ____
11. My first step is ____, on ____ (day) at ____ (time)
\`\`\`

### Part 2: version 3 of the plant app

One plant did not make it. The next feature, in one sentence: **"I can remove a plant from the list."**

This time there are no TODO comments. The workspace holds version 2. Decide yourself what has to change, and in which files. You are done when:

1. each plant has a **Remove** button, and pressing it removes this plant and no other,
2. opening the same address in the address bar removes nothing (you get a \`405\`),
3. removing a plant that does not exist gives a \`404\`.`,
      starter: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: V2_APP,
        files: { 'templates/index.html': V2_INDEX, 'static/style.css': CSS },
        requests: [
          { method: 'GET', path: '/', expect: { status: 200, contains: 'No plants yet.' } }
        ]
      },
      hints: [
        'For the plan: if you cannot decide, take the smaller idea. If your version 1 has the word "account" in it, ask yourself whether version 1 can be for you alone.',
        'For the code, start on paper: which address, which method, which files? Then look for something in the app that is almost the same. `water_plant` also takes one plant by its number, changes the database, and goes back to the list.',
        'You need one new route with `methods=["POST"]`, and one new `<form>` in `templates/index.html`, inside the loop. To delete a row: `db.session.delete(plant)`, and then do not forget the commit (lesson [5.5](#/lesson/m5-5)).'
      ],
      solution: {
        lang: 'python',
        flask: true,
        file: 'app.py',
        src: V3_APP,
        files: { 'templates/index.html': V3_INDEX, 'static/style.css': CSS },
        requests: [
          { method: 'POST', path: '/add', data: { name: 'Fern', every_days: '7' }, expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/add', data: { name: 'Cactus', every_days: '21' }, expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/plant/1/remove', expect: { status: 405 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: ['<strong>Fern</strong>', '<strong>Cactus</strong>', '/plant/1/remove'] } },
          { method: 'POST', path: '/plant/2/remove', expect: { status: 302, location: '/' } },
          { method: 'POST', path: '/plant/2/remove', expect: { status: 404 } },
          { method: 'GET', path: '/', expect: { status: 200, contains: '<strong>Fern</strong>' } },
          { method: 'POST', path: '/plant/1/remove', expect: { status: 302, location: '/' } },
          { method: 'GET', path: '/', expect: { status: 200, contains: 'No plants yet.' } }
        ]
      },
      solutionMd: `The code above is the complete \`app.py\`. The new part is \`remove_plant\`. The complete **\`templates/index.html\`** has one more form inside the loop:

\`\`\`html
${V3_INDEX}\`\`\`

Why it is built this way: removing changes data, so it is a \`POST\` route with a form and a button, and never a link. \`get_or_404\` answers for plants that do not exist. The table did not change, so this time your database needs no upgrade.

On your own computer, add a test for it at the end of \`test_app.py\`, run all tests, and commit:

\`\`\`python
${V3_TEST}\`\`\`

Did you ask yourself "What if I press Remove by accident?" A page that asks "Are you sure?" would be a good version 4.

### A filled-in plan

In lesson 0.3, the example wish was a page for a running club, where members log their kilometers and see a leaderboard. Look at what happens to that wish when it becomes a plan:

\`\`\`text
PROJECT PLAN

 1. One sentence:   This app lets me log my runs, so that I can see
                    how far I run.
 2. Every feature I can think of:
                    log a run, list of runs, total per week,
                    accounts for all members, leaderboard, photos,
                    a map of the route, a reminder by email
 3. Version 1:      log a run, list of runs (newest first)
 4. Later:          total per week (version 2), then accounts and
                    the leaderboard. No map: it shows where we live.
 5. Remember:       table run: id, day (date, required),
                    km (number, required, more than 0)
 6. Routes:         /      GET   the list and the form
                    /add   POST  check and save a run
 7. Sketch:         on paper
 8. Steps:          a) a page with two made-up runs
                    b) the table, and the list from the database
                    c) the form with its checks, two tests
                    (a commit after each step)
 9. People:         my own training. It lives at home.
                    Before other members join: ask them, repeat 6.2,
                    and go through the checklist from 7.4.
10. Done when I can: log today's run, restart the app, and still
                    see it.
11. First step:     folder, .venv, and step a), on Saturday at 10:00
\`\`\`

The club is not forgotten. It is in line 4. But the first version is for one person, needs one table, and can be finished in a weekend. Your plan will look different, and that is right. Two things should be the same: line 3 is short, and line 11 has a day and a time.`
    },
    quiz: [
      {
        q: 'You want to build a recipe app. Which list is the best version 1?',
        answer: 2,
        options: [
          ['Accounts, recipes with photos, comments, and a shopping list', 'That is a fine plan for a year. As version 1, it means many weeks without anything you can use.'],
          ['A beautiful home page with a logo, and "coming soon" in the middle', 'It is quick, but nobody can do anything with it. A first version must be useful.'],
          ['Add a recipe, see the list, open one recipe', 'Yes. It is small, and you can cook with it tonight. Everything else goes on the list for later.'],
          ['The complete database for all features, and no pages yet', 'You would be guessing what the later features need. Build the table for the features you have, and change it when you need to.']
        ]
      },
      {
        q: 'You have used your app at home for a month. You add a column to a model, and now the page fails with `no such column`. You want to keep your data. What do you do?',
        answer: 0,
        options: [
          ['Stop the server, copy the database file, and add the column with `ALTER TABLE` or a migration tool.', 'Yes. The table changes, the rows stay, and the copy protects you if something goes wrong.'],
          ['Delete the file in `instance/` and start again.', 'The error would disappear, and your data with it. That is fine for test data only.'],
          ['Call `db.create_all()` a second time.', 'It creates tables that are missing. It never changes a table that exists.'],
          ['Remove the new column from the page, and leave it in the model.', 'The error comes from the query, and the query asks for every column of the model, whether the page shows it or not.']
        ]
      },
      {
        q: 'You search for "Flask search form" and find four answers. Which one do you trust most?',
        answer: 3,
        options: [
          ['The one with the shortest code. It puts the search word into the SQL with an f-string.', 'That is the open door from lesson 7.4. Short is not the same as safe.'],
          ['The one from 2014 with the most likes.', 'Likes add up over the years. The answer may be about a Flask that no longer exists.'],
          ['The one that says: "If you get an error, switch off the check."', 'A fix that switches off a check hides the problem. Look for the one that repairs the cause.'],
          ['The one that names its Flask version, uses `db.select(...)`, and explains why.', 'Yes. It has a version, a safe query, and a reason you can check.']
        ]
      },
      {
        q: 'An AI assistant gives you 40 lines of code. You paste them in, and the page works. What is the next step?',
        answer: 1,
        options: [
          ['Commit it. It works, so it is right.', 'It works for the one case you tried. An open door also looks fine until somebody uses it.'],
          ['Read it line by line, look up what you do not know, and test it with bad input.', 'Yes. You are responsible for the code in your app. If you cannot explain a line, you do not know yet whether it belongs there.'],
          ['Ask the same assistant whether the code is correct, and trust the answer.', 'Asking for weak spots can help, but the assistant can be wrong a second time. Your tests and the official documentation are better judges.'],
          ['Delete it, because code from an AI is always bad.', 'Not always. It can be good, old, or wrong, like any answer from the internet. So check it.']
        ]
      },
      {
        q: 'Which message has the best chance of a helpful answer in a forum?',
        answer: 2,
        options: [
          ['"URGENT!!! App broken, please help me today!"', 'Nobody knows what is broken, and pressure does not help.'],
          ['"Here is a link to my whole project. Can you find the mistake?"', 'That is hours of work for a stranger. Make it small first.'],
          ['"I expected 0 days, but I get this TypeError. Here are a few lines that show it, the full traceback, and my Python version."', 'Yes. The reader can run it, see the problem, and answer quickly.'],
          ['"Here is a photo of my screen."', 'A picture cannot be copied, searched, or run. Paste the code and the traceback as text.']
        ]
      }
    ],
    recap: [
      '**From an idea to an app:** one sentence, a list of features cut to at most three, a sketch, small steps that each run, check, commit, use it. Then choose the next feature.',
      '**Version 1 is finished and useful, not complete.** For each feature, ask: is the app useless without it?',
      'When your data matters, do not delete the database for a new column. Copy it, then change the table with a **migration**.',
      '**Looking things up is part of the work:** find it in the official documentation, try it in three lines, then use it. Judge every answer by its date, its version, its SQL, and its reasons.',
      '**Ask well:** what you want, what you expected, what happened, and a small example with the full traceback. AI assistants are fast helpers that can be wrong. Run what they give you, understand it, check it, and never paste secrets.',
      'Before other people use an app, go through **Doors, People, Secrets, Settings**. "It stays at home" is a good answer, too.',
      '**Then and now.** In lesson [0.1](#/lesson/m0-1), you changed the text in a `print()`. In this lesson you read a complete app with a database, line by line, and added a feature without being told the steps. You can plan an app, build it, test it, protect it, and put it online. There is a lot that you do not know yet. That is also true for people who have done this for twenty years.',
      '**You will forget things,** some of them by next week. That is normal, and it does not mean that you did not learn them. You know that they exist and where to look, and the second time is faster. The lessons and the glossary stay here.',
      '**This week:** choose a day and a time, and give your project 45 minutes. Make the folder, the virtual environment, and one page that shows two made-up entries from a list. Commit it. That is a real beginning, and you know how to do every part of it. Have a good trip.'
    ]
  };
})();
