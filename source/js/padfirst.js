/* Deepdelve: read the controller before anything else in the step. Loaded last, so every screen and feature
   (shop, camp folk, events, weapon swap, hirelings...) sees the controller's buttons the same way it sees keys. */
{const _t=tick;tick=function(){pollPad();const o=mpSkipPad;mpSkipPad=true;try{return _t.apply(this,arguments)}finally{mpSkipPad=o}}}
