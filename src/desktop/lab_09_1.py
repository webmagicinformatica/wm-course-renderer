# Lab 09-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner has the 06-compose folder from labs 7 and 8 and copies it here.
SETUP = r'''
mkdir -p ~/docker-lab/06-compose/api/app ~/docker-lab/06-compose/web; cd ~/docker-lab/06-compose
printf 'fastapi==0.168.4\nuvicorn==0.58.0\npsycopg[binary]==3.3.11\nredis==8.2.1\n' > api/requirements.txt
printf '.env\n.git\n__pycache__\n' > api/.dockerignore
cat > api/Dockerfile <<'P'
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
P
cat > api/app/main.py <<'P'
import os
import socket

import psycopg
import redis
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Shop API")

DATABASE_URL = os.getenv("DATABASE_URL", "")
REDIS_URL = os.getenv("REDIS_URL", "")

# Used when no DATABASE_URL is set, so the API also runs on its own.
MEMORY = [
    {"id": 1, "name": "Coffee mug", "price": 8.5},
    {"id": 2, "name": "Notebook", "price": 4.0},
]


class Product(BaseModel):
    name: str
    price: float


def db():
    conn = psycopg.connect(DATABASE_URL, autocommit=True)
    conn.execute(
        "CREATE TABLE IF NOT EXISTS products ("
        "id SERIAL PRIMARY KEY, name TEXT NOT NULL, price NUMERIC(10,2) NOT NULL)"
    )
    return conn


@app.get("/health")
def health():
    return {"status": "ok", "host": socket.gethostname()}


@app.get("/products")
def list_products():
    if not DATABASE_URL:
        return MEMORY
    with db() as conn:
        rows = conn.execute("SELECT id, name, price FROM products ORDER BY id").fetchall()
    return [{"id": r[0], "name": r[1], "price": float(r[2])} for r in rows]


@app.post("/products", status_code=201)
def add_product(p: Product):
    if not DATABASE_URL:
        item = {"id": len(MEMORY) + 1, "name": p.name, "price": p.price}
        MEMORY.append(item)
        return item
    with db() as conn:
        row = conn.execute(
            "INSERT INTO products (name, price) VALUES (%s, %s) RETURNING id",
            (p.name, p.price),
        ).fetchone()
    return {"id": row[0], "name": p.name, "price": p.price}


@app.get("/visits")
def visits():
    if not REDIS_URL:
        return {"visits": None}
    count = redis.Redis.from_url(REDIS_URL).incr("visits")
    return {"visits": count, "host": socket.gethostname()}
P
cat > web/nginx.conf <<'P'
server {
    listen 80;

    # Docker's embedded DNS: look up "api" again every few seconds,
    # so new or replaced API containers are found.
    resolver 127.0.0.11 valid=5s;
    set $api_upstream http://api:8000;

    location / {
        root /usr/share/nginx/html;
        index index.html;
    }

    location /api/ {
        rewrite ^/api/(.*)$ /$1 break;
        proxy_pass $api_upstream;
    }
}
P
cat > web/index.html <<'P'
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shop</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; }
    li { margin: 0.3rem 0; }
    .muted { color: #666; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>Shop</h1>
  <ul id="products"><li>Loading...</li></ul>
  <p class="muted" id="visits"></p>
  <script>
    fetch("/api/products").then(r => r.json()).then(items => {
      const list = document.getElementById("products");
      list.innerHTML = items.length ? "" : "<li>No products yet.</li>";
      for (const p of items) {
        const li = document.createElement("li");
        li.textContent = p.name + ": " + p.price.toFixed(2);
        list.appendChild(li);
      }
    });
    fetch("/api/visits").then(r => r.json()).then(v => {
      document.getElementById("visits").textContent =
        "Visits: " + v.visits + " (served by " + v.host + ")";
    });
  </script>
</body>
</html>
P
cat > compose.yaml <<'P'
services:
  web:
    image: nginx:1.30
    ports:
      - "8080:80"
    volumes:
      - ./web/index.html:/usr/share/nginx/html/index.html:ro
      - ./web/nginx.conf:/etc/nginx/conf.d/default.conf:ro

  api:
    build: ./api
    environment:
      DATABASE_URL: postgresql://postgres:example@db/postgres
      REDIS_URL: redis://cache
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: example
    volumes:
      - db-data:/var/lib/postgresql
    healthcheck:
      test: pg_isready -h localhost -U postgres
      interval: 2s
      retries: 10

  cache:
    image: redis:8

volumes:
  db-data:
P
docker compose pull -q --ignore-buildable; docker compose build -q
docker tag 06-compose-api 09-backup-api; docker rmi 06-compose-api
'''

