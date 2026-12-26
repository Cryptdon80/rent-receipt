// RentReceipt sign-in: landlord + tenant, Google / email, roles, dashboard.
// Static-site session stored on this device (localStorage). Google uses the
// free Google Identity Services flow when a client ID is configured in
// <meta name="google-client-id" content="..."> or window.RENTRECEIPT_GOOGLE_CLIENT_ID.
// Email sign-in works immediately on GitHub Pages with no paid backend.
(function () {
  'use strict';
  if (document.getElementById('rent-auth')) return;
  var KEY = 'rentreceipt.session.v1';
  var css = '#rent-auth{max-width:1100px;margin:14px auto;padding:18px;border:3px solid #12b981;border-radius:18px;background:#fff;color:#07140f;box-shadow:0 12px 40px rgba(0,0,0,.25)}'
    + '#rent-auth h2{margin:0 0 6px;font-size:clamp(24px,4vw,36px)}#rent-auth label{font-weight:800;display:block;margin:10px 0 4px}'
    + '#rent-auth input[type=email],#rent-auth input[type=text]{width:100%;min-height:52px;padding:12px;border:2px solid #07140f;border-radius:12px;font-size:17px;box-sizing:border-box}'
    + '.auth-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.auth-row button,.auth-row label{flex:1 1 200px}'
    + '.auth-row button{min-height:54px;border-radius:999px;border:2px solid #07140f;font-size:17px;font-weight:900;cursor:pointer;background:#f5b301;color:#111;padding:12px 18px}'
    + '#google-signin{background:#fff}#email-signin{background:#12b981;color:#04120c}'
    + '.role-pick{display:flex;gap:10px;flex-wrap:wrap}.role-pick label{flex:1 1 180px;border:2px solid #07140f;border-radius:14px;padding:14px;cursor:pointer;font-size:18px}'
    + '#auth-status{font-weight:800;margin-top:12px;min-height:24px}#dashboard{margin-top:16px;border-top:2px dashed #999;padding-top:14px}'
    + '#dashboard ul{font-size:17px;line-height:1.7}@media(max-width:640px){#rent-auth{margin:8px}.auth-row button,.role-pick label{flex-basis:100%}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function session(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}}
  function save(s){localStorage.setItem(KEY,JSON.stringify(s));render();}
  function receipts(){
    var text=document.body.innerText||''; var codes=text.match(/RR-[A-Z0-9]{4}-[A-Z0-9]{4}/g)||[];
    return Array.from(new Set(codes)).slice(0,12);
  }
  var box=document.createElement('section'); box.id='rent-auth'; box.setAttribute('aria-label','Sign in landlord or tenant');
  var main=document.querySelector('main')||document.body; main.insertBefore(box,main.firstChild);
  function role(){var r=box.querySelector('input[name=rent-role]:checked');return r?r.value:'landlord';}
  function render(){
    var s=session();
    if(!s){
      box.innerHTML='<h2>Sign in — landlord or tenant</h2>'
      +'<p>Free sign-in with Google or email. Choose your role, then see your receipts dashboard.</p>'
      +'<div class="role-pick" role="radiogroup" aria-label="Choose role">'
      +'<label><input type="radio" name="rent-role" value="landlord" checked> I am the landlord</label>'
      +'<label><input type="radio" name="rent-role" value="tenant"> I am the tenant</label></div>'
      +'<label for="auth-name">Name</label><input id="auth-name" type="text" autocomplete="name" placeholder="Your name">'
      +'<label for="auth-email">Email</label><input id="auth-email" type="email" autocomplete="email" placeholder="you@example.com">'
      +'<div class="auth-row"><button type="button" id="google-signin">Continue with Google</button>'
      +'<button type="button" id="email-signin">Sign in with email</button></div>'
      +'<div id="google-button"></div><div id="auth-status" role="status" aria-live="polite"></div>';
      box.querySelector('#email-signin').addEventListener('click',function(){
        var email=box.querySelector('#auth-email').value.trim();
        var name=box.querySelector('#auth-name').value.trim()||email.split('@')[0];
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){box.querySelector('#auth-status').textContent='Enter a valid email address.';return;}
        save({name:name,email:email,role:role(),provider:'email',signedInAt:new Date().toISOString()});
      });
      box.querySelector('#google-signin').addEventListener('click',google);
    } else {
      var list=receipts().map(function(c){return '<li>Receipt <strong>'+esc(c)+'</strong> — sealed on the shared timeline</li>';}).join('')||'<li>No receipts yet. Add a payment claim below.</li>';
      box.innerHTML='<h2>'+esc(s.role==='landlord'?'Landlord':'Tenant')+' dashboard</h2>'
      +'<p>Signed in as <strong>'+esc(s.name)+'</strong> ('+esc(s.email)+') via '+esc(s.provider)+' · Role: <strong>'+esc(s.role)+'</strong></p>'
      +'<div id="dashboard"><h3>Your receipts</h3><ul>'+list+'</ul>'
      +'<p>'+(s.role==='landlord'?'Confirm or dispute tenant claims, countersign the checkpoint, verify and export.':'Claim payments, accept the checkpoint, verify and export.')+'</p></div>'
      +'<div class="auth-row"><button type="button" id="open-role">Open my '+(s.role==='landlord'?'landlord':'tenant')+' buttons</button>'
      +'<button type="button" id="switch-role">Switch to '+(s.role==='landlord'?'tenant':'landlord')+'</button>'
      +'<button type="button" id="sign-out">Sign out</button></div>'
      +'<div id="auth-status" role="status" aria-live="polite">Dashboard ready.</div>';
      box.querySelector('#sign-out').addEventListener('click',function(){localStorage.removeItem(KEY);render();});
      box.querySelector('#switch-role').addEventListener('click',function(){s.role=s.role==='landlord'?'tenant':'landlord';save(s);});
      box.querySelector('#open-role').addEventListener('click',function(){
        var b=document.getElementById(s.role==='landlord'?'iam-landlord':'iam-tenant');
        if(b){b.click();b.scrollIntoView({behavior:'smooth',block:'center'});}
      });
    }
  }
  function google(){
    var meta=document.querySelector('meta[name="google-client-id"]');
    var clientId=window.RENTRECEIPT_GOOGLE_CLIENT_ID||(meta&&meta.content);
    var status=box.querySelector('#auth-status');
    if(!clientId){status.textContent='Google sign-in is ready to enable with a free Google OAuth client ID. Until then, sign in with email above — same landlord/tenant dashboard.';box.querySelector('#auth-email').focus();return;}
    var chosenRole=role();
    var script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
    script.onload=function(){
      window.google.accounts.id.initialize({client_id:clientId,callback:function(resp){
        try{var p=JSON.parse(atob(resp.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
        save({name:p.name||p.email,email:p.email,role:chosenRole,provider:'Google',signedInAt:new Date().toISOString()});}
        catch(e){status.textContent='Google sign-in could not be read. Try email sign-in.';}
      }});
      window.google.accounts.id.renderButton(box.querySelector('#google-button'),{theme:'outline',size:'large',width:320});
      window.google.accounts.id.prompt();
    };
    document.head.appendChild(script);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
