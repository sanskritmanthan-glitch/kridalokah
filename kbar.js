/* Krīḍālokaḥ bar for the classic games: a slim link home at the top. */
(function(){
  var css=document.createElement('style');
  css.textContent='.kbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#0b0d26;color:#f2f0ff;font:600 13px/1.2 Inter,system-ui,sans-serif;letter-spacing:.06em;position:relative;z-index:50}.kbar a{color:#ffc93c;text-decoration:none}.kbar a:hover{text-decoration:underline}.kbar b{font-weight:800}';
  document.head.appendChild(css);
  function add(){if(document.querySelector('.kbar'))return;var b=document.createElement('div');b.className='kbar';
    b.innerHTML='<a href="/"><b>◇ क्रीडालोकः · KRĪḌĀLOKAḤ</b></a><a href="/#games">All games →</a>';
    document.body.insertBefore(b,document.body.firstChild);}
  if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
})();
