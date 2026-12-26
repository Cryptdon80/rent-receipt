// RentReceipt professional sign-in — Firebase Auth (free Spark plan).
// Google + email/password + password reset. Landlord / tenant role segmented control.
// Split premium layout adapted to the RentReceipt brand (deep green + cream).
(function () {
  'use strict';
  if (document.getElementById('rr-auth-overlay')) return;

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAoodxVAaA1OvEEfMbXeZfADz4mcbp9Azk',
    authDomain: 'rentreceipt-f2ce8.firebaseapp.com',
    projectId: 'rentreceipt-f2ce8',
    storageBucket: 'rentreceipt-f2ce8.firebasestorage.app',
    messagingSenderId: '676098906440',
    appId: '1:676098906440:web:28b67b67eb2f42ea277b7d'
  };
  var SESSION_KEY = 'rentreceipt.session.v1';
  var state = { role: localStorage.getItem('rentreceipt.role') || 'landlord', mode: 'signin', user: null, busy: false };

  var css = [
    '#rr-auth-overlay{position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:1.05fr 1fr;background:#f7f5ef;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#10231b;overflow:auto}',
    '#rr-auth-overlay[hidden]{display:none}',
    '.rr-brand{position:relative;background:radial-gradient(900px 600px at 15% 0%,#166b4d 0%,transparent 55%),linear-gradient(160deg,#0c4a34 0%,#083626 55%,#052a1e 100%);color:#f2f7f3;padding:44px 52px;display:flex;flex-direction:column;overflow:hidden}',
    '.rr-brand:before{content:"";position:absolute;right:-140px;bottom:-140px;width:420px;height:420px;border-radius:50%;border:1px solid rgba(255,255,255,.14);box-shadow:0 0 0 56px rgba(255,255,255,.03),0 0 0 112px rgba(255,255,255,.02)}',
    '.rr-logo{display:flex;align-items:center;gap:12px;font-size:22px;font-weight:800;letter-spacing:-.02em;position:relative}',
    '.rr-logo em{font-style:normal;color:#7fe3b1}',
    '.rr-mark{width:42px;height:42px;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);display:grid;place-items:center}',
    '.rr-hero{margin:auto 0;position:relative;max-width:520px}',
    '.rr-eyebrow{text-transform:uppercase;letter-spacing:.18em;font-size:12px;font-weight:700;color:#8fe6b6;margin:0 0 18px}',
    '.rr-hero h1{font-size:clamp(38px,4.6vw,60px);line-height:1.04;letter-spacing:-.03em;margin:0 0 20px;font-weight:800}',
    '.rr-hero p{font-size:18px;line-height:1.6;color:rgba(242,247,243,.82);margin:0}',
    '.rr-proof{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:42px;position:relative}',
    '.rr-proof div{border-top:1px solid rgba(255,255,255,.22);padding-top:14px}',
    '.rr-proof strong{display:block;font-size:21px;letter-spacing:-.02em}',
    '.rr-proof span{font-size:13px;color:rgba(242,247,243,.72);line-height:1.45;display:block;margin-top:4px}',
    '.rr-quote{position:relative;margin-top:38px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:20px 22px;font-size:15px;line-height:1.6;color:rgba(242,247,243,.9)}',
    '.rr-quote b{color:#fff}',
    '.rr-panel{display:flex;align-items:center;justify-content:center;padding:44px 40px}',
    '.rr-form{width:100%;max-width:430px}',
    '.rr-form h2{font-size:34px;letter-spacing:-.03em;margin:0 0 8px;font-weight:800}',
    '.rr-sub{color:#5a6d63;font-size:16px;line-height:1.55;margin:0 0 28px}',
    '.rr-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#e9e7de;border-radius:999px;padding:5px;margin:0 0 22px}',
    '.rr-seg .rr-thumb{position:absolute;top:5px;bottom:5px;left:5px;width:calc(50% - 5px);background:#0c4a34;border-radius:999px;transition:transform .28s cubic-bezier(.4,0,.2,1);box-shadow:0 6px 16px rgba(8,54,38,.28)}',
    '.rr-seg[data-role="tenant"] .rr-thumb{transform:translateX(100%)}',
    '.rr-seg button{position:relative;z-index:1;border:0;background:transparent!important;padding:13px 10px;font-size:16px;font-weight:700;color:#43564c;border-radius:999px;cursor:pointer;transition:color .2s}',
    '.rr-seg button[aria-pressed="true"]{color:#fff}',
    '.rr-google{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;background:#fff;border:1px solid #d8d5cb;border-radius:14px;padding:15px;font-size:16px;font-weight:700;color:#1c2b24;cursor:pointer;box-shadow:0 2px 8px rgba(16,35,27,.05);transition:border-color .15s,box-shadow .15s,transform .15s}',
    '.rr-google:hover{border-color:#b9b5a6;box-shadow:0 6px 18px rgba(16,35,27,.1);transform:translateY(-1px)}',
    '.rr-div{display:flex;align-items:center;gap:14px;color:#8a978f;font-size:13px;font-weight:600;margin:22px 0}',
    '.rr-div:before,.rr-div:after{content:"";flex:1;height:1px;background:#ddd9cc}',
    '.rr-field{margin-bottom:16px}',
    '.rr-field label{display:block;font-size:14px;font-weight:700;margin-bottom:8px}',
    '.rr-input{position:relative}',
    '.rr-input input{width:100%;box-sizing:border-box;border:1px solid #d8d5cb;background:#ffffff!important;color:#10231b!important;border-radius:14px;padding:15px 46px 15px 16px;font-size:16px;color:#10231b;outline:none;transition:border-color .15s,box-shadow .15s}',
    '.rr-input input:focus{border-color:#0c7a52;box-shadow:0 0 0 4px rgba(12,122,82,.14)}',
    '.rr-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;cursor:pointer;color:#6b7d72;font-size:13px;font-weight:700;padding:8px}',
    '.rr-row{display:flex;justify-content:space-between;align-items:center;margin:2px 0 20px;font-size:14px}',
    '.rr-link{border:0;background:none;color:#0c7a52;font-weight:700;cursor:pointer;font-size:14px;padding:4px 0}',
    '.rr-link:hover{text-decoration:underline}',
    '.rr-primary{width:100%;border:0;border-radius:14px;background:#0c4a34;color:#fff;padding:16px;font-size:17px;font-weight:800;cursor:pointer;box-shadow:0 10px 24px rgba(8,54,38,.25);transition:background .15s,transform .15s}',
    '.rr-primary:hover{background:#0a5c40;transform:translateY(-1px)}',
    '.rr-primary:disabled,.rr-google:disabled{opacity:.6;cursor:wait;transform:none}',
    '.rr-status{min-height:24px;margin-top:16px;font-size:14px;font-weight:600;line-height:1.5}',
    '.rr-status.err{color:#b3261e}.rr-status.ok{color:#0c7a52}',
    '.rr-switch{text-align:center;margin-top:10px;color:#5a6d63;font-size:15px}',
    '.rr-legal{text-align:center;color:#93a198;font-size:12.5px;line-height:1.6;margin-top:26px}',
    '#rent-auth{max-width:1100px;margin:18px auto;padding:22px 24px;border:1px solid #dfe5df;border-radius:20px;background:#fff;color:#10231b;box-shadow:0 14px 40px rgba(16,35,27,.08);font-family:Inter,system-ui,sans-serif}',
    '#rent-auth h2{margin:0 0 6px;font-size:28px;letter-spacing:-.02em}',
    '.rr-dash-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}',
    '.rr-dash-row button{border:1px solid #cfd8d1;background:#f7f5ef;border-radius:999px;padding:12px 20px;font-size:15px;font-weight:700;cursor:pointer;color:#10231b}',
    '.rr-dash-row button.rr-solid{background:#0c4a34;color:#fff;border-color:#0c4a34}',
    '@media(max-width:860px){#rr-auth-overlay{display:block;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#f7f5ef}.rr-brand{display:none!important}.rr-panel{display:block;min-height:100dvh;box-sizing:border-box;margin:0;padding:calc(24px + env(safe-area-inset-top)) 22px calc(40px + env(safe-area-inset-bottom));background:#f7f5ef}.rr-panel:before{content:"🧾  RentReceipt";display:block;width:100%;max-width:430px;box-sizing:border-box;margin:0 auto 34px;font-size:22px;line-height:1.3;font-weight:800;letter-spacing:-.02em;color:#0c4a34}.rr-form{margin:0 auto;width:100%}.rr-form h2{margin-top:0}}'
  ].join('');
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var G = '<svg width="21" height="21" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
  var MARK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7fe3b1" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21z"/><path d="M9 8h6M9 12h6"/></svg>';

  var overlay = document.createElement('div');
  overlay.id = 'rr-auth-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Sign in to RentReceipt');
  overlay.innerHTML =
    '<aside class="rr-brand">'
    + '<div class="rr-logo"><span class="rr-mark">' + MARK + '</span><span>Rent<em>Receipt</em></span></div>'
    + '<div class="rr-hero"><p class="rr-eyebrow">Rent proof, sealed</p>'
    + '<h1>Rent paid.<br>Both sides can prove it.</h1>'
    + '<p>Every claim, confirmation and dispute sealed into one SHA-256 hash chain that landlord and tenant can verify — no arguments, just proof.</p>'
    + '<div class="rr-proof"><div><strong>SHA-256</strong><span>Hash-chained receipts</span></div><div><strong>2 sides</strong><span>Landlord + tenant countersign</span></div><div><strong>Free</strong><span>Google or email sign-in</span></div></div>'
    + '<div class="rr-quote">“When the record is shared, the argument disappears.”<br><b>— The RentReceipt principle</b></div>'
    + '</div></aside>'
    + '<main class="rr-panel"><form class="rr-form" id="rr-form" novalidate>'
    + '<h2 id="rr-title">Welcome back</h2>'
    + '<p class="rr-sub" id="rr-subtitle">Sign in to your receipts dashboard.</p>'
    + '<div class="rr-seg" id="rr-seg" data-role="' + state.role + '" role="group" aria-label="I am signing in as">'
    + '<span class="rr-thumb" aria-hidden="true"></span>'
    + '<button type="button" data-role="landlord" aria-pressed="' + (state.role === 'landlord') + '">Landlord</button>'
    + '<button type="button" data-role="tenant" aria-pressed="' + (state.role === 'tenant') + '">Tenant</button></div>'
    + '<button type="button" class="rr-google" id="rr-google">' + G + '<span>Continue with Google</span></button>'
    + '<div class="rr-div">or with email</div>'
    + '<div class="rr-field" id="rr-name-field" hidden><label for="rr-name">Full name</label><div class="rr-input"><input id="rr-name" type="text" autocomplete="name" placeholder="Your name"></div></div>'
    + '<div class="rr-field"><label for="rr-email">Email address</label><div class="rr-input"><input id="rr-email" type="email" autocomplete="email" placeholder="you@example.com" required></div></div>'
    + '<div class="rr-field"><label for="rr-password">Password</label><div class="rr-input"><input id="rr-password" type="password" autocomplete="current-password" placeholder="Your password" required><button type="button" class="rr-eye" id="rr-eye" aria-label="Show password">Show</button></div></div>'
    + '<div class="rr-row"><span id="rr-role-note"></span><button type="button" class="rr-link" id="rr-forgot">Forgot password?</button></div>'
    + '<button type="submit" class="rr-primary" id="rr-submit">Sign in</button>'
    + '<div class="rr-status" id="rr-status" role="status" aria-live="polite"></div>'
    + '<p class="rr-switch" id="rr-switch"></p>'
    + '<p class="rr-legal">Protected by Firebase Authentication. By continuing you agree to keep your rent records accurate and shared with the other party.</p>'
    + '</form></main>';
  document.body.appendChild(overlay);

  var dash = document.createElement('section');
  dash.id = 'rent-auth'; dash.hidden = true;
  var main = document.querySelector('main') || document.body;
  main.insertBefore(dash, main.firstChild);

  function $(id){ return overlay.querySelector('#' + id); }
  function status(msg, kind){ var el = $('rr-status'); el.textContent = msg || ''; el.className = 'rr-status ' + (kind || ''); }
  function roleLabel(){ return state.role === 'landlord' ? 'Landlord' : 'Tenant'; }

  function paint(){
    var seg = $('rr-seg'); seg.dataset.role = state.role;
    seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.role === state.role)); });
    var signup = state.mode === 'signup';
    $('rr-title').textContent = signup ? 'Create your account' : 'Welcome back';
    $('rr-subtitle').textContent = signup ? 'Get started free — set up your ' + state.role + ' receipts in a minute.' : 'Sign in to your ' + state.role + ' receipts dashboard.';
    $('rr-name-field').hidden = !signup;
    $('rr-password').autocomplete = signup ? 'new-password' : 'current-password';
    $('rr-password').placeholder = signup ? 'At least 6 characters' : 'Your password';
    $('rr-forgot').style.visibility = signup ? 'hidden' : 'visible';
    $('rr-submit').textContent = signup ? 'Get started' : 'Sign in';
    $('rr-role-note').textContent = 'Signing in as ' + roleLabel().toLowerCase();
    $('rr-switch').innerHTML = signup
      ? 'Already have an account? <button type="button" class="rr-link" id="rr-mode">Sign in</button>'
      : 'New to RentReceipt? <button type="button" class="rr-link" id="rr-mode">Create an account</button>';
    $('rr-mode').addEventListener('click', function(){ state.mode = signup ? 'signin' : 'signup'; status(''); paint(); });
  }
  $('rr-seg').addEventListener('click', function(e){
    var b = e.target.closest('button[data-role]'); if (!b) return;
    state.role = b.dataset.role; localStorage.setItem('rentreceipt.role', state.role); paint();
  });
  $('rr-eye').addEventListener('click', function(){
    var p = $('rr-password'); var show = p.type === 'password';
    p.type = show ? 'text' : 'password'; this.textContent = show ? 'Hide' : 'Show';
    this.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); p.focus();
  });
  paint();

  function friendly(err){
    var c = (err && err.code) || '';
    var map = {
      'auth/invalid-email': 'That email address does not look right.',
      'auth/user-not-found': 'No account for that email yet — create one below.',
      'auth/wrong-password': 'Incorrect password. Try again or reset it.',
      'auth/invalid-credential': 'Email or password is incorrect.',
      'auth/email-already-in-use': 'That email already has an account — sign in instead.',
      'auth/weak-password': 'Use a password of at least 6 characters.',
      'auth/popup-closed-by-user': 'Google sign-in was closed before finishing.',
      'auth/popup-blocked': 'Your browser blocked the Google popup. Allow popups and retry.',
      'auth/network-request-failed': 'Network problem — check your connection and retry.',
      'auth/too-many-requests': 'Too many attempts. Wait a moment, then try again.',
      'auth/unauthorized-domain': 'This domain is not authorized in Firebase yet.'
    };
    return map[c] || (err && err.message) || 'Something went wrong. Please try again.';
  }
  function busy(on, label){
    state.busy = on;
    $('rr-submit').disabled = on; $('rr-google').disabled = on;
    if (on && label) status(label);
  }

  var authApi = null;
  function loadFirebase(){
    if (authApi) return Promise.resolve(authApi);
    var base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    return Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js')]).then(function(mods){
      var app = mods[0].initializeApp(FIREBASE_CONFIG);
      authApi = { auth: mods[1].getAuth(app), lib: mods[1] };
      authApi.lib.onAuthStateChanged(authApi.auth, onUser);
      return authApi;
    });
  }

  function receipts(){
    var codes = (document.body.innerText || '').match(/RR-[A-Z0-9]{4}-[A-Z0-9]{4}/g) || [];
    return Array.from(new Set(codes)).slice(0, 12);
  }
  function onUser(user){
    state.user = user;
    if (!user){ busy(false); overlay.hidden = false; dash.hidden = true; document.body.style.overflow = 'hidden'; return; }
    var savedRole = localStorage.getItem('rentreceipt.role.' + user.uid);
    if (savedRole) state.role = savedRole;
    else localStorage.setItem('rentreceipt.role.' + user.uid, state.role);
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      name: user.displayName || (user.email || '').split('@')[0],
      email: user.email, role: state.role, uid: user.uid,
      provider: (user.providerData[0] && user.providerData[0].providerId) || 'password',
      signedInAt: new Date().toISOString()
    }));
    overlay.hidden = true; dash.hidden = false; document.body.style.overflow = '';
    var list = receipts().map(function(c){ return '<li>Receipt <strong>' + esc(c) + '</strong> — sealed on the shared chain</li>'; }).join('')
      || '<li>No receipts yet — add your first rent payment below.</li>';
    dash.innerHTML = '<h2>' + roleLabel() + ' dashboard</h2>'
      + '<p>Signed in as <strong>' + esc(user.displayName || user.email) + '</strong> (' + esc(user.email) + ') · Role: <strong>' + roleLabel() + '</strong></p>'
      + '<h3>Your receipts</h3><ul>' + list + '</ul>'
      + '<p>' + (state.role === 'landlord'
          ? 'Confirm or dispute tenant claims, countersign the checkpoint, verify any receipt code.'
          : 'Claim each rent payment, watch for landlord confirmation, verify any receipt code.') + '</p>'
      + '<div class="rr-dash-row"><button type="button" class="rr-solid" id="rr-open">Open my ' + state.role + ' flow</button>'
      + '<button type="button" id="rr-switch-role">Switch to ' + (state.role === 'landlord' ? 'tenant' : 'landlord') + '</button>'
      + '<button type="button" id="rr-signout">Sign out</button></div>';
    dash.querySelector('#rr-signout').addEventListener('click', function(){
      loadFirebase().then(function(a){ return a.lib.signOut(a.auth); }).then(function(){
        localStorage.removeItem(SESSION_KEY); status('Signed out. See you soon.', 'ok');
      });
    });
    dash.querySelector('#rr-switch-role').addEventListener('click', function(){
      state.role = state.role === 'landlord' ? 'tenant' : 'landlord';
      localStorage.setItem('rentreceipt.role', state.role);
      localStorage.setItem('rentreceipt.role.' + user.uid, state.role);
      paint(); onUser(user);
    });
    dash.querySelector('#rr-open').addEventListener('click', function(){
      var target = document.querySelector(state.role === 'landlord' ? '#landlord-flow, #add' : '#add');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  $('rr-google').addEventListener('click', function(){
    if (state.busy) return; busy(true, 'Opening Google sign-in…');
    loadFirebase().then(function(a){
      var provider = new a.lib.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      return a.lib.signInWithPopup(a.auth, provider);
    }).then(function(){ busy(false); status('Signed in with Google.', 'ok'); })
      .catch(function(err){ busy(false); status(friendly(err), 'err'); });
  });

  $('rr-forgot').addEventListener('click', function(){
    var email = $('rr-email').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ status('Enter your email above first, then tap Forgot password.', 'err'); $('rr-email').focus(); return; }
    busy(true, 'Sending password reset email…');
    loadFirebase().then(function(a){ return a.lib.sendPasswordResetEmail(a.auth, email); })
      .then(function(){ busy(false); status('Password reset email sent to ' + email + '. Check your inbox.', 'ok'); })
      .catch(function(err){ busy(false); status(friendly(err), 'err'); });
  });

  $('rr-form').addEventListener('submit', function(e){
    e.preventDefault();
    if (state.busy) return;
    var email = $('rr-email').value.trim();
    var password = $('rr-password').value;
    var name = $('rr-name').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ status('Enter a valid email address.', 'err'); return; }
    if (password.length < 6){ status('Use a password of at least 6 characters.', 'err'); return; }
    var signup = state.mode === 'signup';
    busy(true, signup ? 'Creating your account…' : 'Signing you in…');
    loadFirebase().then(function(a){
      var p = signup
        ? a.lib.createUserWithEmailAndPassword(a.auth, email, password)
        : a.lib.signInWithEmailAndPassword(a.auth, email, password);
      return p.then(function(cred){
        if (signup && name) return a.lib.updateProfile(cred.user, { displayName: name }).then(function(){ return cred; });
        return cred;
      });
    }).then(function(){ busy(false); status(signup ? 'Account created — welcome to RentReceipt.' : 'Signed in.', 'ok'); })
      .catch(function(err){ busy(false); status(friendly(err), 'err'); });
  });

  document.body.style.overflow = 'hidden';
  loadFirebase().catch(function(){ status('Could not reach Firebase. Check your connection and reload.', 'err'); });
})();

