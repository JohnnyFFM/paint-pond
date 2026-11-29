/* ---------- areas of a sheet, free of the browser so they can be tested with node (test-regions.js) ---------- */
const REG={
  /* Splits a template into the areas between its outlines.
     line: Uint8Array, 1 where an outline is (it is changed: specks smaller than minSize count as outline).
     Returns {lab, n, box}: lab[y*w+x] = number of the area (1..n) the pixel belongs to. Outline pixels belong to the
     nearest area, so colour runs under the outline and leaves no white seam. box[4r..4r+3] = x0,y0,x1,y1 of area r. */
  label(line,w,h,minSize){
    const N=w*h,lab=new Uint16Array(N),q=new Int32Array(N);let n=0;
    for(let s=0;s<N;s++){if(line[s]||lab[s])continue;
      n++;let head=0,tail=0;q[tail++]=s;lab[s]=n;
      while(head<tail){const p=q[head++],x=p%w;
        if(x>0&&!line[p-1]&&!lab[p-1]){lab[p-1]=n;q[tail++]=p-1;}
        if(x<w-1&&!line[p+1]&&!lab[p+1]){lab[p+1]=n;q[tail++]=p+1;}
        if(p>=w&&!line[p-w]&&!lab[p-w]){lab[p-w]=n;q[tail++]=p-w;}
        if(p<N-w&&!line[p+w]&&!lab[p+w]){lab[p+w]=n;q[tail++]=p+w;}}
      if(tail<minSize||n>65000){for(let i=0;i<tail;i++){lab[q[i]]=0;line[q[i]]=1;}n--;}}
    if(n){let head=0,tail=0;                       // grow the areas into the outlines, all at the same pace
      for(let p=0;p<N;p++)if(lab[p])q[tail++]=p;
      while(head<tail){const p=q[head++],x=p%w,l=lab[p];
        if(x>0&&!lab[p-1]){lab[p-1]=l;q[tail++]=p-1;}
        if(x<w-1&&!lab[p+1]){lab[p+1]=l;q[tail++]=p+1;}
        if(p>=w&&!lab[p-w]){lab[p-w]=l;q[tail++]=p-w;}
        if(p<N-w&&!lab[p+w]){lab[p+w]=l;q[tail++]=p+w;}}}
    const box=new Int32Array((n+1)*4);
    for(let r=1;r<=n;r++){box[r*4]=w;box[r*4+1]=h;box[r*4+2]=-1;box[r*4+3]=-1;}
    for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){const b=lab[p]*4;if(!b)continue;
      if(x<box[b])box[b]=x;if(y<box[b+1])box[b+1]=y;if(x>box[b+2])box[b+2]=x;if(y>box[b+3])box[b+3]=y;}
    return {lab,n,box};
  },
  /* Flood fill on a free drawing. data: RGBA bytes. Marks every pixel that can be reached from (sx,sy) over pixels of about the
     same colour (tol = allowed sum of the differences in red, green and blue), then widens the patch by `grow` pixels so the
     soft edge of the neighbouring strokes is covered. Returns {mask, x0,y0,x1,y1}. */
  flood(data,w,h,sx,sy,tol,grow){
    const N=w*h,mask=new Uint8Array(N),q=new Int32Array(N),s=sy*w+sx,r0=data[s*4],g0=data[s*4+1],b0=data[s*4+2];
    const ok=p=>{const i=p*4,d=Math.abs(data[i]-r0)+Math.abs(data[i+1]-g0)+Math.abs(data[i+2]-b0);return d<=tol;};
    let head=0,tail=0,x0=sx,y0=sy,x1=sx,y1=sy;q[tail++]=s;mask[s]=1;
    while(head<tail){const p=q[head++],x=p%w,y=(p-x)/w;
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      if(x>0&&!mask[p-1]&&ok(p-1)){mask[p-1]=1;q[tail++]=p-1;}
      if(x<w-1&&!mask[p+1]&&ok(p+1)){mask[p+1]=1;q[tail++]=p+1;}
      if(p>=w&&!mask[p-w]&&ok(p-w)){mask[p-w]=1;q[tail++]=p-w;}
      if(p<N-w&&!mask[p+w]&&ok(p+w)){mask[p+w]=1;q[tail++]=p+w;}}
    for(let k=0,from=0;k<(grow||0);k++){const to=tail;    // q holds every marked pixel; each round adds one ring
      for(let i=from;i<to;i++){const p=q[i],x=p%w;
        if(x>0&&!mask[p-1]){mask[p-1]=1;q[tail++]=p-1;}
        if(x<w-1&&!mask[p+1]){mask[p+1]=1;q[tail++]=p+1;}
        if(p>=w&&!mask[p-w]){mask[p-w]=1;q[tail++]=p-w;}
        if(p<N-w&&!mask[p+w]){mask[p+w]=1;q[tail++]=p+w;}}
      from=to;x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(w-1,x1+1);y1=Math.min(h-1,y1+1);}
    return {mask,x0,y0,x1,y1,count:tail};
  }
};
if(typeof module!=='undefined')module.exports=REG;
