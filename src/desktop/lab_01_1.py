# Lab 01-1 as a real recording. Each beat: (id, narration, actions). Actions run while the narration plays;
# ("at", "word") waits until the voice reaches that word. See record.py for the actions.
S = lambda s, n=0: ("slide", s, n)
BEATS = [
 ("t1", "Hello, and welcome. In this lab you install Docker on an empty machine, and run a real website inside a container.", [S("title")]),
 ("t2", "You don't need to know anything about Docker. I'll explain every command before we run it.", []),
 ("w1", "First, why does Docker exist? Say you build an app. On your laptop, it works perfectly.", [S("why"), ("at", "laptop"), S("why", 1)]),
 ("w2", "Then you copy it to a server, and it crashes. The server has a different version of Python, or one library is missing.", [("at", "crashes"), S("why", 2)]),
 ("w3", "Docker fixes this. It packs the app together with everything it needs, so it runs the same way on every machine.", [("at", "packs"), S("why", 3)]),
 ("v1", "There are two words to learn. An image is the packed box. It has the app, its libraries and its settings. Nothing is running yet. Think of it as a recipe.", [S("words"), ("at", "image"), S("words", 1)]),
 ("v2", "A container is a running copy of that image. It's the meal you cook from the recipe. And from one recipe, you can cook as many meals as you like.", [("at", "container"), S("words", 2)]),
 ("b1", "Here is what you'll have at the end. Your browser asks your machine for a page.", [S("build"), ("at", "browser"), S("build", 1), ("at", "machine"), S("build", 2)]),
 ("b2", "Docker passes that request into a container. Inside it is a web server called nginx, and it sends the page back.", [("at", "container"), S("build", 3)]),
 ("p1", "Where can you do this? I'm using a Linux machine on Azure.", [S("where"), ("at", "Linux"), S("where", 1)]),
 ("p2", "You can use any other cloud provider, such as AWS or Google Cloud. On Ubuntu Linux, the steps are exactly the same.", [("at", "other"), S("where", 2)]),
 ("p3", "Or use your own laptop with Docker Desktop. Install it from the Docker website, start it, and skip the install step I'm about to show. A GitHub Codespace works too.", [("at", "laptop"), S("where", 3), ("at", "Codespace"), S("where", 4)]),
 ("d1", "This is my machine on Azure. It's a normal Ubuntu desktop, and it's empty: Docker isn't installed.", [("desktop",)]),
 ("d2", "Open the terminal. This is a window where you type commands, instead of clicking buttons.", [("open_term",)]),
 ("d3", "Let's check that Docker really isn't here. Type docker, then dash dash version, and press Enter.", [("at", "Type"), ("run_fail", "docker --version")]),
 ("d4", "Command not found. That's what we expect. Ubuntu suggests its own packages, but we'll use the ones Docker makes, so you get the newest version.", []),
 ("i1", "Docker gives us an install script. This first command downloads it, and saves it in a file called get docker dot s h.", [("run", "curl -fsSL https://get.docker.com -o get-docker.sh")], "Docker gives us an install script. This first command downloads it, and saves it in a file called get-docker.sh."),
 ("i2", "Now run that file. The word sudo means: do this as the administrator. Installing software needs that permission.", [("type", "sudo sh get-docker.sh"), ("at", "permission"), ("enter",)]),
 ("i3", "The script adds Docker's own download site to the machine, then installs Docker from it. It can take a minute or two. This script is fine for learning. For a real company server, follow the install guide on Docker's website.", [("wait_done",)]),
 ("i4", "Docker is installed. One more thing. Right now, only the administrator can use it.", [("run", "clear")]),
 ("i5", "This command adds my user to a group called docker, so I don't have to type sudo every time. The second one makes that change work in this window.", [("run", "sudo usermod -aG docker $USER"), ("at", "second"), ("run_shell", "newgrp docker")]),
 ("c1", "Now the important check. Type docker version.", [("run", "clear"), ("run", "docker version")]),
 ("c2", "There are two parts here. The client is the command you just typed. The server is the engine, which does the real work in the background.", []),
 ("c3", "If you can see the server part, Docker is working. If you see cannot connect to the Docker daemon, the engine isn't running. On a laptop, that usually means you haven't started Docker Desktop.", []),
 ("h1", "Time for your first container. Type docker run hello world.", [("run", "clear"), ("small", 2), ("at", "Type"), ("run", "docker run hello-world")], "Time for your first container. Type docker run hello-world."),
 ("h2", "Let's read what it says, from the top. Unable to find image locally. That's not an error. Docker looked for the image on this machine, and didn't have it.", []),
 ("h3", "So it pulled it, which just means downloaded it, from Docker Hub. That's a public library of ready-made images.", []),
 ("h4", "Then it made a container from that image and ran it. And the container printed: Hello from Docker. That's your first container!", []),
 ("h5", "So where is it now? Docker P S lists the containers that are running.", [("run", "clear"), ("small", 1), ("at", "Docker"), ("run", "docker ps")], "So where is it now? docker ps lists the containers that are running."),
 ("h6", "The list is empty. Hello world had one job, to print a message. It did the job, and stopped.", []),
 ("h7", "Add dash A, for all, and there it is. Look at the status. Exited, zero. Zero means it finished without any problem.", [("run", "docker ps -a")], "Add -a, for all, and there it is. Look at the status: Exited (0). Zero means it finished without any problem."),
 ("n1", "Now something more useful: a web server that keeps running. The command is longer, so let's read it first.", [S("runcmd")]),
 ("n2", "Docker run makes a container from an image, and starts it. Dash D runs it in the background, so you get your terminal back.", [S("runcmd", 1), ("at", "Dash"), S("runcmd", 2)], "docker run makes a container from an image, and starts it. -d runs it in the background, so you get your terminal back."),
 ("n3", "Dash dash name gives it a name. I'm calling it web. And at the end is the image: nginx, version one point thirty.", [S("runcmd", 3), ("at", "end"), S("runcmd", 5)], "--name gives it a name. I'm calling it web. And at the end is the image: nginx, version 1.30."),
 ("n4", "The part that confuses everyone is dash P. Think of ports as numbered doors. Inside the container, nginx waits behind door eighty. But your browser is outside.", [S("port")], "The part that confuses everyone is -p. Think of ports as numbered doors. Inside the container, nginx waits behind door 80. But your browser is outside."),
 ("n5", "So we connect door eighty eighty on your machine to door eighty in the container. The left number is your machine. The right number is the container.", [S("port", 1), ("at", "left"), S("port", 2)], "So we connect door 8080 on your machine to door 80 in the container. The left number is your machine. The right number is the container."),
 ("n6", "If you forget this part, the container still runs, but your browser can't reach it.", [S("port", 3)]),
 ("r1", "Let's run it. Docker downloads nginx, and then prints a long line of letters and numbers. That's the container's I D, and it means the container has started.", [("term",), ("small", 0), ("run", "clear"), ("run", "docker run -d --name web -p 8080:80 nginx:1.30")], "Let's run it. Docker downloads nginx, and then prints a long line of letters and numbers. That's the container's ID, and it means the container has started."),
 ("r2", "Check with docker P S. This time there's a container in the list. Its status is up. Under ports, you can see eighty eighty leading to eighty. And its name is web.", [("small", 2), ("run", "clear"), ("run", "docker ps")], "Check with docker ps. This time there's a container in the list. Its status is Up. Under PORTS, you can see 8080 leading to 80. And its name is web."),
 ("o1", "Now the best part. Let's open the container. Start your web browser.", [("at", "Start"), ("open_browser",)]),
 ("o2", "In the address bar, type localhost, a colon, and eighty eighty. Localhost means this same machine. Eighty eighty is the door we opened.", [("url", "localhost:8080")], "In the address bar, type localhost, a colon, and 8080. localhost means this same machine. 8080 is the door we opened."),
 ("o3", "Welcome to nginx! This page is coming from inside your container. We never installed a web server on this machine. It's all in the container.", []),
 ("e1", "Let me prove it. I'll put the two windows side by side, and change the page inside the container.", [("side",)]),
 ("e2", "Docker exec runs a command inside a running container. This command writes one line of text, and saves it as index dot H T M L. That's the file nginx uses as its home page.", [("term",), ("small", 0), ("run", "clear"), ("run", "docker exec web sh -c 'echo \"<h1>Hello from my container</h1>\" > /usr/share/nginx/html/index.html'")], "docker exec runs a command inside a running container. This command writes one line of text, and saves it as index.html. That's the file nginx uses as its home page."),
 ("e3", "Go to the browser and refresh. There it is. Your words, served from your own container.", [("at", "refresh"), ("refresh",)]),
 ("l1", "You can also see every visit. Docker logs shows what the web server has been doing. I'm asking for the last four lines. Each GET is something your browser asked for, and two hundred means it worked.", [("term",), ("full_term",), ("run", "clear"), ("run", "docker logs --tail 4 web")], "You can also see every visit. docker logs shows what the web server has been doing. I'm asking for the last four lines. Each GET is something your browser asked for, and 200 means it worked."),
 ("l2", "You may also see an error about a file called favicon. Don't worry. Browsers always ask for a small icon to put on the tab, and we don't have one. Your container is fine.", []),
 ("x1", "Now let's make a mistake on purpose, because you'll meet this one soon. I'll start a second web server, on the same port.", [("run", "clear"), ("at", "second"), ("run_fail", "docker run -d --name web2 -p 8080:80 nginx:1.30")]),
 ("x2", "It fails. Read the end of the message: port is already allocated. Door eighty eighty is already taken by our first container. Two containers can't share one door.", [], "It fails. Read the end of the message: port is already allocated. Door 8080 is already taken by our first container. Two containers can't share one door."),
 ("x3", "The fix has two steps. Docker already created web two before it failed, so remove it first. Then run it again with a free door: eighty eighty one.", [("run", "clear"), ("at", "remove"), ("run", "docker rm web2"), ("at", "again"), ("run", "docker run -d --name web2 -p 8081:80 nginx:1.30")], "The fix has two steps. Docker already created web2 before it failed, so remove it first. Then run it again with a free door: 8081."),
 ("x4", "Notice that only the left number changed. Inside its own container, nginx still uses door eighty.", [], "Notice that only the left number changed. Inside its own container, nginx still uses door 80."),
 ("x5", "Open eighty eighty one in a new tab. This one shows the original page, not my message. Same image, two containers, and each one is separate.", [("url_tab", "localhost:8081")], "Open 8081 in a new tab. This one shows the original page, not my message. Same image, two containers, and each one is separate."),
 ("k1", "When you're finished, clean up. Docker stop turns both containers off.", [("term",), ("run", "clear"), ("at", "stop"), ("run", "docker stop web web2")], "When you're finished, clean up. docker stop turns both containers off."),
 ("k2", "Refresh the browser, and the site is gone. Nothing is answering at that door any more.", [("refresh",)]),
 ("k3", "A stopped container still takes up space. Docker R M removes the ones you name. And docker container prune removes every other stopped one, like our old hello world. It asks first, so type Y for yes.", [("term",), ("run", "docker rm web web2"), ("at", "prune"), ("type", "docker container prune"), ("enter",), ("sleep", 1.2), ("at", "yes"), ("answer", "y"), ("wait_done",)], "A stopped container still takes up space. docker rm removes the ones you name. And docker container prune removes every other stopped one, like our old hello-world. It asks first, so type y for yes."),
 ("k4", "Check with docker P S dash A. The list is empty. The images are still saved, so next time, it starts in a second.", [("run", "docker ps -a"), ("at", "images"), ("run", "docker images")], "Check with docker ps -a. The list is empty. The images are still saved, so next time, it starts in a second."),
 ("g1", "One tip for cloud machines. Most of them have no desktop, so you open the page from your own laptop instead. Allow port eighty eighty in the cloud firewall, for your own I P address only.", [S("cloud"), ("at", "Allow"), S("cloud", 1)], "One tip for cloud machines. Most of them have no desktop, so you open the page from your own laptop instead. Allow port 8080 in the cloud firewall, for your own IP address only."),
 ("g2", "Then use the machine's public I P address in place of localhost. And close the port when you finish.", [S("cloud", 2), ("at", "close"), S("cloud", 3)], "Then use the machine's public IP address in place of localhost. And close the port when you finish."),
 ("z1", "Let's go over it. An image is the packed app, and a container is a running copy of it. Docker run starts one, and dash P lets your browser in.", [S("recap", 1), ("at", "run"), S("recap", 2)], "Let's go over it. An image is the packed app, and a container is a running copy of it. docker run starts one, and -p lets your browser in."),
 ("z2", "Docker P S shows what's running, and docker logs shows what it's doing. When you're done, stop it, and remove it.", [S("recap", 3), ("at", "done"), S("recap", 4)], "docker ps shows what's running, and docker logs shows what it's doing. When you're done, stop it, and remove it."),
 ("z3", "Now try one yourself. Run a different web server, called Apache, on port eighty eighty two. If your browser says it works, you've understood this lab. In the next one, we fix containers that go wrong.", [S("try"), ("at", "next"), S("try", 1)], "Now try one yourself. Run a different web server, called Apache, on port 8082. If your browser says \"It works!\", you've understood this lab. In the next one, we fix containers that go wrong."),
]

