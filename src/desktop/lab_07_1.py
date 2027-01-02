# Lab 07-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
# The learner copies the app from the guide; the env files and Dockerfiles of part two are written in the video.
SETUP = r'''
mkdir -p ~/docker-lab/07-config/api/app ~/docker-lab/07-config/leak; cd ~/docker-lab/07-config
printf 'fastapi==0.168.4\nuvicorn==0.58.0\n' > api/requirements.txt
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

from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def settings():
    return {
        "shop": os.getenv("SHOP_NAME", "no name yet"),
        "discounts": os.getenv("DISCOUNTS", "off"),
    }
P
docker pull -q python:3.13-slim
'''
TEST = 'SHOP_NAME=Test shop\nDISCOUNTS=on\n'
LIVE = 'SHOP_NAME=The real shop\nDISCOUNTS=off\n'
LEAKY = 'FROM alpine:3.25\n\nCOPY token.txt /tmp/token.txt\n\nRUN echo "using the token..." && rm /tmp/token.txt\n'
FIXED = 'FROM alpine:3.25\n\nRUN --mount=type=secret,id=token wc -c /run/secrets/token\n'
BEATS = [
 ("t1", "Two things in this lab that every team needs. First, run the same image with different settings. And then, find a password that somebody thought they had deleted, and learn how to keep yours safe.", [S("title")]),
 ("t2", "You need a machine with Docker. Mine is a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "Most apps run in more than one place. One copy for testing, and one for real customers. You don't build two images for that. You build one, and give it different settings when it starts.", [S("envs", 1), ("at", "testing"), S("envs", 2), ("at", "customers"), S("envs", 3)]),
 ("b1", "The files are in the guide, ready to copy. Here's the app. It reads two settings from outside. The name of the shop, and whether there are discounts. If nobody sets them, it uses the second value.", [("desktop",), ("open_term",), ("run", "cd ~/docker-lab/07-config"), ("code", ". api/app/main.py"), ("goto", 11)]),
 ("b2", "Build it once. We'll use this one image for everything.", [("term",), ("run", "clear"), ("run", "docker build -q -t shop-api:07 api")]),
 ("b3", "Now the settings. They go in a small text file, one per line. A name, an equals sign, and the value. This is for the test shop, with discounts on.", [("code", "test.env"), ("etype", TEST), ("save",)]),
 ("b4", "And a second file, for the real shop. Discounts are off.", [("term",), ("code", "live.env"), ("etype", LIVE), ("save",)]),
 ("c1", "Start the test shop. Dash dash env file tells Docker to read the settings from our file.", [("term",), ("run", "clear"), ("run", "docker run -d --name test --env-file test.env -p 8001:8000 shop-api:07")], "Start the test shop. --env-file tells Docker to read the settings from our file."),
 ("c2", "And the real one. The same image, but the other file, and another port.", [("run", "docker run -d --name live --env-file live.env -p 8002:8000 shop-api:07")]),
 ("c3", "Open the first one, at port eighty oh one. The test shop, discounts on.", [("open_browser",), ("url", "localhost:8001")], "Open the first one, at port 8001. The test shop, discounts on."),
 ("c4", "And port eighty oh two. The real shop, discounts off. One image, two shops. Nothing was built again.", [("url_tab", "localhost:8002")], "And port 8002. The real shop, discounts off. One image, two shops. Nothing was built again."),
 ("d1", "Now part two: secrets. A secret is a password, or a token, which is a kind of password for programs. Sometimes you need one while you build an image, for example to download something private.", [S("secret", 1), ("at", "token"), S("secret", 2)]),
 ("d2", "Let's do it the wrong way first, as many people do. Here's a token. It isn't a real one, of course.", [("term",), ("run", "clear"), ("run", "docker rm -f test live"), ("run", "cd leak"), ("run", "echo tok_EXAMPLE123456 > token.txt")]),
 ("d3", "This Dockerfile copies the token into the image, uses it, and then deletes it. R M removes the file. That looks clean, doesn't it?", [("code", "Dockerfile.leaky"), ("etype", LEAKY), ("save",)], "This Dockerfile copies the token into the image, uses it, and then deletes it. rm removes the file. That looks clean, doesn't it?"),
 ("d4", "Build it. Dash F says which Dockerfile to use. Then look inside the folder. Nothing. The token is gone. Or is it?", [("term",), ("run", "clear"), ("run", "docker build -q -f Dockerfile.leaky -t leaky ."), ("at", "look"), ("run", "docker run --rm leaky ls /tmp")], "Build it. -f says which Dockerfile to use. Then look inside the folder. Nothing. The token is gone. Or is it?"),
 ("d5", "Remember, an image is made of layers, one on top of the other. Our copy made one layer. Deleting the file made a new layer on top. The one below still has the token.", [S("layers", 1), ("at", "copy"), S("layers", 2), ("at", "Deleting"), S("layers", 3), ("at", "below"), S("layers", 4)]),
 ("d6", "Let's prove it. Save the image to a file, and unpack it.", [("term",), ("run", "clear"), ("run", "mkdir out && docker save leaky | tar -x -C out")]),
 ("d7", "Now search all the layers for our token. There it is. Anybody who can download this image can do the same. If that ever happens with a real one, don't just delete it. Cancel it, and make a new one.", [("run", "zgrep -ah tok_ out/blobs/sha256/*")]),
 ("e1", "Here's the right way. We don't copy the token at all. We lend it to this one step. It appears in a special folder, run secrets, and disappears when the step is done. This step only counts its letters, to show that it's there.", [("code", "Dockerfile.fixed"), ("etype", FIXED), ("save",)], "Here's the right way. We don't copy the token at all. We lend it to this one step. It appears in a special folder, /run/secrets, and disappears when the step is done. This step only counts its letters, to show that it's there."),
 ("e2", "When you build, you tell Docker where the secret is. The name, and the file.", [("term",), ("run", "clear"), ("run", "docker build --progress=plain -f Dockerfile.fixed --secret id=token,src=token.txt -t fixed . 2>&1 | grep secrets")]),
 ("e3", "The step could read it. Eighteen characters. Now the same search again, in the new image.", [("at", "search"), ("run", "rm -r out; mkdir out && docker save fixed | tar -x -C out"), ("run_fail", "zgrep -ah tok_ out/blobs/sha256/*")]),
 ("e4", "Nothing. This time the token was never in the image.", []),
 ("f1", "Clean up. Remove the two images, and the files with the token.", [("run", "clear"), ("run", "docker rmi leaky fixed"), ("run", "rm -r out token.txt")]),
 ("z1", "Let's go over it. One image, and different settings from outside. What you delete in a Dockerfile is still in the image.", [S("recap", 1), ("at", "What"), S("recap", 2)]),
 ("z2", "Give secrets to a build with a secret mount. And if one gets out, cancel it and make a new one.", [S("recap", 3), ("at", "if"), S("recap", 4)]),
 ("z3", "Now your turn. Make a third file for a winter shop, with its own name and discounts on. Start it on port eighty oh three, without building anything.", [S("try")], "Now your turn. Make a third file for a winter shop, with its own name and discounts on. Start it on port 8003, without building anything."),
]

ZOOM = {
 "b1": [("reads", 470, 45, 1180)],
 "b3": [("name", 470, 45, 1080)],
 "b4": [("real", 470, 45, 1080)],
 "c3": [("first", 0, 40, 1240)],
 "c4": [("shop", 0, 40, 1240)],
 "d3": [("copies", 470, 45, 1180)],
 "d4": [("look", 0, 40, 1300)],
 "d7": [("There", 0, 40, 1300)],
 "e1": [("lend", 470, 45, 1180)],
 "e3": [("search", 0, 40, 1440, "f1")],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Settings, and how to<br>keep a secret safe</h1><div class="sub">One image for every place. No passwords inside.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="envs"><h2>One image, different settings</h2><div class="flow">
<div class="node" data-n="1" style="width:430px">shop-api:07<small>one image</small></div><div class="arr" data-n="2"><b>→</b></div>
<div style="display:flex;flex-direction:column;gap:40px"><div class="node" data-n="2" style="width:520px">Test shop<small>discounts on</small></div><div class="node" data-n="3" style="width:520px;border-color:var(--ok)">The real shop<small>discounts off</small></div></div></div></section>
<section id="secret"><h2>What is a secret?</h2><div class="two">
<div class="card" data-n="1"><h3>A password</h3><p>For a database, for example.</p></div>
<div class="card" data-n="2"><h3>A token</h3><p>A password for programs. Anyone who has it can use it.</p></div></div></section>
<section id="layers"><h2>An image is made of layers</h2>
<div class="row" data-n="3" style="border:2px solid #34416b;border-radius:14px;padding:26px 36px"><span><b class="y" style="font-family:JB">RUN ... rm token.txt</b> &nbsp; hides the file</span></div>
<div class="row" data-n="2" style="border:2px solid var(--bad);border-radius:14px;padding:26px 36px"><span><b class="y" style="font-family:JB">COPY token.txt</b> <span data-n="4">&nbsp; <b class="bad">the token is still in here</b></span></span></div>
<div class="row" data-n="1" style="border:2px solid #34416b;border-radius:14px;padding:26px 36px"><span><b class="y" style="font-family:JB">FROM alpine</b> &nbsp; the base</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>One image, with settings from an <b class="y">env file</b>.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>A file you delete in a Dockerfile is <b class="bad">still in the image</b>.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Give secrets to a build with <b class="y" style="font-family:JB">--mount=type=secret</b>.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span>A secret got out? <b class="y">Cancel it</b> and make a new one.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Start a <b class="y">winter shop</b> with its own name and discounts on, on port 8003.</p><p style="margin-top:26px">Don't build anything.</p></div></section>
"""
