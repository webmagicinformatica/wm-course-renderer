# Lab 02-1 as a real recording (see lab_01_1.py for the format).
S = lambda s, n=0: ("slide", s, n)
BEATS = [
 ("t1", "Containers stop, crash, and misbehave. In this lab you learn to ask one question: why did it stop? Then you fix three broken containers.", [S("title")]),
 ("t2", "You need a machine with Docker. I'm using a Linux machine on Azure. Any other cloud works, and so does your own laptop with Docker Desktop.", [S("where"), ("at", "Azure"), S("where", 1), ("at", "other"), S("where", 2), ("at", "laptop"), S("where", 3)]),
 ("a1", "First, the life of a container. Docker run creates it, and starts it. Now it's running.", [S("life"), ("at", "creates"), S("life", 1), ("at", "starts"), S("life", 2)], "First, the life of a container. docker run creates it, and starts it. Now it's running."),
 ("a2", "When its program ends, the container stops. That's all a container is: one main program. No program, no running container.", [("at", "stops"), S("life", 3)]),
 ("a3", "A stopped container is still there. You can start it again, or remove it.", [("at", "remove"), S("life", 4)]),
 ("a4", "When a program ends, it leaves a number behind, called the exit code. It's your first clue. Zero means all is well. Any other number means something went wrong.", [S("codes"), ("at", "Zero"), S("codes", 1), ("at", "other"), S("codes", 2)]),
 ("a5", "One to remember is a hundred and thirty seven. It means the program was killed from outside. We'll see all of these for real.", [("at", "hundred"), S("codes", 3)], "One to remember is 137. It means the program was killed from outside. We'll see all of these for real."),
 ("b1", "Open a terminal. Let's start with a container that ends well.", [("desktop",), ("open_term",)]),
 ("b2", "Alpine is a tiny Linux image. This container's whole program is echo hello. It prints one word, and it's finished.", [("run", "docker run --name good alpine:3.25 echo hello")]),
 ("b3", "Ask for all containers. The status says exited, zero. It did its job.", [("small", 1), ("run", "docker ps -a")], "Ask for all containers. The status says Exited (0). It did its job."),
 ("b4", "Now one that runs for ten minutes. Its program is sleep six hundred, which does nothing for six hundred seconds.", [("small", 0), ("run", "clear"), ("run", "docker run -d --name sleeper alpine:3.25 sleep 600")], "Now one that runs for ten minutes. Its program is sleep 600, which does nothing for 600 seconds."),
 ("b5", "Stop it, and watch the clock. Typing time in front of a command measures how long it takes.", [("run", "time docker stop sleeper")], "Stop it, and watch the clock. Typing time in front of a command measures how long it takes."),
 ("b6", "Ten seconds. Why so slow? Docker stop asks politely first. It gives the program ten seconds to finish its work. This program ignored it, so Docker killed it.", [], "Ten seconds. Why so slow? docker stop asks politely first. It gives the program ten seconds to finish its work. This program ignored it, so Docker killed it."),
 ("b7", "Docker inspect shows everything Docker knows about a container. That's a lot, so I ask for one thing only: the exit code. A hundred and thirty seven. Killed.", [("run", "docker inspect --format '{{.State.ExitCode}}' sleeper")], "docker inspect shows everything Docker knows about a container. That's a lot, so I ask for one thing only: the exit code. 137. Killed."),
 ("b8", "A well-made program listens to the polite request. For ones that don't, add dash dash init. Docker then puts a tiny helper in the container, which passes the request on.", [("run", "clear"), ("run", "docker run -d --init --name sleeper2 alpine:3.25 sleep 600")], "A well-made program listens to the polite request. For ones that don't, add --init. Docker then puts a tiny helper in the container, which passes the request on."),
 ("b9", "Stop this one. It's finished almost at once. Remember this when your own containers are slow to stop.", [("run", "time docker stop sleeper2")]),
 ("c1", "Now the repairs. There's a simple routine, and you'll use it for years. One: docker P S dash A. What's the status?", [S("steps"), ("at", "One"), S("steps", 1)], "Now the repairs. There's a simple routine, and you'll use it for years. One: docker ps -a. What's the status?"),
 ("c2", "Two: docker logs. What did the program say before it stopped? Three: docker inspect, for the details. Most problems are solved by step two.", [S("steps", 2), ("at", "Three"), S("steps", 3)], "Two: docker logs. What did the program say before it stopped? Three: docker inspect, for the details. Most problems are solved by step two."),
 ("d1", "Broken container number one: a database. Postgres is a popular database. I also add restart always, which tells Docker: if it stops, start it again.", [("term",), ("run", "clear"), ("run", "docker run -d --name db --restart always postgres:18")]),
 ("d2", "It printed an I D, so it looks fine. But never trust that. Step one, check the status.", [("run", "clear"), ("small", 1), ("at", "check"), ("run", "docker ps -a --filter name=db")], "It printed an ID, so it looks fine. But never trust that. Step one, check the status."),
 ("d3", "Restarting, one. It starts, crashes with exit code one, and starts again, forever. This is called a crash loop. Restarting never fixes the cause. It only repeats it.", [], "Restarting (1). It starts, crashes with exit code 1, and starts again, forever. This is called a crash loop. Restarting never fixes the cause. It only repeats it."),
 ("d4", "Step two, the logs. Read them slowly. Database is uninitialized, and superuser password is not specified. It even tells you the fix.", [("small", 0), ("run", "clear"), ("run", "docker logs --tail 9 db")]),
 ("d5", "This image needs a password before it will start. You give settings to a container with dash E, which sets an environment variable: a named value the program can read.", [S("env"), ("at", "dash"), S("env", 1), ("at", "named"), S("env", 2)], "This image needs a password before it will start. You give settings to a container with -e, which sets an environment variable: a named value the program can read."),
 ("d6", "You can't add a setting to a container that already exists. So remove it, and make a new one. Containers are cheap to replace.", [("term",), ("run", "clear"), ("at", "remove"), ("run", "docker rm -f db"), ("at", "new"), ("run", "docker run -d --name db --restart always -e POSTGRES_PASSWORD=learning123 postgres:18")]),
 ("d7", "Check again. Status: up. And the last line of the log says ready to accept connections. Fixed. For real work, never type a real password like this. A later lab shows a safer way.", [("run", "docker ps --filter name=db --format '{{.Names}}: {{.Status}}'"), ("run", "docker logs --tail 1 db")]),
 ("e1", "Broken container number two: a website that won't open. Here is the nginx web server, and I made a mistake in this command. Can you see it?", [("run", "clear"), ("run", "docker run -d --name site -p 8080:8080 nginx:1.30")]),
 ("e2", "Let's see what a visitor sees. Open the browser, and go to localhost, eighty eighty.", [("open_browser",), ("url", "localhost:8080")], "Let's see what a visitor sees. Open the browser, and go to localhost:8080."),
 ("e3", "An error, instead of a website. The browser got no answer. So is the container dead?", []),
 ("e4", "Step one. No, its status is up. The program is running happily. So the problem is between the browser and the program.", [("term",), ("run", "clear"), ("small", 2), ("run", "docker ps --filter name=site")]),
 ("e5", "Look at the ports. We sent visitors to door eighty eighty inside the container. But which door does nginx use? Ask the image.", [], "Look at the ports. We sent visitors to door 8080 inside the container. But which door does nginx use? Ask the image."),
 ("e6", "The image says port eighty. We were knocking at a door with nobody behind it. The right number must match the program in the container.", [("small", 0), ("run", "clear"), ("run", "docker image inspect --format '{{.Config.ExposedPorts}}' nginx:1.30")], "The image says port 80. We were knocking at a door with nobody behind it. The right number must match the program in the container."),
 ("e7", "So remove it, and run it again with eighty on the right.", [("run", "docker rm -f site"), ("run", "docker run -d --name site -p 8080:80 nginx:1.30")], "So remove it, and run it again with 80 on the right."),
 ("e8", "Refresh the page. And there is the website.", [("refresh",)]),
 ("f1", "Broken container number three: one that dies without a word. You can limit how much memory a container may use, so that one bad program can't take the whole machine.", [S("mem"), ("at", "limit"), S("mem", 1)]),
 ("f2", "I'll give this one sixty four megabytes. But its program, one line of Python, asks for a hundred.", [S("mem", 2), ("at", "hundred"), S("mem", 3)], "I'll give this one 64 megabytes. But its program, one line of Python, asks for 100."),
 ("f3", "Run it. The part in quotes is the Python program. All it does is ask for a hundred megabytes. The first time, this downloads a Python image.", [("term",), ("run", "clear"), ("run", "docker run -d --name hungry --memory 64m python:3.13-slim python -c \"import time; data = bytearray(100 * 1024 * 1024); print('I have my memory', flush=True); time.sleep(3600)\"")]),
 ("f4", "Step one. Exited, a hundred and thirty seven. Killed. But we didn't kill it. Who did?", [("run", "clear"), ("run", "docker ps -a --filter name=hungry --format '{{.Names}}: {{.Status}}'")], "Step one. Exited (137). Killed. But we didn't kill it. Who did?"),
 ("f5", "Step two, the logs. Nothing at all. The program had no time to say anything.", [("run", "docker logs hungry")]),
 ("f6", "So step three, inspect. O O M killed: true. That means out of memory. The container went over its limit, and Linux stopped it.", [("run", "docker inspect --format 'OOMKilled: {{.State.OOMKilled}}' hungry")], "So step three, inspect. OOMKilled: true. That means out of memory. The container went over its limit, and Linux stopped it."),
 ("f7", "The fix is a limit that fits the program. Remove it, and give it two hundred and fifty six.", [("run", "clear"), ("run", "docker rm hungry"), ("run", "docker run -d --name hungry --memory 256m python:3.13-slim python -c \"import time; data = bytearray(100 * 1024 * 1024); print('I have my memory', flush=True); time.sleep(3600)\"")], "The fix is a limit that fits the program. Remove it, and give it 256."),
 ("f8", "Now the log says, I have my memory. And docker stats shows what a container really uses: a bit over a hundred megabytes, of two hundred and fifty six.", [("run", "docker logs hungry"), ("at", "stats"), ("run", "docker stats --no-stream --format '{{.Name}}: {{.MemUsage}}' hungry")], "Now the log says, \"I have my memory\". And docker stats shows what a container really uses: a bit over 100 megabytes, of 256."),
 ("g1", "All three are repaired. Time to clean up. Remove the running ones with docker R M dash F. The F means stop and remove in one step.", [("run", "clear"), ("at", "Remove"), ("run", "docker rm -f db site hungry")], "All three are repaired. Time to clean up. Remove the running ones with docker rm -f. The f means stop and remove in one step."),
 ("g2", "Then the stopped ones from the start: good, sleeper, and sleeper two. Check, and the list is empty.", [("run", "docker rm good sleeper sleeper2"), ("at", "Check"), ("run", "docker ps -a")], "Then the stopped ones from the start: good, sleeper, and sleeper2. Check, and the list is empty."),
 ("g3", "The database left something behind: a volume, which is where it kept its data. Docker volume prune removes the ones nobody uses. Say yes only when you don't need the data.", [("at", "volume"), ("type", "docker volume prune"), ("enter",), ("sleep", 1.2), ("at", "yes"), ("answer", "y"), ("wait_done",)], "The database left something behind: a volume, which is where it kept its data. docker volume prune removes the ones nobody uses. Say yes only when you don't need the data."),
 ("z1", "Let's go over it. A container lives as long as its main program. The exit code tells you how it ended.", [S("recap", 1), ("at", "exit"), S("recap", 2)]),
 ("z2", "And when one breaks, follow the routine. Status, logs, inspect. Then replace the container with a corrected one.", [S("recap", 3), ("at", "replace"), S("recap", 4)]),
 ("z3", "Now try one yourself. Run this MySQL database, find out why it stops, and fix it. The logs tell you everything you need. In the next lab, you build your own image.", [S("try"), ("at", "next"), S("try", 1)]),
]

