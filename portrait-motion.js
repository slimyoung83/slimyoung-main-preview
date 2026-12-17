'use strict';

// One portrait at a time. Both the mesh and the eyelid landmarks use the
// 1024 x 1536 source image coordinate system, independent of CSS size / DPR.
window.createPortraitMotion = (() => {
  const poses = [
    {
      head:[399,410,246,355], nose:[410,526], neck:[399,724], shoulders:[520,870],
      eyes:[[263,442,358,450,-18,-27,11,4],[454,439,543,409,-30,-11,3,12]],
      timing:[1.70,6.12], cycle:4.68, direction:-1
    },
    {
      head:[580,308,284,325], nose:[833,342], neck:[542,644], shoulders:[537,888],
      eyes:[[623,291,724,285,-5,-39,-1,5],[783,272,820,274,-10,-16,4,17]],
      timing:[2.34,6.87], cycle:5.10, direction:1
    },
    {
      head:[513,354,254,333], nose:[553,474], neck:[526,703], shoulders:[488,795],
      eyes:[[386,414,475,406,-26,-18,0,4],[559,390,650,365,-29,-11,2,6]],
      timing:[1.98,5.64], cycle:4.44, direction:1
    },
    {
      head:[442,260,169,253], nose:[368,381], neck:[483,539], shoulders:[537,641],
      eyes:[[324,308,370,310,-24,-9,11,-3],[419,297,480,277,-24,-9,4,6]],
      timing:[2.15,6.45], cycle:4.92, direction:-1
    }
  ];

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec2 xy;
    uniform vec4 head;
    uniform vec2 nose, neck, shoulders;
    uniform vec4 motion; // yaw, pitch, roll, breath
    out vec2 source;
    const vec2 center = vec2(512.,768.);
    const float focal = 2500.;

    float bell(vec2 p) { return exp(-dot(p,p)); }
    vec3 turn(vec3 v,vec3 angle) {
      vec3 c=cos(angle), s=sin(angle);
      v.xz=mat2(c.x,-s.x,s.x,c.x)*v.xz;
      v.yz=mat2(c.y,s.y,-s.y,c.y)*v.yz;
      v.xy=mat2(c.z,s.z,-s.z,c.z)*v.xy;
      return v;
    }

    void main(){
      source=xy;
      vec2 q=(xy-head.xy)/head.zw;
      float radius=head.z;
      float skull=(1.-smoothstep(.83,1.43,q.y))*(1.-smoothstep(1.04,1.95,abs(q.x)));
      float cheek=radius*(sqrt(max(.02,1.-.84*dot(q,q)))-.12);
      float bridge=radius*.20*bell((xy-nose)/(radius*vec2(.20,.29)));
      float bust=bell((xy-shoulders-vec2(0.,230.))/vec2(425.,445.));
      float z=mix(75.*bust,cheek+bridge,skull);

      // Back-project to a curved surface. Rotate the skull about the base
      // of the neck, with independent inhalation at the ribcage and shoulders.
      vec3 p=vec3((xy-center)*(1.-z/focal),z);
      vec3 pivot=vec3(neck-center,0.);
      vec3 headPose=turn(p-pivot,motion.xyz)+pivot;
      p=mix(p,headPose,skull);
      float clavicle=bell((xy-shoulders)/vec2(590.,215.));
      float breath=motion.w;
      p.z+=breath*(9.*bust+2.*skull);
      p.y-=breath*mix(11.*clavicle+2.5*bust,3.6,skull);
      p.x+=breath*(xy.x-shoulders.x)*.008*clavicle*(1.-skull);
      float w=1.-p.z/focal;
      gl_Position=vec4(p.xy/vec2(512.,-768.),0.,w);
    }`;

  const fragment = `#version 300 es
    precision highp float;
    uniform sampler2D photo;
    uniform vec4 eyeL,eyeR,curveL,curveR;
    uniform float blink;
    in vec2 source;
    out vec4 color;
    vec4 sampleAt(vec2 p){ return texture(photo,p/vec2(1024.,1536.)); }

    // Each eye has independent corners and asymmetric lid arcs. The lid
    // travels over a stationary iris, following the arc of the eyeball.
    vec4 eyelid(vec4 base,vec4 ends,vec4 curve,float side) {
      float width=ends.z-ends.x;
      float u=(source.x-ends.x)/width;
      if(u<-.06 || u>1.06) return base;
      float x=clamp(u,0.,1.);
      float chord=mix(ends.y,ends.w,x);
      float arch=4.*x*(1.-x);
      float top=chord+arch*mix(curve.x,curve.y,x);
      float bottom=chord+arch*mix(curve.z,curve.w,x);
      float k=clamp(width/90.,.58,1.08);
      float y=source.y;
      if(y<top-29.*k || y>bottom+18.*k) return base;
      float mask=smoothstep(-.03,.073,u)*(1.-smoothstep(.927,1.03,u));
      float outer=side<0. ? 1.-x : x;
      float join=chord+arch*max(width*.074,(bottom-chord)*.9);
      float radius=max(22.,width*.56);
      float openAngle=asin(clamp((top-chord)/radius,-.93,0.));
      float shutAngle=asin(clamp((join-chord)/radius,0.,.93));
      float edge=chord+radius*sin(mix(openAngle,shutAngle,blink));
      float d=(y-edge)/k;
      float v=smoothstep(top-19.*k,top-5.*k,y);
      float strength=smoothstep(0.,.21,blink);

      // Texture and light on the curved lid. Retain skin detail without
      // extending the lashes or highlights from the iris into the fold.
      float ridge=top-12.*k;
      vec3 tone=sampleAt(vec2(source.x,ridge)).rgb;
      vec3 avg=(sampleAt(vec2(source.x-3.*k,ridge-1.)).rgb+
                sampleAt(vec2(source.x+3.*k,ridge-1.)).rgb)*.5;
      vec3 cheek=sampleAt(vec2(source.x,bottom+18.*k-.28*d*k)).rgb;
      vec3 skin=mix(mix(tone,avg,.51),cheek,.36);
      float grain=fract(52.982*fract(dot(floor(source),vec2(.06711,.005837))))-.5;
      skin*=.98+.055*sin(v*3.14159)-.095*exp(-.40*abs(d+1.))+.042*grain;
      float creaseDist=abs(y-(top-6.*k+blink*4.*k));
      skin*=1.-.063*exp(-creaseDist/k);
      vec4 result=mix(base,vec4(skin,1.),strength*mask*v*(1.-smoothstep(-1.,1.6,d)));

      // Short, tapered lash clusters turn down during closure. The lower
      // lid covers only the bottom rim, not the iris while the eye is open.
      float lower=bottom+min(0.,join-bottom)*blink;
      float under=smoothstep(lower-1.5*k,lower+1.3*k,y)*(1.-smoothstep(bottom+2.*k,bottom+9.*k,y));
      result.rgb=mix(result.rgb,mix(base.rgb,cheek,.68),mask*blink*under);
      float dr=d+(.35-.73*blink);
      float strand=u*width-side*dr*(.58*outer+.09)+.07*sin(dr);
      float cluster=.5+.5*sin(1.23*strand+2.*sin(strand*.44));
      float fiber=pow(.5+.5*sin(strand*2.83+.42*sin(strand*1.4)),3.);
      float reach=(1.1+4.7*outer+2.7*cluster)*(.57+.43*arch);
      float f=abs(dr);
      float lashes=mix(1.-smoothstep(-1.,1.,dr),smoothstep(-1.,1.,dr),blink)*pow(max(0.,1.-f/reach),1.25)*(.48*cluster+.52*fiber);
      float line=exp(-.54*dr*dr/(.65+1.57*outer));
      float shadow=exp(-.055*dr*dr)*.25;
      float weight=(.35+.65*smoothstep(.0,.23,outer));
      float amount=clamp(.79*line+shadow+.78*lashes,0.,.965);
      result.rgb=mix(result.rgb,vec3(.125,.059,.056),amount*weight*strength*mask);
      return result;
    }
    void main(){
      color=sampleAt(source);
      if(blink>.001){
        color=eyelid(color,eyeL,curveL,-1.);
        color=eyelid(color,eyeR,curveR,1.);
      }
    }`;

  function smooth(value) {
    const x = Math.min(1,Math.max(0,value));
    return x*x*(3-2*x);
  }
  function expression(pose, seconds) {
    const t=seconds%8.5;
    let blink=0,nod=0;
    for(const time of pose.timing) {
      const dt=t-time;
      blink+=smooth((dt+.112)/.112)*(1-smooth((dt-.022)/.176));
      nod+=Math.exp(-Math.pow((dt-.064)/.29,2));
    }
    const phase=seconds*2*Math.PI/pose.cycle;
    const breath=.5-.5*Math.cos(phase+.23*Math.sin(phase));
    const sign=pose.direction;
    const ease=smooth(t/.65)*smooth((8.5-t)/.80);
    return {
      blink,
      motion:[
        sign*(.030*Math.sin(t*.79)+.008*Math.sin(t*1.62))*ease,
        (-.023*nod+.014*Math.sin(t*1.22)-.01*breath)*ease,
        sign*(.014*Math.sin(t*.92)+.006*Math.sin(t*1.59))*ease,
        breath*ease
      ]
    };
  }

  function renderer(canvas) {
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl) return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      console.warn('Portrait shader:',gl.getProgramInfoLog(program));
      return null;
    }
    gl.useProgram(program);
    const loc={};
    for(const name of ['head','nose','neck','shoulders','eyeL','eyeR','curveL','curveR','blink','motion']){
      loc[name]=gl.getUniformLocation(program,name);
    }
    const cols=96,rows=144,points=[],indices=[];
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
      points.push(i*1024/cols,j*1536/rows);
      if(j<rows && i<cols){
        const n=j*(cols+1)+i;
        indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
    return {
      setPose(img,pose){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform4fv(loc.head,pose.head);
        for(const key of ['nose','neck','shoulders']) gl.uniform2fv(loc[key],pose[key]);
        for(const [idx,side] of ['L','R'].entries()){
          gl.uniform4fv(loc['eye'+side],pose.eyes[idx].slice(0,4));
          gl.uniform4fv(loc['curve'+side],pose.eyes[idx].slice(4));
        }
        if(gl.getError()!==gl.NO_ERROR) throw Error('Portrait texture unavailable');
      },
      draw(pose,t) {
        const state=expression(pose,t);
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4fv(loc.motion,state.motion);
        gl.uniform1f(loc.blink,state.blink);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      }
    };
  }

  // Keep just two surfaces: one live, the other frozen until the crossfade ends.
  return function createPortraitMotion(scenes){
    const surfaces=[];
    let current=-1, frame=0, previous=0, elapsed=0, playing=false, disabled=false;
    let live=null, request=0;
    function stop(){
      ++request;
      cancelAnimationFrame(frame);
      frame=previous=0;
      playing=false;
    }
    function restorePhotos(){
      stop();
      for(const s of surfaces) s.canvas.remove();
      live=null;
      current=-1;
    }
    function fallback(){
      disabled=true;
      restorePhotos();
    }
    function surface(){
      if(surfaces.length===2) return surfaces.find(s=>s!==live);
      const canvas=document.createElement('canvas');
      canvas.className='sy-performance';
      canvas.setAttribute('aria-hidden','true');
      canvas.addEventListener('webglcontextlost',fallback);
      const gpu=renderer(canvas);
      if(!gpu) return null;
      const s={canvas,gpu};
      surfaces.push(s);
      return s;
    }
    function size(parent,canvas){
      const w=Math.min(1024,Math.ceil(parent.clientWidth*Math.min(2,devicePixelRatio)/2)*2);
      if(w>0 && canvas.width!==w){
        canvas.width=w;
        canvas.height=w*1.5;
      }
    }
    function tick(now){
      if(!playing || !live) return;
      if(!previous) previous=now;
      if(now-previous>=1000/30-1){
        elapsed+=Math.min(.1,(now-previous)/1000);
        previous=now;
        live.gpu.draw(poses[current],elapsed);
      }
      frame=requestAnimationFrame(tick);
    }
    async function select(index) {
      const ticket=++request;
      const container=scenes[index].querySelector('.sy-portrait');
      const img=container.querySelector('img');
      try {
        await img.decode();
        if(ticket!==request || !playing || disabled || current!==index) return;
        const next=surface();
        if(!next) return fallback();
        size(container,next.canvas);
        next.gpu.setPose(img,poses[index]);
        next.gpu.draw(poses[index],0);
        container.append(next.canvas);
        live=next;
        elapsed=0;
        frame=requestAnimationFrame(tick);
      } catch {
        // file: origins or browsers that cannot upload a texture keep the photo.
        if(ticket===request) fallback();
      }
    }
    window.addEventListener('resize',()=>{
      if(!live || current<0 || !scenes[current].contains(live.canvas)) return;
      size(live.canvas.parentElement,live.canvas);
      live.gpu.draw(poses[current],elapsed);
    });
    return function sync(index,paused,reduced) {
      if(disabled) return;
      if(reduced) return restorePhotos();
      if(current!==index) {
        stop();
        current=index;
        elapsed=0;
      }
      if(paused) {
        if(live && !scenes[index].contains(live.canvas)) scenes[index].querySelector('.sy-performance')?.remove();
        return stop();
      }
      if(playing) return;
      playing=true;
      if(live && scenes[index].contains(live.canvas)) frame=requestAnimationFrame(tick);
      else select(index);
    };
  };
})();