BEATS = [
 ("t1", "Sooner or later, somebody deletes the wrong thing. Today you do it on purpose. You'll make a backup of a database, delete everything, and then bring it all back.", [S("title")]),
 ("t2", "You need a machine with Docker, and the shop from lab seven. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)], "You need a machine with Docker, and the shop from lab 7. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop."),
 ("a1", "You know that a volume keeps your data when a container is removed. But a volume can be deleted too, or the whole machine can break. So you also need a backup. That's a copy of your data, in a file, kept in another place.", [S("why", 1), ("at", "deleted"), S("why", 2), ("at", "backup"), S("why", 3)]),
 ("b1", "We make a copy of the shop's folder, so the old one stays as it is. And we start the shop.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab"), ("run", "cp -r 06-compose 09-backup"), ("run", "cd 09-backup"), ("run", "docker compose up -d")]),
 ("b2", "Add our two products.", [("run", "clear"), ("run", "curl --json '{\"name\": \"Coffee mug\", \"price\": 8.5}' localhost:8080/api/products; echo"), ("run", "curl --json '{\"name\": \"Notebook\", \"price\": 4.25}' localhost:8080/api/products; echo")]),
 ("b3", "And check them in the browser. This is the data we want to protect.", [("open_browser",), ("url", "localhost:8080")]),
 ("c1", "Postgres comes with its own backup tool, called P G dump. It writes everything that's in the database as text. Let's read the command before we run it.", [S("dump")], "Postgres comes with its own backup tool, called pg_dump. It writes everything that's in the database as text. Let's read the command before we run it."),
 ("c2", "Docker compose exec runs a command inside the database container. Dash T is needed, because the result goes to a file, and not to the screen. Clean means: when we restore, replace what's there. Then the user, and the name of the database. And the arrow at the end puts it all in a file on our machine.", [S("dump", 1), ("at", "file"), S("dump", 2), ("at", "Clean"), S("dump", 3), ("at", "user"), S("dump", 4), ("at", "arrow"), S("dump", 5)], "docker compose exec runs a command inside the database container. -T is needed, because the result goes to a file, and not to the screen. --clean means: when we restore, replace what's there. Then the user, and the name of the database. And the arrow at the end puts it all in a file on our machine."),
 ("c3", "It prints nothing, and that's good. But never trust a backup that you haven't looked at. Search the file for one of our products.", [("term",), ("run", "clear"), ("run", "docker compose exec -T db pg_dump --clean --if-exists -U postgres postgres > shop.sql"), ("at", "Search"), ("run", "ls -lh shop.sql"), ("run", "grep mug shop.sql")]),
 ("c4", "There's the coffee mug, with its price. So our products are in the file.", []),
 ("d1", "And now, the accident. Somebody wants to stop the shop, and adds dash V. You remember what that does. It deletes the volumes.", [("run", "clear"), ("at", "adds"), ("run", "docker compose down -v")], "And now, the accident. Somebody wants to stop the shop, and adds -v. You remember what that does. It deletes the volumes."),
 ("d2", "Start the shop again, as if nothing had happened.", [("run", "clear"), ("run", "docker compose up -d")]),
 ("d3", "Refresh. No products yet. The data is really gone. In a real shop, this is the moment when everybody goes very quiet.", [("sleep", 1), ("refresh",)]),
 ("e1", "But we have a backup. To restore it, we go the other way. P S Q L is the program that runs commands in Postgres. And this time the arrow points to the left. The file goes into the container.", [S("restore", 1), ("at", "program"), S("restore", 2), ("at", "arrow"), S("restore", 3)], "But we have a backup. To restore it, we go the other way. psql is the program that runs commands in Postgres. And this time the arrow points to the left. The file goes into the container."),
 ("e2", "Run it. Dash Q means quiet, so it doesn't print every step.", [("term",), ("run", "clear"), ("run", "docker compose exec -T db psql -q -U postgres postgres < shop.sql")], "Run it. -q means quiet, so it doesn't print every step."),
 ("e3", "And refresh. Everything is back. The coffee mug, and the notebook.", [("refresh",)]),
 ("e4", "Now you know that your backup works, because you've used it. That's the most important part. Many teams find out too late that their backup was empty.", []),
 ("f1", "Clean up. We can use dash V now, because this is only practice. The file with the backup is still here.", [("term",), ("run", "clear"), ("run", "docker compose down -v"), ("at", "file"), ("run", "ls")], "Clean up. We can use -v now, because this is only practice. The file with the backup is still here."),
 ("z1", "Let's go over it. A volume isn't a backup. P G dump writes the database to a file, and P S Q L brings it back.", [S("recap", 1), ("at", "dump"), S("recap", 2)], "Let's go over it. A volume isn't a backup. pg_dump writes the database to a file, and psql brings it back."),
 ("z2", "Keep the file on another machine. And test it, before you need it.", [S("recap", 3), ("at", "test"), S("recap", 4)]),
 ("z3", "Now your turn. Make a backup. Then add a third product, delete everything, and restore. Is the third product there? Why, or why not?", [S("try")]),
]

