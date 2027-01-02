# Lab 03-2 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner arrives with the folder and image from lab 03-1.
SETUP = r'''
mkdir -p ~/docker-lab/03-dockerfile/app; cd ~/docker-lab/03-dockerfile
cat > app/main.py <<'P'
from fastapi import FastAPI

app = FastAPI(title="Product API")

PRODUCTS = [
    {"id": 1, "name": "Coffee mug", "price": 9.00},
    {"id": 2, "name": "Notebook", "price": 4.25},
    {"id": 3, "name": "Desk lamp", "price": 23.00},
]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/products")
def list_products():
    return PRODUCTS
P
printf 'fastapi==0.168.4\nuvicorn==0.58.0\n' > requirements.txt
cat > Dockerfile <<'P'
FROM python:3.13-slim

WORKDIR /app

COPY . .

RUN pip install --no-cache-dir -r requirements.txt

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
P
docker build -q -t shop-api:0.2 .
'''
CHECK = 'HEALTHCHECK --interval=5s --timeout=3s --retries=3 \\\n  CMD python -c "import urllib.request as r; r.urlopen(\'http://localhost:9000/health\')"\n\n'
BEATS = [
 ("t1", "In the last lab, you built your own image. Today you make it better, in three ways. Faster builds, no secrets inside, and a container that tells you when it's sick.", [S("title")]),
 ("t2", "Use the same machine, and the same folder, as last time. Mine is a Linux machine on Azure. Any other cloud, or your laptop with Docker Desktop, is fine.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Open the terminal, and go to the folder from last time. Then open the app in the editor. It's the same small shop: a list of products, with their prices.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/03-dockerfile"), ("code", ". app/main.py")]),
 ("a2", "I change one small thing: the price of the coffee mug, from nine to ten. Save.", [("goto", 6), ("at", "ten"), ("erase", 6), ("etype", "10.00},"), ("save",)]),
 ("a3", "Now build, and measure the time. Putting the word time in front of a command does that.", [("term",), ("run", "clear"), ("run", "time docker build -t shop-api:dev .")]),
 ("a4", "Look at the step called run pip install. It downloaded and installed every library again. But the libraries didn't change. Only a price did. With a big app, this takes minutes, every time.", []),
 ("b1", "Here's why. Each of these lines in the Dockerfile makes a layer, one on top of the other. Docker keeps every layer, and uses it again next time. That's called the cache.", [S("layers", 1), ("at", "keeps"), S("layers", 2)]),
 ("b2", "But when something changes in one layer, Docker builds that layer again, and everything after it. We copy all our files first. So any change, even a price, means installing again.", [S("layers", 3), ("at", "everything"), S("layers", 4)]),
 ("b3", "The fix is the order. First copy only the list of libraries, and install them. Then copy the rest. Now a new price only touches the last layer.", [S("order", 1), ("at", "rest"), S("order", 2), ("at", "price"), S("order", 3)]),
 ("c1", "In the Dockerfile, the first copy now takes only requirements dot text.", [("term",), ("code", "Dockerfile"), ("goto", 5), ("erase", 8), ("etype", "COPY requirements.txt .")], "In the Dockerfile, the first COPY now takes only requirements.txt."),
 ("c2", "And after the install, copy everything else. Save.", [("goto", 7), ("etype", "\n\nCOPY . ."), ("save",)]),
 ("c3", "Build once, to fill the cache with the new layers.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:dev .")]),
 ("c4", "Then change the price again, to eleven. The same kind of small change as before.", [("term",), ("code", "app/main.py"), ("goto", 6), ("erase", 7), ("etype", "11.00},"), ("save",)]),
 ("c5", "And measure again. Watch the install step.", [("term",), ("run", "clear"), ("run", "time docker build -t shop-api:dev .")]),
 ("c6", "See the word cached, next to the install step? Docker used the layer it already had. And look at the time. Same app, same result, a much shorter wait.", []),
 ("d1", "Second improvement. Copy, dot, dot, takes everything in the folder. Let me show you why that's dangerous. Many projects have a file called dot env, with passwords in it. I'll make one.", [("run", "clear"), ("at", "make"), ("run", "echo 'DB_PASSWORD=my-secret' > .env")], "Second improvement. COPY . . takes everything in the folder. Let me show you why that's dangerous. Many projects have a file called .env, with passwords in it. I'll make one."),
 ("d2", "Build, and ask a container to print that file. There's the password, inside the image. Anyone you share the image with can read it.", [("run", "docker build -q -t shop-api:dev ."), ("run", "docker run --rm shop-api:dev cat .env")]),
 ("d3", "So we write a list of files that must stay out. It's called dot docker ignore. The secrets file, the Git history, and the temporary files that Python makes.", [("term",), ("code", ".dockerignore"), ("at", "secrets"), ("etype", ".env\n"), ("at", "Git"), ("etype", ".git\n"), ("at", "temporary"), ("etype", "__pycache__\n"), ("save",)], "So we write a list of files that must stay out. It's called .dockerignore. The secrets file, the Git history, and the temporary files that Python makes."),
 ("d4", "Build again, and try to read it. No such file. The password stays on your machine.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:dev ."), ("run_fail", "docker run --rm shop-api:dev cat .env")]),
 ("e1", "Third improvement. When Docker says a container is up, it only means the program is running. It doesn't mean it works. A program can be stuck, and still be up.", [S("health", 1), ("at", "stuck"), S("health", 2)]),
 ("e2", "So we give Docker a question to ask, again and again. Here, it opens the health address of our app. An answer means healthy. No answer, three times in a row, means unhealthy.", [S("health", 3), ("at", "answer"), S("health", 4), ("at", "No"), S("health", 5)]),
 ("f1", "It's one more instruction in the Dockerfile, called health check. Ask every five seconds. Wait at most three seconds for the answer. And give up after three tries.", [("term",), ("code", "Dockerfile"), ("goto", 10), ("etype", "\n" + CHECK.split("\n")[0] + "\n")], "It's one more instruction in the Dockerfile, called HEALTHCHECK. Ask every five seconds. Wait at most three seconds for the answer. And give up after three tries."),
 ("f2", "And this is the question: a short line of Python that opens the health address. I've made a mistake in it, on purpose. See if you can find it.", [("etype", "\n".join(CHECK.split("\n")[1:-1])), ("save",)]),
 ("f3", "Build it as version zero point three, and run it.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:0.3 ."), ("run", "docker run -d --name api -p 8000:8000 shop-api:0.3")], "Build it as version 0.3, and run it."),
 ("f4", "Look at the status. It says health, starting. Docker hasn't made up its mind yet.", [("run", "docker ps --format '{{.Names}}: {{.Status}}'")], "Look at the status. It says health: starting. Docker hasn't made up its mind yet."),
 ("f5", "Meanwhile, open the app in the browser. It works perfectly. Eleven for the coffee mug, that's our latest price. Now give Docker a little time, to ask its question three times.", [("open_browser",), ("url", "localhost:8000/products"), ("sleep", 1)]),
 ("f6", "Now look at the status again. This time it says, unhealthy. The app works, but Docker says it's sick. So perhaps the question is wrong.", [("term",), ("run", "docker ps --format '{{.Names}}: {{.Status}}'")]),
 ("f7", "Docker keeps the answer to every check. Inspect shows one of them. Connection refused. We asked at port nine thousand, and our app is on eight thousand. That was my mistake.", [("run", "clear"), ("run", "docker inspect --format '{{(index .State.Health.Log 0).Output}}' api | tail -n 2")], "Docker keeps the answer to every check. docker inspect shows one of them. Connection refused. We asked at port 9000, and our app is on 8000. That was my mistake."),
 ("g1", "Correct the port in the Dockerfile, from nine thousand to eight thousand, and save.", [("term",), ("code", "Dockerfile"), ("goto", 12), ("left", 10), ("erase", 4), ("etype", "8000"), ("save",)]),
 ("g2", "Build, replace, run. First a new image, then remove the old container, then start a new one.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:0.3 ."), ("run", "docker rm -f api"), ("run", "docker run -d --name api -p 8000:8000 shop-api:0.3")]),
 ("g3", "Give it a few seconds for the first check. Docker asks every five seconds, so we don't have to wait long. Now look again.", [("at", "Now"), ("run", "docker ps --format '{{.Names}}: {{.Status}}'")]),
 ("g4", "Healthy. One thing to know. Docker only reports this. On its own, it doesn't restart a sick container. But other tools use it, like Docker Compose, which you'll meet soon.", []),
 ("h1", "Clean up. Remove the container, the practice image, and that secrets file. Keep version zero point three, because the next lab shares it with the world.", [("run", "clear"), ("at", "Remove"), ("run", "docker rm -f api"), ("run", "docker rmi shop-api:dev"), ("run", "rm .env"), ("run", "docker images shop-api")], "Clean up. Remove the container, the practice image, and that secrets file. Keep version 0.3, because the next lab shares it."),
 ("z1", "Let's go over it. Put the things that rarely change first in a Dockerfile, and your code last. That makes builds fast.", [S("recap", 1)]),
 ("z2", "Keep secrets out with docker ignore. And add a health check, so Docker knows if the app really works.", [S("recap", 2), ("at", "health"), S("recap", 3)], "Keep secrets out with .dockerignore. And add a health check, so Docker knows if the app really works."),
 ("z3", "Now try this. Add a library to requirements dot text, and build. Which steps are cached now, and which run again? Guess first, then look.", [S("try")], "Now try this. Add a library to requirements.txt, and build. Which steps are cached now, and which run again? Guess first, then look."),
]

