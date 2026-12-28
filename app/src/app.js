// The phone's back button closes what is open before it leaves the app
(()=>{const A=window.Capacitor?.Plugins?.App;if(!A)return;A.addListener('backButton',()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d)d.close();else if(scrollY>200)scrollTo({top:0,behavior:'smooth'});else A.exitApp()})})();