ZOOM = {
 "b3": [("check", 380, 40, 1160)],
 "c3": [("Search", 0, 40, 1440, "d1")],
 "d3": [("products", 380, 40, 1160)],
 "e3": [("Everything", 380, 40, 1160, "f1")],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Back up a database,<br>delete it, bring it back</h1><div class="sub">With PostgreSQL and Docker Compose.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="why"><h2>A volume isn't a backup</h2>
<div class="row" data-n="1"><span class="num">1</span><span>A <b class="y">volume</b> survives when a container is removed.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>But the volume itself <b class="bad">can be deleted</b>.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>A <b class="y">backup</b> is a copy in a file, in another place.</span></div></section>
<section id="dump"><h2>Make a backup</h2>
<div class="cmd" style="font-size:34px;line-height:1.6"><span data-h="1">docker compose exec</span> <span data-h="2">-T</span> db \<br>&nbsp; pg_dump <span data-h="3">--clean --if-exists</span> <span data-h="4">-U postgres postgres</span> \<br>&nbsp; <span data-h="5">&gt; shop.sql</span></div>
<div class="ex" data-n="1"><code>exec ... db</code><span>Run a command in the database container</span></div>
<div class="ex" data-n="2"><code>-T</code><span>The result goes to a file</span></div>
<div class="ex" data-n="3"><code>--clean</code><span>A restore replaces what's there</span></div>
<div class="ex" data-n="4"><code>-U</code><span>The user, then the database</span></div>
<div class="ex" data-n="5"><code>&gt;</code><span>Write it all into this file</span></div></section>
<section id="restore"><h2>Bring it back</h2>
<div class="cmd" style="font-size:34px;line-height:1.6">docker compose exec -T db \<br>&nbsp; <span data-h="2">psql -q -U postgres postgres</span> \<br>&nbsp; <span data-h="3">&lt; shop.sql</span></div>
<div class="ex" data-n="2"><code>psql</code><span>Runs commands in PostgreSQL</span></div>
<div class="ex" data-n="3"><code>&lt;</code><span>The file goes into the container</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>A volume <b class="bad">isn't</b> a backup.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y" style="font-family:JB">pg_dump</b> makes the file. <b class="y" style="font-family:JB">psql</b> brings it back.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Keep it on <b class="y">another machine</b>.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span><b class="y">Test it</b> before you need it.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Make a backup. Then add a <b class="y">third product</b>, delete everything, and restore.</p><p style="margin-top:26px">Is the third product there?</p></div></section>
"""
