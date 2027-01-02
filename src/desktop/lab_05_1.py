# Lab 05-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner copies these files from the guide before the video starts using them.
SETUP = r'''
mkdir -p ~/docker-lab/05-network-storage/api/app; cd ~/docker-lab/05-network-storage/api
printf 'fastapi==0.168.4\nuvicorn==0.58.0\npsycopg[binary]==3.3.11\nredis==8.2.1\n' > requirements.txt
printf '.env\n.git\n__pycache__\n' > .dockerignore
cat > Dockerfile <<'P'
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
P
cat > app/main.py <<'P'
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
docker pull -q python:3.13-slim
'''
DB = "docker run -d --name db --network shopnet -v pgdata:/var/lib/postgresql -e POSTGRES_PASSWORD=example postgres:18"
BEATS = [
 ("t1", "Most apps have a database. Today you connect an app in one container, to a database in another. And you make sure the data survives, even when the database container is thrown away.", [S("title")]),
 ("t2", "As always, you need a machine with Docker. Mine is a Linux machine on Azure. Any other cloud, or your laptop with Docker Desktop, works the same.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Two ideas first. A container is a closed box. To let two of them talk, you put them on the same network. And there, each one can find the other by its name.", [S("net", 1), ("at", "network"), S("net", 2), ("at", "name"), S("net", 3)]),
 ("a2", "The second idea. When you remove a container, its files go with it. For a database, that would be a disaster. So its data goes in a volume: storage that Docker keeps outside the container.", [S("vol", 1), ("at", "volume"), S("vol", 2)]),
 ("b1", "The files for this lab are in the guide, ready to copy. I have them in this folder. Let's look at the app in the editor. On the left are its files. There's a Dockerfile too, like before.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/05-network-storage"), ("code", ". api/app/main.py")]),
 ("b2", "It's our shop again, but now it keeps the products in a database. You don't have to read all of it. Only notice this line, DATABASE URL. The app gets the address of its database from a setting.", [("goto", 11)], "It's our shop again, but now it keeps the products in a database. You don't have to read all of it. Only notice this line, DATABASE_URL. The app gets the address of its database from a setting."),
 ("b3", "So the code doesn't know where the database is. We'll tell it, when we start the container. First, build the image.", [("at", "First"), ("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:05 api")]),
 ("c1", "Now make the network. I call it shop net.", [("run", "docker network create shopnet")], "Now make the network. I call it shopnet."),
 ("c2", "And the volume for the data. P G data, short for Postgres data.", [("run", "docker volume create pgdata")], "And the volume for the data. pgdata, short for Postgres data."),
 ("c3", "Now the database. This command is longer, so let's read it first. Its name is D B. It joins our network. Dash V connects the volume to the folder where Postgres keeps its data. And it needs a password, as you saw in an earlier lab.", [S("db"), ("at", "name"), S("db", 1), ("at", "joins"), S("db", 2), ("at", "Dash"), S("db", 3), ("at", "password"), S("db", 4)], "Now the database. This command is longer, so let's read it first. Its name is db. It joins our network. -v connects the volume to the folder where Postgres keeps its data. And it needs a password, as you saw in an earlier lab."),
 ("c4", "Run it. Notice that there's no open port. Nobody outside needs to reach the database. Only our app does.", [("term",), ("run", "clear"), ("run", DB)]),
 ("d1", "And the app. Same network. And here's the setting, the address of the database. Read it from left to right. The user, the password, and after the at sign, where to find it: D B. That's simply the name of the other container.", [S("api"), ("at", "network"), S("api", 1), ("at", "user"), S("api", 2), ("at", "sign"), S("api", 3)], "And the app. Same network. And here's the setting, the address of the database. Read it from left to right. The user, the password, and after the @ sign, where to find it: db. That's simply the name of the other container."),
 ("d2", "Start it, with port eight thousand open, so that our browser can reach it.", [("term",), ("run", "docker run -d --name api --network shopnet -p 8000:8000 -e DATABASE_URL=postgresql://postgres:example@db/postgres shop-api:05"), ("sleep", 3)], "Start it, with port 8000 open, so that our browser can reach it."),
 ("d3", "Let's add two products. Curl sends them to the app from the terminal. The app answers with the new product, and its number.", [("run", "clear"), ("run", "curl --json '{\"name\": \"Coffee mug\", \"price\": 8.5}' localhost:8000/products; echo"), ("run", "curl --json '{\"name\": \"Notebook\", \"price\": 4.25}' localhost:8000/products; echo")], "Let's add two products. curl sends them to the app from the terminal. The app answers with the new product, and its number."),
 ("d4", "Open the browser, and there they are. The app, in one container, just read them from the database, in the other.", [("open_browser",), ("url", "localhost:8000/products")]),
 ("d5", "How did it find the database? Ask the app's container who D B is. Docker answers with an address. It keeps a kind of phone book for every network you make.", [("term",), ("run", "clear"), ("run", "docker exec api getent hosts db")], "How did it find the database? Ask the app's container who db is. Docker answers with an address. It keeps a kind of phone book for every network you make."),
 ("e1", "Now the big test. I remove the database container. Completely. It's gone.", [("run", "clear"), ("at", "remove"), ("run", "docker rm -f db")]),
 ("e2", "And start a new one, with exactly the same command, and the same volume. It starts quickly now, because the image is already here.", [("run", DB)]),
 ("e3", "Give it a moment to start, and refresh. The products are still there. A brand new container, with the old data, because the data was never inside the container.", [("sleep", 2.5), ("at", "refresh"), ("refresh",)]),
 ("f1", "Now the mistake. What if you forget the volume? I replace the database again, but this time, I leave out dash V.", [("term",), ("run", "clear"), ("at", "replace"), ("run", "docker rm -f db"), ("run", "docker run -d --name db --network shopnet -e POSTGRES_PASSWORD=example postgres:18")], "Now the mistake. What if you forget the volume? I replace the database again, but this time, I leave out -v."),
 ("f2", "A new database takes a few seconds to set itself up. Now refresh. An empty list. Imagine that were your real shop. No error, no warning. Just nothing.", [("sleep", 4), ("at", "refresh"), ("refresh",)]),
 ("f3", "But don't panic. Our volume still exists, with everything in it. This new database simply isn't using it.", [("term",), ("run", "clear"), ("run", "docker volume ls")]),
 ("f4", "See the one with the long, random name? Postgres made it for itself, because we gave it nothing better. So remove this database, and add a V, to remove its nameless volume too.", [("at", "remove"), ("run", "docker rm -f -v db")], "See the one with the long, random name? Postgres made it for itself, because we gave it nothing better. So remove this database, and add -v, to remove its nameless volume too."),
 ("f5", "Then start it properly, with our own volume. It's the same command as the very first time.", [("run", DB)]),
 ("f6", "Wait a moment, refresh, and the products are back. Nothing was lost.", [("sleep", 2.5), ("at", "refresh"), ("refresh",)]),
 ("g1", "Clean up. First the two containers. Then the network.", [("term",), ("run", "clear"), ("at", "First"), ("run", "docker rm -f api db"), ("run", "docker network rm shopnet")]),
 ("g2", "And last, the volume. Be careful with this one. Removing a container is harmless, but removing a volume deletes the data for good. Here, that's fine.", [("at", "last"), ("run", "docker volume rm pgdata")]),
 ("z1", "Let's go over it. Put containers on the same network, and they find each other by name.", [S("recap", 1)]),
 ("z2", "Keep data in a volume with a name, so you can replace the container whenever you like. And never remove a volume without thinking.", [S("recap", 2), ("at", "never"), S("recap", 3)]),
 ("z3", "Now your turn. Add a third product. Then replace the app's container, instead of the database. Is the product still there? And can you explain why? In the next lab, you start all of this with one single command.", [S("try"), ("at", "next"), S("try", 1)]),
]