ZOOM = {
 "b3": [("status", 0, 40, 1440)],
 "b6": [("Why", 0, 40, 1100)],
 "d3": [("Restarting", 0, 40, 1560)],
 "d4": [("Read", 0, 40, 1440)],
 "e5": [("ports", 0, 40, 1400)],
 "e6": [("image", 0, 40, 1300)],
}

SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Why did my container stop?<br>Fix three broken ones</h1><div class="sub">Status, logs, inspect: the routine that finds almost every problem.</div></div></section>
<section id="where"><h2>What you need: a machine with Docker</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>, or a GitHub Codespace</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b></span></div></section>
<section id="life"><h2>The life of a container</h2><div class="flow">
<div class="node" data-n="1" style="width:340px">Created<small>it exists</small></div><div class="arr" data-n="2"><b>→</b></div>
<div class="node" data-n="2" style="width:340px;border-color:var(--ok)">Running<small>its program is working</small></div><div class="arr" data-n="3"><b>→</b></div>
<div class="node" data-n="3" style="width:340px;border-color:var(--bad)">Stopped<small>the program ended</small></div><div class="arr" data-n="4"><b>→</b></div>
<div class="node" data-n="4" style="width:340px">Removed<small>gone for good</small></div></div>
<div class="row" data-n="3" style="margin-top:90px;justify-content:center"><span>One container = <b class="y">one main program</b>. When it ends, the container stops.</span></div></section>
<section id="codes"><h2>The exit code: how did it end?</h2>
<div class="row" data-n="1"><span class="num">0</span><span><b class="ok">All is well.</b> The program finished its job</span></div>
<div class="row" data-n="2"><span class="num">1</span><span><b class="bad">Something went wrong.</b> Any number that isn't 0 is a problem to look into</span></div>
<div class="row" data-n="3"><span class="num" style="width:110px">137</span><span><b class="bad">Killed from outside.</b> By Docker, by you, or because it ran out of memory</span></div></section>
<section id="steps"><h2>The repair routine</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y" style="font-family:JB">docker ps -a</b> &nbsp; What's the status?</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y" style="font-family:JB">docker logs</b> &nbsp; What did the program say?</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b class="y" style="font-family:JB">docker inspect</b> &nbsp; What does Docker know about it?</span></div></section>
<section id="env"><h2>Give a container its settings</h2><div class="cmd" style="font-size:36px">docker run -d --name db <span data-h="1">-e POSTGRES_PASSWORD=learning123</span> postgres:18</div>
<div class="ex" data-n="1"><code>-e</code><span>Set an environment variable in the container</span></div>
<div class="ex" data-n="2"><code>NAME=value</code><span>A named value. The program inside looks it up by its name</span></div></section>
<section id="mem"><h2>A memory limit</h2><div class="grid">
<div class="card" data-n="1"><h3 class="y">--memory 64m</h3><p>The most memory this container may use.</p><h3 data-n="2" style="margin-top:34px">Limit: 64 MB</h3></div>
<div class="card" data-n="3"><h3 class="y">The program</h3><p>One line of Python that asks for memory, then waits.</p><h3 class="bad" style="margin-top:34px">Needs: 100 MB</h3></div></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>A container lives as long as its <b class="y">main program</b>.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span>Exit code <b class="ok">0</b> is fine. <b class="bad">137</b> means killed.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span>When it breaks: <b class="y">status, logs, inspect</b>.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span>Don't repair a container. <b class="y">Replace it</b> with a corrected one.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="cmd">docker run -d --name mydb mysql:8.4</div><div class="card"><p style="color:var(--tx);font-size:42px">It stops by itself. Find out why, then fix it.</p><p style="margin-top:26px">You've got it when <b class="y" style="font-family:JB">docker ps</b> says <b class="ok">Up</b> and keeps saying it.</p></div>
<div class="row sub" data-n="1" style="margin-top:50px">Next lab: build your own image</div></section>
"""
