var chip='MStar',brk=false,bTmr=null,lv='JEIDA';
var v={vgh:28.0,vgl:-7.5,avdd:15.5,vcom:6.2};

document.addEventListener('deviceready',function(){
  log('[SYSTEM] Native Android Hardware Ready!','#34d399');
},false);

function log(t,c){
  var lg=document.getElementById('cLog');
  if(!lg){alert(t);return;}
  var d=document.createElement('div');
  d.style.color=c||'#4ade80';
  d.textContent=t;
  lg.appendChild(d);
  lg.scrollTop=lg.scrollHeight;
}

function clr(){var lg=document.getElementById('cLog');if(lg)lg.innerHTML='[CLEARED]<br>';}
function go(i){var e=document.getElementById(i);if(e)e.scrollIntoView({behavior:'smooth'});}

function sCh(b,n){
  document.querySelectorAll('.chb').forEach(function(x){x.classList.remove('act')});
  b.classList.add('act');chip=n;
  var ct=document.getElementById('cTag');if(ct)ct.textContent=n;
  log('[CHIP] '+n,'#38bdf8');
}

function cOTG(){
  var bd=parseInt(document.getElementById('bd').value,10);
  if(!window.serial){alert('OTG Cable lagayein aur USB Permission Allow karein!');return;}
  serial.requestPermission(function(){
    serial.open({baudRate:bd,dataBits:8,stopBits:1,parity:0},function(){
      document.getElementById('stS').textContent='USB OTG CONNECTED ('+bd+')';
      log('[USB OTG] Connected at '+bd,'#34d399');
      serial.registerReadCallback(function(data){
        var str=new TextDecoder().decode(new Uint8Array(data));
        if(str.trim())log(str.trim(),'#e2e8f0');
      },function(e){log('[OTG ERR] '+e,'#ef4444')});
    },function(e){alert('OTG Open Error: '+e)});
  },function(e){alert('USB Permission Denied: '+e)});
}

function cBT(){
  if(!window.bluetoothSerial){alert('Bluetooth Plugin not ready!');return;}
  bluetoothSerial.list(function(devs){
    if(!devs||devs.length===0){
      alert('Koi Paired Bluetooth Device nahi mila! Pehle Phone Settings > Bluetooth me HC-05 ko Pair (PIN: 1234) karein aur App Info me Nearby Devices Allow karein.');
      return;
    }
    var h='';
    devs.forEach(function(d){
      h+='<button class="dev-btn" onclick="connDev(\''+d.address+'\',\''+(d.name||'Device')+'\')">ᛒ '+(d.name||'Unknown')+' ('+d.address+')</button>';
    });
    document.getElementById('mT').textContent='Select Bluetooth Device';
    document.getElementById('mB').innerHTML=h;
    document.getElementById('iMod').style.display='flex';
  },function(e){alert('Bluetooth Permission Error: App Info me Nearby Devices Allow karein ('+e+')')});
}

function connDev(addr,name){
  document.getElementById('iMod').style.display='none';
  log('[BT] Connecting to '+name+'...','#38bdf8');
  bluetoothSerial.connect(addr,function(){
    document.getElementById('stS').textContent='BT CONNECTED: '+name;
    log('[BT] Connected to '+name,'#34d399');
    bluetoothSerial.subscribe('\n',function(d){log(d.trim(),'#e2e8f0')});
  },function(e){alert('Bluetooth Connect Failed: '+e)});
}

function tx(c){
  log('TX > '+c,'#38bdf8');
  if(window.serial)serial.write(c+'\r\n',function(){},function(){});
  if(window.bluetoothSerial)bluetoothSerial.write(c+'\r\n',function(){},function(){});
}

function tBrk(){
  brk=!brk;var b=document.getElementById('bkB');
  if(brk){b.textContent='Break: ON';b.classList.add('on');bTmr=setInterval(function(){tx('\r\n')},120)}
  else{b.textContent='Break: OFF';b.classList.remove('on');clearInterval(bTmr)}
}

function sKey(k,h){tx('IR '+k+' ('+h+')')}
function pCmd(a){tx(chip+'_'+a)}
function tLV(){lv=(lv==='JEIDA')?'VESA':'JEIDA';document.getElementById('lvB').innerHTML='🎨 '+lv;tx('LVDS='+lv)}
function aV(r,d){v[r]=parseFloat((v[r]+d).toFixed(1));document.getElementById(r+'V').textContent=v[r].toFixed(1);tx(r.toUpperCase()+'='+v[r].toFixed(1)+'V')}
function sCus(){var i=document.getElementById('cIn');if(i&&i.value.trim()){tx(i.value.trim());i.value=''}}
function opM(t){
  document.getElementById('mT').textContent=(t==='emmc')?'📍 eMMC ISP TP':'🔌 UART Pinout';
  document.getElementById('mB').innerHTML=(t==='emmc')?'CMD, CLK, DAT0, GND, VCCQ(1.8V), VCC(3.3V)':'VGA: Pin 4/11 TX/RX, Pin 12/15 SDA/SCL, Pin 5/10 GND';
  document.getElementById('iMod').style.display='flex';
}
