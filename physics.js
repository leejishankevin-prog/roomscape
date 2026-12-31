// Minecraft-style walking: 20 ticks a second, 1 block = 1 metre.
export const TICK=.05, EYE=1.62;
export const player=(x,z)=>({x,y:0,z,vx:0,vy:0,vz:0,ground:true});
export function tick(p,k,yaw,free,height){
 let f=(k.f?1:0)-(k.b?1:0),s=(k.r?1:0)-(k.l?1:0);const n=Math.hypot(f,s)||1,speed=k.sneak?.3:k.sprint&&f>0?1.3:1;
 const a=(p.ground?.098:.0196)*speed/n;f*=a;s*=a;
 p.vx+=-Math.sin(yaw)*f+Math.cos(yaw)*s;p.vz+=-Math.cos(yaw)*f-Math.sin(yaw)*s;
 if(k.jump&&p.ground){p.vy=.42;p.ground=false;}
 if(free(p.x+p.vx,p.z))p.x+=p.vx;else p.vx=0;
 if(free(p.x,p.z+p.vz))p.z+=p.vz;else p.vz=0;
 const drag=p.ground?.546:.91;p.vx*=drag;p.vz*=drag;
 if(!p.ground){p.y+=p.vy;p.vy=(p.vy-.08)*.98;const top=Math.max(0,height-EYE-.1);if(p.y>top){p.y=top;p.vy=Math.min(p.vy,0);}if(p.y<=0){p.y=0;p.vy=0;p.ground=true;}}
}
