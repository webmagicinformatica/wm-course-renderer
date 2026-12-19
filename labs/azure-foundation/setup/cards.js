// Cards for the Azure Foundation lab "Set up your lab environment" (id setup).
// Rendered by src/labvideo/cards.js, which passes page(), show() and the lab's script.
module.exports = ({ page, show, script }) => {
  
  const CARDS = {
    hook: () => page(`<div class="center" style="top:300px">
      <div class="k">Before your first Azure lab</div>
      <div class="big" style="margin-top:34px">A place to build, and <span class="y">a way to know what it costs</span>.</div></div>`),
    title: () => page(`<div class="abs" style="left:200px;top:330px;border-left:6px solid var(--y);padding-left:44px">
      <div class="k">Azure Foundation · Hands-on lab</div>
      <div class="mono" style="font:600 36px 'JetBrains Mono';color:var(--y);margin-top:22px">Azure portal</div>
      <div class="big" style="font-size:100px;margin-top:10px">${script.title}</div>
      <div class="txt" style="margin-top:18px;max-width:1300px">${script.subtitle}</div></div>
      <div class="abs" style="right:150px;bottom:130px" data-logo="84"></div>`, { noTag: true, noLogo: true }),
    prereq: () => page(`<div class="abs glass box" style="left:420px;top:250px;width:1080px">
      <div class="k">What you need</div>
      <div class="list" style="margin-top:36px">
        <div class="row"><span class="n d">✓</span><span>An Azure subscription where you are Owner<br><span style="font-size:.75em;opacity:.7">a free account gives you one</span></span></div>
        <div class="row"><span class="n d">✓</span>An email inbox you check</div>
        <div class="row"><span class="n d">✓</span>Nothing to install</div>
        <div class="row"><span class="n d">✓</span>About 15 minutes · costs nothing</div></div></div>`),
    account: (n) => page(`<div class="abs glass box" style="left:150px;top:130px;width:780px;height:810px">
      <span class="chip y">NO ACCOUNT YET? FREE ACCOUNT</span>
      <div class="mono" style="font:600 40px 'JetBrains Mono';color:var(--y);margin-top:34px">azure.microsoft.com/free</div>
      <div class="txt" style="margin-top:14px">Start free · sign in with a Microsoft account you control</div>
      <div class="list" style="margin-top:30px">
        ${["Your profile", "Verify your phone (text message)", "Add a credit or debit card", "Agree, then <b>Sign up</b>"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>
      <div class="txt" style="margin-top:26px">Finish <b style="color:var(--tx)">every</b> step.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:130px;width:780px;height:810px">
        <span class="chip ok">THAT CREATES YOUR SUBSCRIPTION</span>
        <div class="mid" style="margin-top:34px">Azure subscription 1</div>
        <div class="txt" style="margin-top:6px">Offer: <b style="color:var(--tx)">Free Trial</b> · US$200 credit · 30 days</div>
        <div class="txt" style="margin-top:22px">The card is for identity: not charged<br>(a small hold is reversed).</div>
        <div class="txt" style="margin-top:22px"><span class="y">Skipped the card or stopped halfway?</span><br>No subscription. Finish the sign-up.</div>
        <div class="txt ${show(3, n)}" style="margin-top:22px;border-top:1px solid rgba(255,255,255,.15);padding-top:18px">After 30 days, upgrade to<br><b style="color:var(--tx)">pay-as-you-go</b>, or Azure<br>disables the subscription.</div></div>`),
    mfa: () => page(`<div class="abs glass box" style="left:520px;top:300px;width:880px">
        <span class="chip ok">PROTECT IT</span>
        <div class="mid" style="margin-top:40px">Turn on multifactor authentication</div>
        <div class="txt" style="margin-top:22px">This sign-in is the <b style="color:var(--tx)">Owner</b> of the subscription.<br>That makes it a target.</div></div>`),
    labtag: () => page(`<div class="center" style="top:250px">
      <div class="k">Your lab tag</div>
      <div class="txt" style="margin-top:30px">initials + four digits, all lowercase</div>
      <div class="mono" style="font:700 120px 'JetBrains Mono';color:var(--y);margin-top:30px">ab4821</div>
      <div class="txt" style="margin-top:40px">Later: a storage account named <span class="mono" style="font-size:34px;color:var(--tx)">stshopkart<span class="y">ab4821</span></span></div></div>`),
    steps: () => page(`<div class="abs" style="left:300px;top:240px;width:1320px">
      <div class="k">In the portal: four parts</div>
      <div class="list" style="margin-top:44px">
        ${["Find your <b>subscription</b> (role: Owner, status: Active)", "Resource group <span class='mono y' style='font-size:34px'>rg-azlab</span> · Central India · 2 tags", "Budget <span class='mono y' style='font-size:34px'>azlab-monthly</span> · 500 · alerts 50 / 80 / 100%", "<b>Clean up</b>: delete the resource group"]
          .map((s, i) => `<div class="row"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div></div>`),
    mistake: (n) => page(`<div class="abs glass box" style="left:150px;top:200px;width:760px;height:600px">
      <span class="chip bad">COMMON MISTAKE</span>
      <div class="mid" style="margin-top:40px">"I set a budget, so I can't overspend."</div>
      <div class="txt" style="margin-top:22px">A budget is an <b style="color:var(--tx)">alarm</b>, not a brake.<br>Azure keeps every resource running.<br>You only get an email.</div></div>
      <div class="abs glass box ${show(2, n)}" style="left:990px;top:200px;width:780px;height:600px">
        <span class="chip ok">WHAT KEEPS THE BILL NEAR ZERO</span>
        <div class="list" style="margin-top:40px;gap:22px">
          ${["Every lab ends with a clean-up", "Delete the lab's resource group", "Read the name before you confirm"].map((s, i) => `<div class="row" style="font-size:36px"><span class="n">${i + 1}</span>${s}</div>`).join("")}</div>
        <div class="txt" style="margin-top:30px">Deleting a group deletes everything inside it.</div></div>`),
    recap: (n) => page(`<div class="abs h" style="left:200px;top:440px;font:700 110px Outfit;color:var(--y)">Recap</div>
      <div class="abs" style="left:640px;top:300px;width:2px;height:480px;background:var(--edge)"></div>
      <div class="abs list" style="left:720px;top:300px;width:1050px;gap:60px">
        ${["One subscription where you are Owner, protected with MFA.", "Tag lab resource groups and keep them in Central India.", "A budget alerts at 50, 80 and 100%. It never stops anything. Deleting the group does."]
          .map((s, i) => `<div class="row ${show(i + 1, n)} ${i + 1 < n ? "dim" : ""}" style="font-size:36px;align-items:flex-start"><span class="n">${i + 1}</span><span>${s}</span></div>`).join("")}</div>`),
    next: () => page(`<div class="center" style="top:290px"><div class="k">Next lab</div>
      <div class="big" style="margin-top:26px">Set up Cloud Shell and register providers</div>
      <div class="txt" style="margin-top:24px">Keep the budget on for the whole course.</div>
      <div style="margin-top:80px" data-logo="170"></div>
      <div style="margin-top:30px;font:500 30px Inter;color:var(--tx2)">webmagicinformatica.com</div></div>`, { noLogo: true }),
  };
  return CARDS;
};
