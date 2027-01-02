# Lab 08-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner copies the app and the first Dockerfile from the guide. The big base image is pulled before, to save the wait.
SETUP = r'''
mkdir -p ~/docker-lab/08-small-images/app; cd ~/docker-lab/08-small-images
printf 'fastapi==0.168.4\nuvicorn==0.58.0\n' > requirements.txt
cat > app/main.py <<'P'
from fastapi import FastAPI

app = FastAPI()


@app.get("/products")
def products():
    return [
        {"name": "Coffee mug", "price": 8.5},
        {"name": "Notebook", "price": 4.25},
    ]
P
cat > Dockerfile <<'P'
FROM python:3.13

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app app

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
P
docker pull -q python:3.13; docker pull -q python:3.13-slim; docker pull -q python:3.13-alpine
'''
SMALL = '''FROM python:3.13 AS builder

RUN python -m venv /venv

COPY requirements.txt .

RUN /venv/bin/pip install --no-cache-dir -r requirements.txt

FROM python:3.13-slim

WORKDIR /app

COPY --from=builder /venv /venv

COPY app app

CMD ["/venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
'''
SIZES = "docker images shop --format 'table {{.Tag}}\\t{{.Size}}'"
BEATS = [
 ("t1", "In this lab, we take an image of more than one and a half gigabytes, and make it over ten times smaller. The app stays exactly the same.", [S("title")]),
 ("t2", "You need a machine with Docker. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Why does size matter? A small image downloads faster, so your app starts sooner. It takes less space. And there's less inside that can have a security problem.", [S("why", 1), ("at", "less"), S("why", 2), ("at", "inside"), S("why", 3)]),
 ("b1", "Here's the Dockerfile we start with. You know every line. Only the first one is new. This is the full Python image. It comes with many tools that you'd need to build software.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/08-small-images"), ("code", ". Dockerfile")]),
 ("b2", "Build it, and call it shop, with the tag big.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop:big .")]),
 ("b3", "How big is it? More than one and a half gigabytes. For an app of twelve lines.", [("run", "clear"), ("run", SIZES)]),
 ("c1", "Think of a furniture shop. The workshop is full of saws and machines. But the customer only gets the chair. We do the same. One image to build in, and a small one to ship. That's called a multi stage build.", [S("stages", 1), ("at", "customer"), S("stages", 2), ("at", "called"), S("stages", 3)], "Think of a furniture shop. The workshop is full of saws and machines. But the customer only gets the chair. We do the same. One image to build in, and a small one to ship. That's called a multi-stage build."),
 ("c2", "Let's write it, in a second Dockerfile. Stage one is the workshop, and we call it builder. It installs the packages into one folder, called V E N V.", [("term",), ("code", "Dockerfile.small"), ("etype", SMALL), ("save",)], "Let's write it, in a second Dockerfile. Stage one is the workshop, and we call it builder. It installs the packages into one folder, called venv."),
 ("c3", "The second FROM starts again, with a small image. And this line is the important one. Copy, from builder. It takes only that folder out of the workshop, and leaves everything else behind.", [("goto", 13)], "The second FROM starts again, with a small image. And this line is the important one. COPY, from builder. It takes only that folder out of the workshop, and leaves everything else behind."),
 ("c4", "Build it from this file, with the tag small. And compare.", [("term",), ("run", "clear"), ("run", "docker build -q -f Dockerfile.small -t shop:small ."), ("at", "compare"), ("run", SIZES)]),
 ("c5", "From one point six five gigabytes, to about two hundred megabytes. Can we go further?", [], "From 1.65 gigabytes, to about 200 megabytes. Can we go further?"),
 ("d1", "There's an even smaller Linux, called Alpine. So in the second stage, we change slim to alpine, and save.", [("code", "Dockerfile.small"), ("goto", 9), ("at", "change"), ("erase", 4), ("etype", "alpine"), ("save",)]),
 ("d2", "Build it again, with the tag tiny, and start it.", [("term",), ("run", "clear"), ("run", "docker build -q -f Dockerfile.small -t shop:tiny ."), ("at", "start"), ("run", "docker run -d --name shop -p 8000:8000 shop:tiny")]),
 ("d3", "Now open it. An error. The browser gets no answer.", [("open_browser",), ("url", "localhost:8000/products")]),
 ("d4", "You know what to do. First the status. It exited. So read the logs. An import error. The app can't load one of its packages.", [("term",), ("run", "clear"), ("at", "status"), ("run", "docker ps -a --format 'table {{.Names}}\\t{{.Status}}'"), ("at", "logs"), ("run", "docker logs --tail 3 shop")]),
 ("d5", "Here's why. Some packages contain ready made parts for one kind of Linux. Our workshop is one kind, Debian. And Alpine is another. So the parts don't fit. The rule is simple. Build on the same kind of Linux that you ship.", [S("fit", 1), ("at", "Alpine"), S("fit", 2), ("at", "rule"), S("fit", 3)], "Here's why. Some packages contain ready-made parts for one kind of Linux. Our workshop is one kind, Debian. And Alpine is another. So the parts don't fit. The rule is simple. Build on the same kind of Linux that you ship."),
 ("e1", "So we use Alpine for the workshop too. In the first line, after three point thirteen, add dash alpine. Save.", [("term",), ("code", "Dockerfile.small"), ("goto", 1), ("left", 11), ("at", "add"), ("etype", "-alpine"), ("save",)], "So we use Alpine for the workshop too. In the first line, after 3.13, add -alpine. Save."),
 ("e2", "Remove the broken container. Build again, and start it again.", [("term",), ("run", "clear"), ("run", "docker rm -f shop"), ("run", "docker build -q -f Dockerfile.small -t shop:tiny ."), ("run", "docker run -d --name shop -p 8000:8000 shop:tiny")]),
 ("e3", "And refresh. There are our products. The same app, in a tiny image.", [("sleep", 1), ("refresh",)]),
 ("e4", "So, how tiny? About one hundred and thirteen megabytes. We started with more than sixteen hundred.", [("term",), ("run", "clear"), ("run", SIZES)], "So, how tiny? About 113 megabytes. We started with more than 1,600."),
 ("f1", "Clean up. Remove the container, and the three images.", [("run", "clear"), ("run", "docker rm -f shop"), ("run", "docker rmi shop:big shop:small shop:tiny")]),
 ("z1", "Let's go over it. Small images are faster and safer. Build in one stage, and ship in another.", [S("recap", 1), ("at", "Build"), S("recap", 2)]),
 ("z2", "Use the same kind of Linux in both. And always start the small image, to check that it really works.", [S("recap", 3), ("at", "always"), S("recap", 4)]),
 ("z3", "Now your turn. Take the Dockerfile from your first image, in lab three, and make that one smaller in the same way. How many megabytes do you save?", [S("try")]),
]

