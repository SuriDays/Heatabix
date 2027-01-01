#!/bin/sh
cd /home/claude/game && python3 -c "
u=open('ui.html').read()
u=u.replace('/*ENGINE*/',open('engine2.js').read().rstrip('\n'),1)
u=u.replace('/*DEPTH*/',open('depth.js').read().rstrip('\n'),1)
u=u.replace('/*TREN*/',open('tr_en.js').read().rstrip('\n'),1)
u=u.replace('/*FX*/',open('fx.js').read().rstrip('\n'),1)
u=u.replace('/*WORLD*/',open('world.js').read().rstrip('\n'),1)
u=u.replace('/*H3D*/',(open('hx3d.js').read().rstrip('\n')+'\n'+open('w3plus.js').read().rstrip('\n')),1)
open('index.html','w').write(u)"
V=$(grep -o "const HXV = '[^']*'" ui.html | head -1 | sed "s/const HXV = '//; s/'//")
printf '{"v":"%s"}\n' "$V" > version.json
