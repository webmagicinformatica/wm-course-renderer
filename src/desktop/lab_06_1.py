# Lab 06-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner copies the app and the web page from the guide; compose.yaml is written in the video.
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
docker pull -q python:3.13-slim
'''
WEB = 'services:\n  web:\n    image: nginx:1.30\n    ports:\n      - "8080:80"\n    volumes:\n      - ./web/index.html:/usr/share/nginx/html/index.html:ro\n      - ./web/nginx.conf:/etc/nginx/conf.d/default.conf:ro\n\n'
API = '  api:\n    build: ./api\n    environment:\n      DATABASE_URL: postgresql://postgres:example@db/postgres\n      REDIS_URL: redis://cache\n    depends_on:\n      db:\n        condition: service_healthy\n\n'
DB = '  db:\n    image: postgres:18\n    environment:\n      POSTGRES_PASSWORD: example\n    volumes:\n      - db-data:/var/lib/postgresql\n'
HC = '    healthcheck:\n      test: pg_isready -h localhost -U postgres\n      interval: 2s\n      retries: 10\n\n'
CACHE = '   cache:\n    image: redis:8\n\n'
VOL = 'volumes:\n  db-data:\n'
CACHE_LINE = 30
BEATS = [
 ("t1", "In the last lab you typed long commands, made a network, and a volume. Imagine doing that for ten containers, every single day. Today you write it all down in one file, and start everything with one command.", [S("title")]),
 ("t2", "You need a machine with Docker. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Our shop gets bigger today. Four containers. Web shows a real page. A P I is our app. D B keeps the products. And cache, a small, fast store called Redis, counts the visitors.", [S("stack"), ("at", "Web"), S("stack", 1), ("at", "app"), S("stack", 2), ("at", "products"), S("stack", 3), ("at", "cache"), S("stack", 4)], "Our shop gets bigger today. Four containers. web shows a real page. api is our app. db keeps the products. And cache, a small, fast store called Redis, counts the visitors."),
 ("a2", "The tool for this is Docker Compose. It comes with Docker. You describe your containers in a file called compose dot yaml, and Compose does the rest. Each container in the file is called a service.", [S("compose", 1), ("at", "describe"), S("compose", 2), ("at", "rest"), S("compose", 3)], "The tool for this is Docker Compose. It comes with Docker. You describe your containers in a file called compose.yaml, and Compose does the rest. Each container in the file is called a service."),
 ("b1", "The app and the web page are in the guide, ready to copy. The Compose file, we write ourselves. So open the folder in the editor, with a new, empty file, called compose dot yaml.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/06-compose"), ("code", ". compose.yaml")], "The app and the web page are in the guide, ready to copy. The Compose file, we write ourselves. So open the folder in the editor, with a new, empty file, called compose.yaml."),
 ("b2", "First, the web service. You know all of these from docker run. The image. The port, which was dash P. And two files of ours, placed inside the container. The page itself, and the settings for the web server.", [("etype", WEB)], "First, the web service. You know all of these from docker run. The image. The port, which was -p. And two files of ours, placed inside the container. The page itself, and the settings for the web server."),
 ("b3", "Second, our app. Build means: make the image from this folder. Then the addresses of the database, and of the cache. And depends on: wait until the database is healthy, before you start the app.", [("etype", API)], "Second, our app. build means: make the image from this folder. Then the addresses of the database, and of the cache. And depends_on: wait until the database is healthy, before you start the app."),
 ("b4", "Third, the database. The image, the password, and the volume for its data. All just like last time.", [("etype", DB)]),
 ("b5", "And a health check, so Compose can tell when it's ready. Postgres brings its own little command for that.", [("etype", HC)]),
 ("b6", "Fourth, the cache. And at the bottom, the name of our volume. Save it. By the way, there's no network in this file. Compose makes one for us. And I've made one small mistake. Did you see it?", [("etype", CACHE), ("etype", VOL), ("save",)]),
 ("c1", "Before you start anything, let Compose check the file. An error, on purpose this time. It even says which line to look at.", [("term",), ("run", "clear"), ("run_fail", "docker compose config -q")]),
 ("c2", "In this kind of file, the spaces matter. Things that belong together must start in the same column. Web, A P I, and D B start after two spaces. But cache starts after three.", [("code", "compose.yaml"), ("goto", CACHE_LINE)], "In this kind of file, the spaces matter. Things that belong together must start in the same column. web, api, and db start after two spaces. But cache starts after three."),
 ("c3", "So take one space away, and save.", [("left", 6), ("at", "space"), ("erase", 1), ("save",)]),
 ("c4", "Check again. It prints nothing, and that's good. No news is good news.", [("term",), ("run", "clear"), ("run", "docker compose config -q")]),
 ("d1", "And now, the one command. Docker compose up. Dash D, for in the background, as always. It downloads the images, builds our app, makes the network and the volume, and starts the containers.", [("run", "docker compose up -d")], "And now, the one command. docker compose up. -d, for in the background, as always. It downloads the images, builds our app, makes the network and the volume, and starts the containers."),
 ("d2", "Everything is up. And for the database, it says healthy. Our app waited for that, because we asked it to. Let's see the list of services.", [("at", "list"), ("run", "clear"), ("run", "docker compose ps --format 'table {{.Service}}\\t{{.Status}}'")]),
 ("d3", "Four services, from one file. Now open the browser, at port eighty eighty. That's the port of our web container, the only one we opened to the outside.", [("at", "open"), ("open_browser",), ("url", "localhost:8080")], "Four services, from one file. Now open the browser, at port 8080. That's the port of our web container, the only one we opened to the outside."),
 ("d4", "There's our shop, with a real page. No products yet. And it counted its first visit.", []),
 ("d5", "Add two products. This time we send them through the website. The web container passes everything that starts with slash A P I on to the app.", [("term",), ("run", "clear"), ("run", "curl --json '{\"name\": \"Coffee mug\", \"price\": 8.5}' localhost:8080/api/products; echo"), ("run", "curl --json '{\"name\": \"Notebook\", \"price\": 4.25}' localhost:8080/api/products; echo")], "Add two products. This time we send them through the website. The web container passes everything that starts with /api on to the app."),
 ("d6", "Refresh. The products are in the shop, and the visit counter went up. All four containers are working together.", [("refresh",)]),
 ("e1", "If something is wrong, you know the routine: status, then logs. With Compose, you ask for the logs of one service by its name.", [("term",), ("run", "clear"), ("at", "ask"), ("run", "docker compose logs --tail 4 api")]),
 ("e2", "Done for today? Docker compose down. It stops and removes all the containers, and the network.", [("run", "clear"), ("at", "down"), ("run", "docker compose down")], "Done for today? docker compose down. It stops and removes all the containers, and the network."),
 ("e3", "And tomorrow, one command brings it all back.", [("run", "clear"), ("run", "docker compose up -d")]),
 ("e4", "Refresh. The products are still there, because the database has a volume. But look at the visits. They start at one again. The cache has no volume, so it forgot.", [("sleep", 2), ("refresh",)]),
 ("f1", "Now clean up. Down, with dash V, removes the volumes too. That deletes the products for good. So use it for practice, and never on a real database.", [("term",), ("run", "clear"), ("at", "removes"), ("run", "docker compose down -v")], "Now clean up. down, with -v, removes the volumes too. That deletes the products for good. So use it for practice, and never on a real database."),
 ("z1", "Let's go over it. One file describes all the containers. Up starts everything. Down removes everything.", [S("recap", 1), ("at", "Up"), S("recap", 2)]),
 ("z2", "Data in a volume survives down, but not down dash V. And spaces matter, so check the file first.", [S("recap", 3), ("at", "spaces"), S("recap", 4)], "Data in a volume survives down, but not down -v. And spaces matter, so check the file first."),
 ("z3", "Now your turn. While the shop is running, change the web port from eighty eighty to ninety ninety in the file. Then run docker compose up again. Which containers does Compose replace, and which does it leave alone?", [S("try")], "Now your turn. While the shop is running, change the web port from 8080 to 9090 in the file. Then run docker compose up again. Which containers does Compose replace, and which does it leave alone?"),
]

ZOOM = {
 "b2": [("First", 470, 45, 1180, "b3")],
 "b4": [("Third", 470, 300, 1180, "b6")],
 "c1": [("error", 0, 40, 1300)],
 "c2": [("spaces", 470, 300, 1180, "c3")],
 "d2": [("list", 0, 40, 1300)],
 "d4": [("shop", 380, 40, 1160)],
 "d6": [("products", 380, 40, 1160)],
 "e1": [("ask", 0, 40, 1440)],
 "e4": [("products", 380, 40, 1160)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Start a whole app<br>with one command</h1><div class="sub">Four containers in one file, with Docker Compose.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="stack"><h2>Our shop: four containers</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">web</b> &nbsp; shows the page</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y" style="font-family:JB">api</b> &nbsp; our app</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b class="y" style="font-family:JB">db</b> &nbsp; keeps the products</span></div>
<div class="row" data-n="4"><span class="num">4</span><span><b class="y" style="font-family:JB">cache</b> &nbsp; counts the visitors</span></div></section>
<section id="compose"><h2>Docker Compose</h2><div class="flow">
<div class="node" data-n="2" style="width:470px">compose.yaml<small>your services, in one file</small></div><div class="arr" data-n="3"><b>→</b></div>
<div class="node" data-n="3" style="width:470px;border-color:var(--ok)">Everything running<small>containers, network, volume</small></div></div>
<div class="row" data-n="1" style="margin-top:90px;justify-content:center"><span>It comes with Docker. Nothing to install.</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">compose.yaml</b> describes all your containers.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y">up</b> starts everything. <b class="y">down</b> removes everything.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Volumes survive <b class="y">down</b>, but not <b class="bad">down -v</b>.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span>Spaces matter: check the file with <b class="y" style="font-family:JB">config -q</b>.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Change the web port from 8080 to <b class="y">9090</b>, and run <b class="y" style="font-family:JB">docker compose up -d</b> again.</p><p style="margin-top:26px">Which containers are replaced, and which are left alone?</p></div></section>
"""