ZOOM = {
 "b2": [("shop", 470, 45, 1180)],
 "d3": [("answers", 0, 40, 1500)],
 "d4": [("there", 0, 40, 1100)],
 "d5": [("answers", 0, 40, 1200)],
 "e3": [("products", 0, 40, 1100)],
 "f2": [("empty", 0, 40, 1100)],
 "f3": [("still", 0, 40, 1300, "f4")],
 "f6": [("products", 0, 40, 1100)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Connect an app to a database<br>and keep the data</h1><div class="sub">Networks and volumes, with a real PostgreSQL database.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="net"><h2>A network: how containers talk</h2><div class="flow">
<div class="node" data-n="1" style="width:470px">api<small>our shop app</small></div><div class="arr" data-n="2"><b>→</b></div>
<div class="node" data-n="1" style="width:470px">db<small>the database</small></div></div>
<div class="row" data-n="2" style="margin-top:90px;justify-content:center"><span>Both on one network, called <b class="y" style="font-family:JB">shopnet</b></span></div>
<div class="row" data-n="3" style="justify-content:center"><span>The app finds the database by its name: <b class="y" style="font-family:JB">db</b></span></div></section>
<section id="vol"><h2>A volume: where data is safe</h2><div class="grid">
<div class="card" data-n="1"><h3 class="bad">Inside the container</h3><p>Remove the container, and the files are gone.</p></div>
<div class="card" data-n="2"><h3 class="ok">In a volume</h3><p>Docker keeps it outside. Replace the container as often as you like.</p></div></div></section>
<section id="db"><h2>Start the database</h2><div class="cmd" style="font-size:34px;line-height:1.6">docker run -d <span data-h="1">--name db</span> <span data-h="2">--network shopnet</span><br><span data-h="3">-v pgdata:/var/lib/postgresql</span> <span data-h="4">-e POSTGRES_PASSWORD=example</span><br>postgres:18</div>
<div class="ex" data-n="1"><code>--name</code><span>Other containers will use this name</span></div>
<div class="ex" data-n="2"><code>--network</code><span>Join our network</span></div>
<div class="ex" data-n="3"><code>-v</code><span>volume : folder inside the container</span></div></section>
<section id="api"><h2>Start the app</h2><div class="cmd" style="font-size:34px;line-height:1.6">docker run -d --name api <span data-h="1">--network shopnet</span> -p 8000:8000<br>-e DATABASE_URL=postgresql://<span data-h="2">postgres:example</span>@<span data-h="3">db</span>/postgres<br>shop-api:05</div>
<div class="ex" data-n="2"><code>postgres:example</code><span>The user and the password</span></div>
<div class="ex" data-n="3"><code>@db</code><span>Where to find it: the other container's name</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>On the same <b class="y">network</b>, containers find each other by name.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>Data belongs in a <b class="y">volume</b> with a name.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Removing a container is harmless. Removing a <b class="bad">volume</b> deletes the data.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Add a third product. Then replace the <b class="y" style="font-family:JB">api</b> container, not the database.</p><p style="margin-top:26px">Is the product still there? Why?</p></div>
<div class="row sub" data-n="1" style="margin-top:50px">Next lab: start all of this with one command</div></section>
"""
