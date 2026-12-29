// Una sola cámara perspectiva. El reloj se expresa en segundos de la emisión.
function trayectoria(st, V){
 const {base, a, hoy}=st;
 const absoluto=arr=>arr.map((v,i)=>v+base.toArray()[i]);
 // Los objetivos, además de la cámara, se mueven. Dejamos que la mirada
 // entre antes en la curva. La velocidad y la tangente se conservan al pasarla.
 const ruta={
   valle:[
     [6.6,[-13,18,125],[-8,1.1,95],34],
     [9.4,[-2,19.6,114],[2.2,2.6,82],35.5],
     [12.0,[6,19.8,103],[1,4,70],35],
     [14.8,[5.5,18.4,93],[.65,9,57],34.8],
   ],
   reino:[
     [6.6,[-14,19,122],[-9,1.1,94],34.5],
     [9.5,[-5,23,106],[-9,3.7,71],34],
     [12,[-6,25,92],[-5,9.8,48],35.5],
     [14.8,[7,26,77],[3.4,14.6,34],34.8],
   ],
   remiendo:[
     [6.6,[-14,18,125],[-7,1.2,92],34],
     [9,[-8.8,30,98],[-4,8.6,57],35],
     [11.8,[12,35,91],[19,15,34],36],
     [14.8,[38,37,71],[34,22,20],35.6],
   ],
 }[datos.mapa];
 const principal=[0,[0,24.7,227],[0,17.6,23],29.8];
 const foco=absoluto(V.mira), ojo=absoluto(V.ojo);
 const rel=(v,x,y,z)=>[v[0]+x,v[1]+y,v[2]+z];
 const salida={
   valle:[[6,38,68],[18,53,5],26.8],
   reino:[[24,45,61],[30,55,-4],24.5],
   remiendo:[[15,48,58],[14,54,0],25.5],
 }[datos.mapa];
 const lista=[principal,[1.45,[-.8,25.4,220],[-1.7,16.9,24],29.7],
   [4.37,[-12.5,22.5,137],[-11.8,1.2,98.5],31.6],
   [5.12,[-12.5,22.5,137],[-11.8,1.2,98.5],31.6],...ruta,
   [18,rel(ojo,-1.95,.7,1.7),rel(foco,-.31,.08,-.2),V.fov+.25],
   [22,rel(ojo,-.84,.4,.6),rel(foco,-.17,.04,-.12),V.fov+.1],
   [26, ojo,foco,V.fov],
   [30,rel(ojo,1,.48,.63),rel(foco,.1,.08,.22),V.fov+.28],
   [32,rel(ojo,1.54,1.12,1.95),rel(foco,.25,.47,.26),V.fov+.75],
   [35.51,...salida],[36.26,...salida],
   [39.07,[2.5,26.7,203],[.7,20.6,19],30.4],[40,...principal.slice(1)]];
 const cortes=lista.map(([u,p,o,f])=>[u,[...p,...o,f]]);
 const deriv=(i,d)=>{
   const ac=cortes[i],prev=cortes[i-1],next=cortes[i+1];if(!prev||!next)return 0;
   const ant=(ac[1][d]-prev[1][d])/(ac[0]-prev[0]),fut=(next[1][d]-ac[1][d])/(next[0]-ac[0]);
   return ant*fut<=0?0:(2*ant*fut)/(ant+fut)
 };
 return t=>{
   let i=1;while(i<cortes.length-1&&cortes[i][0]<t)i++;
   const [t0,A]=cortes[i-1],[t1,B]=cortes[i],d=t1-t0,u=Math.max(0,Math.min(1,(t-t0)/d));
   const v=A.map((a,j)=>a+(B[j]-a)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*deriv(i-1,j)-u*deriv(i,j)));
   return {p:v.slice(0,3),o:v.slice(3,6),fov:v[6]};
 };
}