ZOOM = {
 "a2": [("small", 470, 45, 1080)],
 "c1": [("first", 470, 45, 1080, "c2")],
 "d3": [("called", 470, 45, 1080)],
 "f1": [("Ask", 470, 45, 1240, "f2")],
 "g1": [("port", 470, 45, 1240)],
 "a4": [("step", 0, 165, 1300)],
 "c6": [("word", 0, 165, 1300)],
 "d4": [("No", 0, 40, 1200)],
 "f5": [("works", 0, 40, 1240)],
 "f4": [("status", 0, 40, 1200)],
 "f7": [("Connection", 0, 40, 1300)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">A better image:<br>fast, clean and healthy</h1><div class="sub">Use the build cache, keep secrets out, and add a health check.</div></div></section>
<section id="where"><h2>What you need: the folder from the last lab</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="layers"><h2>An image is made of layers</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">FROM python</b> &nbsp; <b class="ok" data-n="2">kept</b></span></div>
<div class="row" data-n="1"><span class="num">2</span><span><b class="y" style="font-family:JB">WORKDIR /app</b> &nbsp; <b class="ok" data-n="2">kept</b></span></div>
<div class="row" data-n="1"><span class="num">3</span><span><b class="y" style="font-family:JB">COPY . .</b> &nbsp; <b class="bad" data-n="3">a file changed: build again</b></span></div>
<div class="row" data-n="1"><span class="num">4</span><span><b class="y" style="font-family:JB">RUN pip install</b> &nbsp; <b class="bad" data-n="4">comes after it: build again</b></span></div></section>
<section id="order"><h2>Change the order</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">COPY requirements.txt .</b> &nbsp; <b class="ok" data-n="3">kept</b></span></div>
<div class="row" data-n="1"><span class="num">2</span><span><b class="y" style="font-family:JB">RUN pip install</b> &nbsp; <b class="ok" data-n="3">kept</b></span></div>
<div class="row" data-n="2"><span class="num">3</span><span><b class="y" style="font-family:JB">COPY . .</b> &nbsp; <b class="bad" data-n="3">new price: only this runs</b></span></div></section>
<section id="health"><h2>Running isn't the same as working</h2><div class="grid">
<div class="card" data-n="1"><h3 class="y">Up</h3><p>The program is running.</p><h3 class="bad" data-n="2" style="margin-top:34px">It could still be stuck</h3></div>
<div class="card" data-n="3"><h3 class="y">Health check</h3><p>Docker asks the app: are you okay?</p><h3 class="ok" data-n="4" style="margin-top:34px">Answer: healthy</h3><h3 class="bad" data-n="5" style="margin-top:14px">No answer, 3 times: unhealthy</h3></div></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>What rarely changes goes <b class="y">first</b>. Your code goes <b class="y">last</b>.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y" style="font-family:JB">.dockerignore</b> keeps secrets and clutter out.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>A <b class="y">health check</b> tells you if the app really works.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="cmd">httpx==0.28.1</div><div class="card"><p style="color:var(--tx);font-size:42px">Add this line to <b class="y" style="font-family:JB">requirements.txt</b>, then build again.</p><p style="margin-top:26px">Which steps are <b class="ok">CACHED</b>, and which run again? Guess first.</p></div></section>
"""
