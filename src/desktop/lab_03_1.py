# Lab 03-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
BEATS = [
 ("t1", "So far, you've run images that other people made. Today you make your own. You'll pack a small app into an image, run it, and open it in the browser.", [S("title")]),
 ("t2", "You need a machine with Docker. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Imagine you wrote an app, and a friend wants to run it. First they install Python. Then the right libraries. Then they copy your files, and find out how to start it. Miss one step, and it breaks.", [S("manual"), ("at", "Python"), S("manual", 1), ("at", "libraries"), S("manual", 2), ("at", "copy"), S("manual", 3), ("at", "start"), S("manual", 4)]),
 ("a2", "A Dockerfile is a text file with those same steps written down. Docker build follows the steps, and makes an image. Docker run starts the image as a container.", [S("flow", 1), ("at", "build"), S("flow", 2), ("at", "run"), S("flow", 3)], "A Dockerfile is a text file with those same steps written down. docker build follows the steps, and makes an image. docker run starts the image as a container."),
 ("b1", "Let's do it. First, a folder for the project. M K dir makes the folder, and C D goes into it.", [("desktop",), ("open_term",), ("at", "makes"), ("run", "mkdir -p ~/docker-lab/03-dockerfile/app"), ("run", "cd ~/docker-lab/03-dockerfile")], "Let's do it. First, a folder for the project. mkdir makes the folder, and cd goes into it."),
 ("b2", "Now we write the app. I'm using VS Code, a free editor. Any text editor works. This opens the folder, and a new file called main dot P Y.", [("code", ". app/main.py")], "Now we write the app. I'm using VS Code, a free editor. Any text editor works. This opens the folder, and a new file called main.py."),
 ("b3", "The app is in Python. You don't have to know Python, I'll explain each part. It starts with FastAPI, a library for building web services.", [("etype", 'from fastapi import FastAPI\n\napp = FastAPI(title="Product API")\n\n')]),
 ("b4", "Next, a short list of products, for a small shop. Each one has a number, a name, and a price.", [("etype", 'PRODUCTS = [\n    {"id": 1, "name": "Coffee mug", "price": 8.50},\n    {"id": 2, "name": "Notebook", "price": 4.25},\n    {"id": 3, "name": "Desk lamp", "price": 23.00},\n]\n\n\n')]),
 ("b5", "Then two addresses. Slash health simply answers, I'm okay. Slash products answers with the list. A program that answers with data, instead of pages, is called an A P I. Save the file.", [("etype", '@app.get("/health")\ndef health():\n    return {"status": "ok"}\n\n\n@app.get("/products")\ndef list_products():\n    return PRODUCTS\n'), ("save",)], "Then two addresses. /health simply answers, I'm okay. /products answers with the list. A program that answers with data, instead of pages, is called an API. Save the file."),
 ("c1", "Second file: requirements dot text. It lists the libraries the app needs. FastAPI, and uvicorn, the web server that runs it. The exact versions mean it works the same next year.", [("term",), ("code", "requirements.txt"), ("etype", "fastapi==0.168.4\nuvicorn==0.58.0\n"), ("save",)], "Second file: requirements.txt. It lists the libraries the app needs. FastAPI, and uvicorn, the web server that runs it. The exact versions mean it works the same next year."),
 ("d1", "Third file, and the important one: the Dockerfile. The name is exactly that, with a capital D, and no ending.", [("term",), ("code", "Dockerfile")]),
 ("d2", "From: what do we start with? Nobody starts from nothing. This is a small Linux with Python already installed, made by the Docker community.", [("etype", "FROM python:3.13-slim\n\n")], "FROM: what do we start with? Nobody starts from nothing. This is a small Linux with Python already installed, made by the Docker community."),
 ("d3", "Work dir: the folder to work in, inside the image. Everything after this line happens in slash app.", [("etype", "WORKDIR /app\n\n")], "WORKDIR: the folder to work in, inside the image. Everything after this line happens in /app."),
 ("d4", "Copy, dot, dot. The first dot is this folder on your machine. The second is the folder in the image. So: copy my files in.", [("etype", "COPY . .\n\n")], "COPY . . The first dot is this folder on your machine. The second is the folder in the image. So: copy my files in."),
 ("d5", "Run: a command to execute while the image is being built. Pip is Python's installer. It reads our list, and installs those libraries into the image.", [("etype", "RUN pip install --no-cache-dir -r requirements.txt\n\n")], "RUN: a command to execute while the image is being built. pip is Python's installer. It reads our list, and installs those libraries into the image."),
 ("d6", "And C M D: the command that starts the app, each time a container starts. It runs the web server on port eight thousand. Remember that host, with the zeros. We'll break it later. Save.", [("etype", 'CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]\n'), ("save",)], "And CMD: the command that starts the app, each time a container starts. It runs the web server on port 8000. Remember that host, with the zeros. We'll break it later. Save."),
 ("e1", "Now build it. Dash T gives the image a name, shop A P I, and a version, zero point one. And don't miss the dot at the end. It says: use the files in this folder.", [S("build"), ("at", "name"), S("build", 1), ("at", "dot"), S("build", 2)], "Now build it. -t gives the image a name, shop-api, and a version, 0.1. And don't miss the dot at the end. It says: use the files in this folder."),
 ("e2", "Watch the steps go by. They're the lines of your Dockerfile, in order.", [("term",), ("run", "clear"), ("run", "docker build -t shop-api:0.1 .")]),
 ("e3", "From, work dir, copy, run. All finished. Your image now has a name.", [], "FROM, WORKDIR, COPY, RUN. All finished. Your image now has a name."),
 ("e4", "And here it is, next to any other image on your machine. You made this one.", [("run", "clear"), ("run", "docker images shop-api")]),
 ("f1", "Run it, like you ran nginx. In the background, called A P I, with port eight thousand open.", [("run", "docker run -d --name api -p 8000:8000 shop-api:0.1")], "Run it, like you ran nginx. In the background, called api, with port 8000 open."),
 ("f2", "Open the browser, and go to localhost, eight thousand, slash products. There's your list. Your own app, running in your own container.", [("open_browser",), ("url", "localhost:8000/products")], "Open the browser, and go to localhost:8000/products. There's your list. Your own app, running in your own container."),
 ("f3", "FastAPI gives you one more thing for free. At slash docs, there's a page that describes your A P I, with both addresses.", [("url", "localhost:8000/docs")], "FastAPI gives you one more thing for free. At /docs, there's a page that describes your API, with both addresses."),
 ("g1", "Now let's change something. The coffee mug goes from eight fifty, to nine. Save the file.", [("term",), ("code", "app/main.py"), ("goto", 6), ("at", "nine"), ("erase", 6), ("etype", "9.00},"), ("save",)], "Now let's change something. The coffee mug goes from 8.50, to 9. Save the file."),
 ("g2", "Look in the browser again. Still eight fifty! Why? Because an image is like a photo. It has your files as they were when you built it. Changing the file doesn't change the photo.", [("url", "localhost:8000/products")], "Look in the browser again. Still 8.5! Why? Because an image is like a photo. It has your files as they were when you built it. Changing the file doesn't change the photo."),
 ("g3", "So take a new one. Build again, as version zero point two. The dash Q means quiet: only print the result.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:0.2 .")], "So take a new one. Build again, as version 0.2. The -q means quiet: only print the result."),
 ("g4", "Then replace the old container with one from the new image.", [("run", "docker rm -f api"), ("run", "docker run -d --name api -p 8000:8000 shop-api:0.2")]),
 ("g5", "Refresh, and the mug costs nine. Change, build, replace. That's how every app in a container gets updated.", [("sleep", 1), ("refresh",)]),
 ("h1", "Now a mistake that catches nearly everyone once. In the Dockerfile, I change the host from the zeros to one two seven, zero, zero, one. That's the address called localhost.", [("term",), ("code", "Dockerfile"), ("goto", 9), ("left", 20), ("at", "zeros"), ("erase", 7), ("etype", "127.0.0.1"), ("save",)], "Now a mistake that catches nearly everyone once. In the Dockerfile, I change the host from the zeros to 127.0.0.1. That's the address called localhost."),
 ("h2", "Build it with the name broken, and run it on port eight thousand and one. The first container still uses eight thousand, so this one needs a door of its own.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:broken ."), ("run", "docker run -d --name broken -p 8001:8000 shop-api:broken")], "Build it with the name broken, and run it on port 8001. The first container still uses 8000, so this one needs a door of its own."),
 ("h3", "Open it. An error. The browser gets no answer.", [("url_tab", "localhost:8001/products")]),
 ("h4", "You know the routine. Status: up. Logs: no error, the server is running. But read where: on one two seven, zero, zero, one.", [("term",), ("run", "clear"), ("run", "docker ps --filter name=broken --format '{{.Names}}: {{.Status}}'"), ("run", "docker logs broken")], "You know the routine. Status: up. Logs: no error, the server is running. But read where: on 127.0.0.1."),
 ("h5", "Inside a container, localhost means the container itself. So the app only listens to itself, and your browser is outside. Zero, zero, zero, zero means: listen to everyone who comes in through the open port.", [S("host", 1), ("at", "browser"), S("host", 2), ("at", "everyone"), S("host", 3)], "Inside a container, localhost means the container itself. So the app only listens to itself, and your browser is outside. 0.0.0.0 means: listen to everyone who comes in through the open port."),
 ("h6", "So put the zeros back, and save.", [("editor",), ("goto", 9), ("left", 20), ("erase", 9), ("etype", "0.0.0.0"), ("save",)]),
 ("h7", "Build, replace, and run. The same three steps as before. You'll do them so often, that soon you won't have to think about them.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:0.2 ."), ("run", "docker rm -f broken"), ("run", "docker run -d --name fixed -p 8001:8000 shop-api:0.2")]),
 ("h8", "Refresh. And it answers.", [("sleep", 1), ("refresh",)]),
 ("i1", "Clean up. Remove both containers, and the broken image. R M I means remove image. Keep the good one, we make it better in the next lab.", [("term",), ("run", "clear"), ("run", "docker rm -f api fixed"), ("at", "image"), ("run", "docker rmi shop-api:broken"), ("run", "docker images shop-api")], "Clean up. Remove both containers, and the broken image. rmi means remove image. Keep the good one, we make it better in the next lab."),
 ("z1", "Let's go over it. A Dockerfile is the list of steps. Build turns it into an image. Run starts it.", [S("recap", 1), ("at", "image"), S("recap", 2)]),
 ("z2", "An image is a photo, so after every change, you build again. And inside a container, a server must listen on the zeros.", [S("recap", 3), ("at", "inside"), S("recap", 4)]),
 ("z3", "Now try it yourself. Add a fourth product to the list, build the image as version zero point three, and see it in the browser. In the next lab, we make the build much faster.", [S("try"), ("at", "next"), S("try", 1)], "Now try it yourself. Add a fourth product to the list, build the image as version 0.3, and see it in the browser. In the next lab, we make the build much faster."),
]

