// Cards for the Azure Foundation lab "Set up Cloud Shell and register providers" (id setup-2).
// Rendered by src/labvideo/cards.js, which passes page(), show() and the lab's script.
module.exports = ({ page, show, script }) => {
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Before the labs begin</div>
      <div class="big" style="margin-top:34px">A command line <span class="y">already signed in</span>,<br>and the services switched on.</div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal · Cloud Shell</div>
      <div class="big" style="font-size:92px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1300px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:420px;top:250px;width:1080px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span>Your subscription, where you are Owner</div>
        <div class="row"><span class="n d">✓</span>Your lab tag (for example <span class="mono y" style="font-size:34px">ab4821</span>)</div>
        <div class="row"><span class="n d">✓</span>Nothing to install</div>
        <div class="row"><span class="n d">✓</span>About 10 minutes · free</div></div></div>`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">Four parts</div>
      <div class="list" style="margin-top:44px">
        ${["Open <b>Cloud Shell</b> from the portal's top bar (Bash)", "Save <span class='mono y' style='font-size:34px'>LOC</span> and <span class='mono y' style='font-size:34px'>TAG</span> in <span class='mono' style='font-size:34px'>~/.bashrc</span>", "Portal: Subscription › Settings › <b>Resource providers</b>", "Register all 15 at once with one loop"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON ERROR</span>
      <div class="mono" style="font:500 30px 'JetBrains Mono';margin-top:40px;line-height:1.45">The subscription is not registered to use namespace <span class="y">'Microsoft.App'</span></div>
      <div class="txt" style="margin-top:26px">It only means the provider<br>isn't registered yet.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">THE FIX</span>
        <div class="list" style="margin-top:40px;gap:22px">
          ${["Subscription › Resource providers", "Select the provider", "<b>Register</b>, wait a minute or two"].map((s, i) => `<div class="row" style="font-size:36px"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>
        <div class="txt" style="margin-top:30px">Registering is free and changes nothing else.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:300px;width:2px;height:480px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:300px;width:1050px;gap:60px">
        ${["Cloud Shell: a command line in the portal, already signed in.", "Region and lab tag saved. Without storage, set them each session.", "Register a provider before you create its resources: Subscription › Resource providers."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:36px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Explore regions, zones and region pairs</div>
      <div class="txt" style="margin-top:24px">Keep Cloud Shell for the whole course.</div>
      <div style="margin-top:80px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
