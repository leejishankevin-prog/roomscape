// One face of a free-standing wall (side 1 = front, -1 = back).
export const faceOf=(k,side=1)=>{const t=k.r*Math.PI/180,nx=Math.sin(t)*side,nz=Math.cos(t)*side;return{len:k.w,nx,nz,dx:nz,dz:-nx,x:k.x+nx*.04,z:k.z+nz*.04,th:Math.atan2(nx,nz)};};
// Nearest wall face under the pointer ray (origin o, direction v), even over an existing opening.
export function pick(o,v,faces,H){let best=null;for(const f of faces){const facing=v.x*f.nx+v.z*f.nz;if(facing>-1e-6)continue;const t=((f.x-o.x)*f.nx+(f.z-o.z)*f.nz)/facing;if(t<0||best&&t>=best.t)continue;const u=(o.x+v.x*t-f.x)*f.dx+(o.z+v.z*t-f.z)*f.dz,y=o.y+v.y*t;if(Math.abs(u)<=f.len/2&&y>=0&&y<=H)best={...f,t,u,y};}return best;}