ZOOM = {
 "b3": [("app", 470, 45, 1180, "b5")],
 "c1": [("lists", 470, 45, 1080)],
 "d2": [("From", 470, 45, 1080, "d6")],
 "g1": [("coffee", 470, 45, 1080)],
 "h1": [("Dockerfile", 470, 45, 1080)],
 "h6": [("zeros", 470, 45, 1080)],
 "e3": [("From", 0, 40, 1440)],
 "f2": [("list", 0, 40, 1240)],
 "g2": [("Still", 0, 40, 1240)],
 "g5": [("mug", 0, 40, 1240)],
 "h4": [("read", 0, 40, 1200)],
 "h8": [("answers", 0, 40, 1240)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Build your own image<br>with a Dockerfile</h1><div class="sub">Pack a small Python app, run it, and open it in your browser.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="manual"><h2>Running someone's app, without Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span>Install <b class="y">Python</b>, the right version</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>Install the right <b class="y">libraries</b></span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Copy the <b class="y">app's files</b></span></div>
<div class="row" data-n="4"><span class="num">4</span><span>Find out how to <b class="y">start</b> it</span></div></section>
<section id="flow"><h2>Write the steps down once</h2><div class="flow">
<div class="node" data-n="1" style="width:430px">Dockerfile<small>the steps, in a text file</small></div><div class="arr" data-n="2"><b>→</b></div>
<div class="node" data-n="2" style="width:430px">Image<small>your app, packed</small></div><div class="arr" data-n="3"><b>→</b></div>
<div class="node" data-n="3" style="width:430px;border-color:var(--ok)">Container<small>your app, running</small></div></div>
<div class="row" data-n="2" style="margin-top:90px"><span><b class="y" style="font-family:JB">docker build</b> &nbsp; makes the image</span></div>
<div class="row" data-n="3"><span><b class="y" style="font-family:JB">docker run</b> &nbsp; starts it</span></div></section>
<section id="build"><h2>Build the image</h2><div class="cmd">docker build <span data-h="1">-t shop-api:0.1</span> <span data-h="2">.</span></div>
<div class="ex" data-n="1"><code>-t name:version</code><span>What to call the image</span></div>
<div class="ex" data-n="2"><code>.</code><span>Use the files in this folder. Easy to forget!</span></div></section>
<section id="host"><h2>Who does the app listen to?</h2><div class="grid">
<div class="card" data-n="1"><h3 class="bad" style="font-family:JB">127.0.0.1</h3><p>Only itself: programs in the same container.</p><h3 class="bad" data-n="2" style="margin-top:34px">Your browser: no answer</h3></div>
<div class="card" data-n="3"><h3 class="ok" style="font-family:JB">0.0.0.0</h3><p>Everyone who comes in through the open port.</p><h3 class="ok" style="margin-top:34px">Your browser: works</h3></div></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>A <b class="y">Dockerfile</b> is the list of steps.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y">build</b> makes the image. <b class="y">run</b> starts it.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>An image is a photo: <b class="y">build again</b> after every change.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span>In a container, a server listens on <b class="y">0.0.0.0</b>.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Add a fourth product, and build the image as <b class="y" style="font-family:JB">shop-api:0.3</b>.</p><p style="margin-top:26px">You've got it when you see your product at <b class="y" style="font-family:JB">localhost:8000/products</b></p></div>
<div class="row sub" data-n="1" style="margin-top:50px">Next lab: make the build much faster</div></section>
"""
