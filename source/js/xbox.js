/* Deepdelve: playing on an Xbox console, in Microsoft Edge (or any copy opened with ?xbox in the address).
   - The controller drives the game, not Edge's mouse pointer.
   - B is Edge's Back button: the page keeps a spare history step, so B never leaves the game; the game
     reads B itself (padBack) to close menus.
   - Keys Edge makes up from the controller (GamepadA, GamepadB...) don't reach the game a second time.
   - The game starts in controller mode with Xbox button names. */
const ONXBOX=/\bXbox\b/i.test(navigator.userAgent)||/[?&]xbox\b/.test(location.search);
if(ONXBOX){
  try{navigator.gamepadInputEmulation='gamepad'}catch(e){}
  document.documentElement.classList.add('xbox');
  try{history.pushState({dd:1},'');addEventListener('popstate',()=>{try{history.pushState({dd:1},'')}catch(e){}})}catch(e){}
  addEventListener('keydown',e=>{if(/^Gamepad/.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}},true);
  addEventListener('keyup',e=>{if(/^Gamepad/.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}},true);
  padAuto='xbox';setTimeout(()=>{setInput('pad');refreshPrompts()},0);
}