# Zoom in while a line is explained: beat: [(from word, x, y, width, last beat)] in screen pixels.
ZOOM = {
 "c2": [("client", 0, 40, 1000), ("server", 0, 330, 1000)],
 "h2": [("read", 0, 40, 1000, "h4")],
 "h7": [("Exited", 0, 40, 1440)],
 "r2": [("status", 0, 40, 1340)],
 "o2": [("address", 0, 27, 1000)],
 "x2": [("end", 1100, 40, 820)],
 "x4": [("left", 0, 40, 1100)],
}

# The explanation slides: data-n appears from step n, data-h is highlighted at step n. Styles are in slides.html.
SLIDES = r"""
<section id="title"><div style="position:absolute;left:150px;top:350px;border-left:7px solid var(--y);padding-left:50px"><div class="y" style="font:600 32px Outfit;letter-spacing:.14em">HANDS-ON LAB</div><h1 style="margin:22px 0">Install Docker and run<br>your first containers</h1><div class="sub">No Docker experience needed. We start from an empty machine.</div></div></section>
<section id="why"><h2>The problem Docker solves</h2><div class="grid">
<div class="card" data-n="1"><h3>Your laptop</h3><p>The app works.<br>Python 3.13, the right settings, the right libraries.</p><h3 class="ok" style="margin-top:34px">✓ Works</h3></div>
<div class="card" data-n="2"><h3>The server</h3><p>The same app.<br>A different Python version, one library missing.</p><h3 class="bad" style="margin-top:34px">✗ Crashes</h3></div></div>
<div class="row" data-n="3" style="margin-top:56px;font-size:44px"><span>Docker packs the app <b class="y">with everything it needs</b>, so it runs the same everywhere.</span></div></section>
<section id="words"><h2>Two words to know</h2><div class="grid">
<div class="card" data-n="1"><h3 class="y">Image</h3><p>The packed box: the app, its libraries and its settings. It just sits there. Nothing is running.</p><p style="margin-top:28px;color:var(--tx)">Like a recipe.</p></div>
<div class="card" data-n="2"><h3 class="y">Container</h3><p>A running copy of an image. You can start many from the same image.</p><p style="margin-top:28px;color:var(--tx)">Like the meal you cook from the recipe.</p></div></div></section>
<section id="build"><h2>What you'll have running</h2><div class="flow">
<div class="node" data-n="1">Your browser<small>localhost:8080</small></div><div class="arr" data-n="2">port 8080<b>→</b></div>
<div class="node" data-n="2">Your machine<small>with Docker installed</small></div><div class="arr" data-n="3">port 80<b>→</b></div>
<div class="node" data-n="3">Container<small>a web server<br>called nginx</small></div></div></section>
<section id="where"><h2>Where can you do this lab?</h2>
<div class="row" data-n="1"><span class="num">1</span><span><b class="y">A Linux machine on Azure</b>: this is what I'm using</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b>Any other cloud</b>: AWS, Google Cloud and others. The steps are the same on Ubuntu Linux</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b>Your own laptop with Docker Desktop</b>: Windows, Mac or Linux. Install it, start it, and skip the install step here</span></div>
<div class="row" data-n="4"><span class="num">4</span><span><b>A GitHub Codespace</b>: a ready machine in your browser</span></div></section>
<section id="runcmd"><h2>Read the command before you run it</h2><div class="cmd"><span data-h="1">docker run</span> <span data-h="2">-d</span> <span data-h="3">--name web</span> <span data-h="4">-p 8080:80</span> <span data-h="5">nginx:1.30</span></div>
<div class="ex" data-n="1"><code>docker run</code><span>Make a container from an image, and start it</span></div>
<div class="ex" data-n="2"><code>-d</code><span>Run in the background, so you get your terminal back</span></div>
<div class="ex" data-n="3"><code>--name web</code><span>Call it "web", so it's easy to find</span></div>
<div class="ex" data-n="4"><code>-p 8080:80</code><span>Your machine's port <b class="y">8080</b> leads to the container's port <b class="y">80</b></span></div>
<div class="ex" data-n="5"><code>nginx:1.30</code><span>The image to use, and its version</span></div></section>
<section id="port"><h2>What -p 8080:80 does</h2><div class="flow">
<div class="node">Your machine<small>door number 8080</small></div><div class="arr" data-n="1">-p 8080:80<b>→</b></div><div class="node">Container<small>door number 80<br>nginx listens here</small></div></div>
<div class="row" data-n="2" style="margin-top:80px;justify-content:center"><span><b class="y">Left</b> is your machine. <b class="y">Right</b> is the container.</span></div>
<div class="row" data-n="3" style="justify-content:center"><span class="bad">Leave -p out, and the browser can't get in.</span></div></section>
<section id="cloud"><h2>On a cloud server with no desktop?</h2>
<div class="row" data-n="1"><span class="num">1</span><span>Allow port 8080 in the cloud firewall, <b class="y">only from your own IP address</b></span></div>
<div class="row" data-n="2"><span class="num">2</span><span>On your laptop, open <b class="y" style="font-family:JB">http://&lt;the machine's public IP&gt;:8080</b></span></div>
<div class="row" data-n="3"><span class="num">3</span><span>Close the port again when you finish</span></div></section>
<section id="recap"><h2>What you learned</h2>
<div class="row" data-n="1"><span class="num">1</span><span>An <b class="y">image</b> is the packed app. A <b class="y">container</b> is a running copy.</span></div>
<div class="row" data-n="2"><span class="num">2</span><span><b class="y" style="font-family:JB">docker run</b> starts one. <b class="y" style="font-family:JB">-p 8080:80</b> lets your browser in.</span></div>
<div class="row" data-n="3"><span class="num">3</span><span><b class="y" style="font-family:JB">docker ps</b> shows what's running. <b class="y" style="font-family:JB">docker logs</b> shows what it's doing.</span></div>
<div class="row" data-n="4"><span class="num">4</span><span><b class="y" style="font-family:JB">docker stop</b>, then <b class="y" style="font-family:JB">docker rm</b>, clears it away.</span></div></section>
<section id="try"><h2>Now you try</h2><div class="card"><p style="color:var(--tx);font-size:42px">Run a different web server, called Apache, on port 8082.</p><p style="margin-top:26px">Image: <b class="y" style="font-family:JB">httpd:2.4</b> &nbsp; It listens on port 80 inside the container.</p><p style="margin-top:26px">You've got it when your browser says <b class="ok">It works!</b></p></div>
<div class="row sub" data-n="1" style="margin-top:56px">Next lab: starting, stopping and fixing containers that go wrong</div></section>
"""
