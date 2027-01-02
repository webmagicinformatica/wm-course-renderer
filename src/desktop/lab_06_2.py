# Lab 06-2 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner has the whole 06-compose folder from the last lab.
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
'''
WATCH = '\n    develop:\n      watch:\n        - action: sync+restart\n          path: ./api/app\n          target: /app/app'
H1, ORDER, HEALTHY = 14, 45, 17  # line numbers in index.html, main.py and compose.yaml

BEATS = [
 ("t1", "Your shop runs with one command now. Today you learn two things you'll use all the time. Run three copies of your app, for when many visitors come. And see your code changes at once, without typing build again and again.", [S("title")]),
 ("t2", "You need a machine with Docker, and the folder from the last lab. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("b1", "Start the shop, the same way as last time.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/06-compose"), ("run", "docker compose up -d")]),
 ("b2", "Add our two products again. We deleted them last time, together with the volume.", [("run", "clear"), ("run", "curl --json '{\"name\": \"Coffee mug\", \"price\": 8.5}' localhost:8080/api/products; echo"), ("run", "curl --json '{\"name\": \"Notebook\", \"price\": 4.25}' localhost:8080/api/products; echo")]),
 ("b3", "And here's the shop. Look at the last line. Served by, and then a strange name. That's the container that answered. Right now there's only one, so the name is always the same.", [("open_browser",), ("url", "localhost:8080")]),
 ("a1", "Now imagine a big sale. One copy of the app can't serve everybody. So we start more copies, and the web container shares the visitors between them. That's called scaling.", [S("scale", 1), ("at", "more"), S("scale", 2), ("at", "scaling"), S("scale", 3)]),
 ("c1", "It's one small addition. Scale, A P I, equals three.", [("term",), ("run", "clear"), ("run", "docker compose up -d --scale api=3")], "It's one small addition. --scale api=3."),
 ("c2", "List them. A P I one, two, and three. Three containers from one image.", [("run", "clear"), ("run", "docker compose ps api --format 'table {{.Name}}\\t{{.Status}}'")], "List them. api 1, 2, and 3. Three containers from one image."),
 ("c3", "Back to the shop. Refresh a few times, and watch the name at the bottom.", [("at", "Refresh"), ("refresh",), ("refresh",)]),
 ("c4", "It changes, because another container answers. Sometimes you get the same one twice. But the products are always the same, because all three copies use one database.", [("refresh",), ("at", "Sometimes"), ("refresh",), ("refresh",)]),
 ("c5", "This works because the app's containers have no port of their own on our machine. Only web has one. Three containers can't share the same port.", []),
 ("c6", "To go back, run up without scale. The file says nothing about three, so Compose goes back to one.", [("term",), ("run", "clear"), ("at", "run"), ("run", "docker compose up -d")]),
 ("d1", "Part two: changing your code. Open the folder in the editor, with the web page. In the big heading, I'll give the shop a nicer name, and save.", [("code", ". web/index.html"), ("goto", H1), ("left", 5), ("erase", 4), ("etype", "My little shop"), ("save",)]),
 ("d2", "Refresh. It's there at once. In the Compose file, we placed this page inside the container with a volume. So the container reads our real file.", [("refresh",)]),
 ("d3", "Now the app. It sorts the products by their number. I want them sorted by price. So I change I D to price, and save.", [("code", "api/app/main.py"), ("goto", ORDER), ("left", 13), ("at", "change"), ("erase", 2), ("etype", "price"), ("save",)], "Now the app. It sorts the products by their number. I want them sorted by price. So I change id to price, and save."),
 ("d4", "Refresh. Nothing happened. The coffee mug is still first, although the notebook is cheaper. Do you know why?", [("refresh",)]),
 ("d5", "The code was copied into the image when we built it. The container still has the old copy. You could build again after every change. But there's something better.", [S("copy", 1), ("at", "old"), S("copy", 2)]),
 ("e1", "It's called Compose Watch. We add a few lines to our app, in the Compose file. Watch this folder. When a file in it changes, copy it into the container, and restart the app. Save.", [("term",), ("code", "compose.yaml"), ("goto", HEALTHY), ("etype", WATCH), ("save",)]),
 ("e2", "Now run Docker Compose watch. It builds our app once, and then it waits for changes. Notice that the prompt doesn't come back. That's right. It keeps watching, so leave it open.", [("term",), ("run", "clear"), ("type", "docker compose watch"), ("enter",), ("sleep", 9)], "Now run docker compose watch. It builds our app once, and then it waits for changes. Notice that the prompt doesn't come back. That's right. It keeps watching, so leave it open."),
 ("e3", "Refresh. The notebook is first now. That was the new build. But now comes the nice part.", [("refresh",)]),
 ("e4", "Change the code again. I want the most expensive one first. In the database language, that's D E S C, for descending. Save.", [("vkey", "ctrl+Tab"), ("goto", ORDER), ("left", 13), ("at", "descending"), ("etype", " DESC"), ("save",)], "Change the code again. I want the most expensive one first. In the database language, that's DESC, for descending. Save."),
 ("e5", "Look at the terminal. Watch noticed the change, copied the file, and restarted the app. We didn't type anything.", [("term",), ("sleep", 2)]),
 ("e6", "And in the browser, the coffee mug is first. Change, save, refresh. That's how developers work with containers every day.", [("refresh",)]),
 ("f1", "To stop watching, press control C. Then clean up, as always.", [("term",), ("at", "control"), ("type", ""), ("key", "ctrl+c"), ("wait_done",), ("run", "clear"), ("run", "docker compose down -v")], "To stop watching, press Ctrl+C. Then clean up, as always."),
 ("z1", "Let's go over it. Scale starts more copies of one service. Code inside an image only changes when you build again.", [S("recap", 1), ("at", "Code"), S("recap", 2)]),
 ("z2", "And Compose Watch copies your changes into the container while you work.", [S("recap", 3)]),
 ("z3", "Now your turn. Start the shop with five copies of the app. Then stop one of them with docker stop, and refresh the page a few times. Does the shop still work?", [S("try")]),
]

ZOOM = {
 "b3": [("Look", 380, 40, 1160)],
 "c3": [("watch", 380, 40, 1160, "c5")],
 "d1": [("nicer", 470, 45, 1180)],
 "d2": [("there", 380, 40, 1160)],
 "d3": [("sorts", 470, 300, 1240)],
 "d4": [("Nothing", 380, 40, 1160)],
 "e1": [("Watch", 470, 200, 1180)],
 "e3": [("notebook", 380, 40, 1160)],
 "e4": [("expensive", 470, 300, 1240)],
 "e5": [("noticed", 0, 40, 1300)],
 "e6": [("coffee", 380, 40, 1160)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Run more copies,<br>and change code live</h1><div class="sub">Scaling and Compose Watch.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="scale"><h2>Many visitors? More copies</h2><div class="flow">
<div class="node" data-n="1" style="width:400px">web<small>takes every visitor</small></div><div class="arr" data-n="2"><b>→</b></div>
<div data-n="2" style="display:flex;flex-direction:column;gap:22px"><div class="node" style="width:400px;padding:30px;height:auto;min-height:0">api 1</div><div class="node" style="width:400px;padding:30px;height:auto;min-height:0">api 2</div><div class="node" style="width:400px;padding:30px;height:auto;min-height:0">api 3</div></div></div>
<div class="row" data-n="3" style="margin-top:50px;justify-content:center"><span>This is called <b class="y">scaling</b></span></div></section>
<section id="copy"><h2>Why did nothing change?</h2><div class="flow">
<div class="node" data-n="1" style="width:470px">Your file<small>sorted by price</small></div><div class="arr" data-n="2"><b class="bad">≠</b></div>
<div class="node" data-n="2" style="width:470px;border-color:var(--bad)">In the container<small>the old copy, from the build</small></div></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">--scale api=3</b> runs three copies of one service.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>Code inside an image changes only with a <b class="y">new build</b>.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b class="y" style="font-family:JB">docker compose watch</b> copies your changes while you work.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Run <b class="y">five</b> copies of the app. Stop one with <b class="y" style="font-family:JB">docker stop</b>, and refresh a few times.</p><p style="margin-top:26px">Does the shop still work?</p></div></section>
"""
