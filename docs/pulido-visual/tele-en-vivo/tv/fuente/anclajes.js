// La piedra se hunde bajo la cota de cada pata y el casquillo sujeta el pie
// a su propia altura. Todas las piezas entran en la geometría de la tabla.
function apoyar(m,pos,px) {
 const {x,y,z,esc,g}=pos, reino=datos.mapa==='reino';
 const suelo=(ax,az=0)=>(altura(x+esc*(ax*Math.cos(g)+az*Math.sin(g)),z+esc*(-ax*Math.sin(g)+az*Math.cos(g)))-y)/esc;
 const c=suelo(px), l=Math.max(.12,.65-c);
 m.bloque(.48,l,.48,['#533423','#774729'],{x:px,y:-l/2,r:.045});
 const a=reino?'#77534d':'#695954', b=reino?'#a88779':'#988876', d=reino?'#c6a58f':'#b3a58c';
 const alto=reino?1.14:.57, tope=c+alto;
 m.bloque(1.52,1.14,1.52,[a,b],{x:px,y:c-.37,r:.085});
 if(reino) {
   m.bloque(1.26,.83,1.26,[a,b],{x:px,y:c+.57,r:.065});
   m.caja(1.28,.08,1.28,a,{x:px,y:c+.54});
 } else {
   m.bloque(1.29,.42,1.29,[a,b],{x:px,y:c+.28,r:.1});
 }
 m.bloque(1.44,.24,1.44,[b,d],{x:px,y:tope-.09,r:.074});
 m.bloque(.81,.22,.81,TONO.fierro,{x:px,y:tope+.11,r:.045});
 m.bloque(.58,.43,.58,TONO.fierro,{x:px,y:tope+.25,r:.048});
 m.esfera(.083,TONO.oro,{x:px,y:tope+.31,z:.31,n:8,m:5,sz:.6});
 const r=semilla(px<0?84:158);
 for(let j=0;j<7;j++) {
   const lado=(j%2?1:-1), ex=px+lado*(j<4?.79+r()*.26:r()*.74), ez=j<4?.12+.6*r():.78+.17*r();
   const ey=suelo(ex,ez)-.07;
   if(j<3){m.esfera(.19+r()*.16,[a,b],{x:ex,y:ey,z:ez,sy:.71,n:7,m:4});continue}
   const h=(.25+.39*r())*(reino?.66:1);
   for(let i=-2;i<=2;i++) {
     const rot=-.31*i+.08, largo=h*(.81+.29*r());
     m.cil(.072,.008,largo,TONO.pasto[i+2===4?0:(i+2)%3],{x:ex+(.07+.102*largo)*i,y:ey+.41*largo,z:ez+.12*r(),n:5,rz:rot,rx:.25,sz:.58,abierto:true})
   }
   if(j===3||j===6) {
     m.cil(.019,.019,h*1.16,'#538446',{x:ex,y:ey+.52*h,z:ez,n:5});
     m.esfera(.118,TONO.flor,{x:ex,y:ey+1.09*h,z:ez,n:8,m:5,sy:.61});
     m.esfera(.061,'#fff2ad',{x:ex,y:ey+1.09*h+.05,z:ez+.028,n:6,m:4})
   }
 }
}
// La cadena de la montaña tiene catorce eslabones en la fila delantera.
// La nueva suspensión se engancha a la cara inferior del quinto y el decimotercero.
function colgar(m,pos,lado) {
 const {x,y,z,g,esc}=pos, k=lado<0?4:12;
 const tramo=(k+.5)/14*(CUELGA.length-1), iz=Math.floor(tramo), d=tramo-iz;
 const interpolar=(n)=>mezcla(CUELGA[iz][n],CUELGA[iz+1][n],d);
 const a=new T.Vector3(5.82*lado,4.73,0);
 const b=new T.Vector3(interpolar(0)-x,interpolar(2)-1.27-y,interpolar(1)+1.55-z);
 b.applyAxisAngle(new T.Vector3(0,1,0),-g).divideScalar(esc);
 const A='#f0ca77',B='#c9944d',negro='#724034';
 m.bloque(.63,.42,.66,negro,{x:a.x,y:4.35,r:.08});
 m.bloque(.48,.25,.54,A,{x:a.x,y:4.59,r:.08});
 m.esfera(.096,A,{x:a.x,y:4.36,z:.37,n:8,m:5,sz:.6});
 const dir=b.clone().sub(a), largo=dir.length(), n=Math.max(3,Math.round(largo/.46)), paso=largo/n;
 const giro=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
 for(let i=0;i<=n;i++) {
   const anillo=new T.TorusGeometry(.197,.071,7,14);
   anillo.scale(1,paso*.642/.197,1);
   anillo.rotateY(i%2===0?.26:1.23);
   anillo.applyQuaternion(giro);
   const sitio=a.clone().lerp(b,i/n);
   m.pon(anillo,i%2?[B,A]:A,{x:sitio.x,y:sitio.y,z:sitio.z});
 }
}