ZOOM = {
 "b1": [("know", 470, 45, 1240)],
 "b3": [("More", 0, 40, 1200)],
 "c2": [("Stage", 470, 45, 1300, "c4")],
 "c4": [("compare", 0, 40, 1300, "d1")],
 "d1": [("change", 470, 45, 1240)],
 "d4": [("status", 0, 40, 1440)],
 "e1": [("first", 470, 45, 1240)],
 "e3": [("products", 0, 40, 1240)],
 "e4": [("About", 0, 40, 1200)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Make your image<br>ten times smaller</h1><div class="sub">Multi-stage builds, step by step.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="why"><h2>Why small images?</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">Faster</b>: quick to download and start</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y">Cheaper</b>: less space on every machine</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b class="y">Safer</b>: less inside that can go wrong</span></div></section>
<section id="stages"><h2>Build in one image, ship another</h2><div class="flow">
<div class="node" data-n="1" style="width:470px">The workshop<small>all the tools, very big</small></div><div class="arr" data-n="2"><b>→</b></div>
<div class="node" data-n="2" style="width:470px;border-color:var(--ok)">What you ship<small>only the app, small</small></div></div>
<div class="row" data-n="3" style="margin-top:90px;justify-content:center"><span>This is a <b class="y">multi-stage build</b></span></div></section>
<section id="fit"><h2>Why did it break?</h2><div class="flow">
<div class="node" data-n="1" style="width:470px">Built on Debian<small>parts for Debian</small></div><div class="arr" data-n="2"><b class="bad">≠</b></div>
<div class="node" data-n="2" style="width:470px;border-color:var(--bad)">Shipped on Alpine<small>needs parts for Alpine</small></div></div>
<div class="row" data-n="3" style="margin-top:90px;justify-content:center"><span>Build on the <b class="y">same kind of Linux</b> that you ship.</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>Small images are <b class="y">faster and safer</b>.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>Build in one <b class="y">stage</b>, ship in another.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Use the <b class="y">same kind of Linux</b> in both.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span>Always <b class="y">start the small image</b> to check it.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Take the image you built in <b class="y">lab 3</b>, and make it smaller in the same way.</p><p style="margin-top:26px">How many megabytes do you save?</p></div></section>
"""
