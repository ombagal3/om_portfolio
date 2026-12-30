(() => {
  const home = document.querySelector('#home')
  const scene = document.querySelector('#scene')
  const bubble = document.querySelector('#hey')
  const canvas = scene.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const [angles, poses, original, meadow, laptop] = ['angles.png','poses.png','valley.png','meadow.png','laptop-poses.png'].map(src=>{
    const img = new Image()
    img.src = src
    return img
  })

  // Seconds, foot position in the 1672 x 941 landscape, standing height.
  const route = [
    [0,185,746,49],[.85,266,760,58],[1.75,366,774,73],
    [2.35,426,801,89],[3.15,532,804,113],[3.92,617,832,139],
    [4.26,640,864,154],[4.72,702,885,174],[5.35,822,896,198],
    [6,943,906,218],[7.85,943,906,218],[8.15,996,896,211],
    [8.42,1023,863,208],[8.7,1047,817,204],[8.98,1067,793,202]
  ]
  const clamp = x => Math.max(0,Math.min(1,x))
  const smooth = x => clamp(x)**2*(3-2*clamp(x))
  function waypoint(t){
    const i = route.findIndex(p=>p[0]>t)
    if(i<0) return route.at(-1).slice(1)
    const a = route[i-1], b = route[i]
    return [1,2,3].map(k=>a[k]+(b[k]-a[k])*(t-a[0])/(b[0]-a[0]))
  }


  // Round corners while retaining the stops at the greeting and the rock.
  function position(t){
    if(t>=8.98 || (t>=6 && t<=7.85)) return waypoint(t)
    const radius=Math.min(.14,t,t<6?6-t:t-7.85,8.98-t)
    const a=waypoint(t-radius), b=waypoint(t), c=waypoint(t+radius)
    return b.map((value,k)=>(a[k]+2*value+c[k])/4)
  }

  // Count steps in units of body height, compensating for depth foreshortening.
  const stride=[0]
  for(let i=1;i<=900;i++){
    const [x,y,h]=position(i/100)
    const [px,py]=position((i-1)/100)
    stride.push(stride[i-1]+Math.hypot(x-px,2.3*(y-py))/(h*.46))
  }

  // Head/torso centres and boot baselines in the four-direction sprite atlas.
  const rows=[
    [[178,305,4],[475,304,4],[787,304,0],[1103,300,2]],
    [[163,615,315],[475,610,317],[782,612,315],[1101,610,315]],
    [[171,924,631],[482,918,628],[792,925,630],[1104,917,631]],
    [[161,1241,947],[474,1240,948],[787,1245,949],[1101,1239,949]]
  ]
  function walk(t,h){
    // Look a little ahead of the feet, turning towards the viewer when stopping.
    const [ax,ay]=position(Math.max(0,t-.09))
    const [bx,by]=position(Math.min(8.98,t+.24))
    let heading=Math.atan2((by-ay)*3,bx-ax)
    if(t<6) heading+=(Math.PI/2-heading)*smooth((t-5.66)/.34)
    else heading+=(Math.PI/2-heading)*(1-smooth((t-7.85)/.32))
    const row=heading>1.17?1:heading>.34?0:heading< -1.34?3:heading< -.34?2:-1
    const phase=stride[Math.round(t*100)]
    const frame=Math.floor(phase*2)%4
    const lift=(1-Math.cos(phase*2*Math.PI))*.009*h
    ctx.save()
    ctx.translate(0,2) // Keep the supporting boot planted
    // As he turns, the cloth passes behind his shoulders.
    const wind=t<6 ? 2*smooth((t-5.62)/.32)-1 : 1
    const rear=row>=2
    const neckY=-h*(rear ? .695 : .68)
    if(!rear) scarf(-h*.04,neckY,h*.49*Math.abs(wind),Math.sign(wind),t)
    if(row===-1){
      pose([0,1,2,1][frame],h+lift)
    } else {
      const [center,base,top]=rows[row][frame]
      const w=220*(h+lift)/(base-top)
      ctx.drawImage(angles,center-110,top,220,base-top,-w/2,-h-lift,w,h+lift)
    }
    if(rear) scarf(.055*h,neckY,.48*h,1,t)
    ctx.restore()
  }

  // Two cloth tails. Waves travel from the fixed knot towards the loose tips.
  function scarf(x,y,length,direction,t){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(direction*length/115,length/115)
    for(const lower of [true,false]){
      const end = lower ? 94 : 115
      for(let j=0;j<end;j+=2){
        const u = j/end
        const phase = t*5.4-j*.058+(lower ? .9 : 0)
        const top = Math.round(((lower?22:-7)*u + (4+11*u)*Math.sin(phase)*Math.min(u*4,1)
          + 4*u*Math.sin(t*3-u*9))/2)*2-7
        const w = 14+Math.round(2*Math.sin(phase))-Math.max(0,j-end+15)*.6
        const color = lower?'#b60e24':'#ed2028'
        ctx.fillStyle='#700e27'
        ctx.fillRect(j,top,3.2,w+3)
        ctx.fillStyle=color
        ctx.fillRect(j,top+1,3.2,w-2)
        ctx.fillStyle=lower?'#e82732':'#ff4841'
        ctx.fillRect(j,top+1,3.2,2)
        if(j>end-20) {
          ctx.fillStyle=color
          ctx.fillRect(j-4,top+12,2.5,3)
        }
      }
    }
    ctx.restore()
  }
  // Preserve the original sitting pose and rock contact, leaving the tails free.

  // All frames line up at the rock, with the backpack resting beside the boots.
  const deskFrames=[
    [90,30,330,444,305],[570,30,330,444,785],[1050,30,340,444,1265],
    [550,545,430,450,777],[1040,545,430,450,1264]
  ]
  function work(t){
    const typing=t-12.55
    const frame=t<10.95?0:t<11.45?1:t<12?2:3+Number(typing%3.7>2.7)
    const [left,top,w,h,anchor]=deskFrames[frame]
    ctx.save()
    ctx.scale(.39,.39)
    ctx.translate(-anchor,frame<3?-463:-976)
    if(frame<3){
      ctx.drawImage(laptop,left,top,w,h,left,top,w,h)
    } else {
      // Keep a single rigid display anchored to the keyboard throughout opening and typing.
      const offset=frame===3?0:482
      const lid=new Path2D('M560 715 H658 L681 799 L646 804 L641 814 L607 822 L560 822 Z')
      const body=new Path2D(lid)
      body.rect(left-offset,top,w,h)
      ctx.save()
      ctx.translate(offset,0)
      ctx.clip(body,'evenodd')
      ctx.drawImage(laptop,left,top,w,h,left-offset,top,w,h)
      ctx.restore()

      // Keep the lid upright from the first frame on the lap.
      ctx.save()
      ctx.translate(offset+607,822)
      ctx.transform(1,0,-.30,1,0,0)
      ctx.translate(-607,-822)
      ctx.clip(lid)
      ctx.drawImage(laptop,560,715,121,107,560,715,121,107)
      ctx.restore()
    }
    if(typing>=0){
      // Screen contents and individual key presses move independently of the head.
      ctx.save()
      ctx.translate(frame===3?611:1093,744)
      ctx.transform(1,-.035,-.04,1,0,0)
      ctx.fillStyle='#152c51'
      ctx.fillRect(0,0,53,69)
      const chars=Math.floor(typing*16)%43
      for(let i=0;i<6;i++){
        ctx.fillStyle=['#52efe7','#ffd875','#b8ccff'][i%3]
        ctx.fillRect(4,i*10+6,i===5?chars:[38,22,31,18,41][i],4)
      }
      ctx.restore()
      const hand=frame===3?646:1139
      const press=typing%3.7<2.7?Math.sin(t*21)*4:0
      ctx.drawImage(laptop,hand,800,60,26,hand,800+press,60,26)
      ctx.drawImage(laptop,hand+48,789,34,18,hand+48,789-press,34,18)
    }
    ctx.restore()
    scarf(18,-98,110,1,t)
  }
  function seated(t){
    if(t>=10.4) return work(t)
    ctx.save()
    ctx.translate(-1067,-793)
    ctx.beginPath()
    const outline = [[975,800],[975,778],[999,762],[995,724],[1030,702],[1020,625],
      [1101,625],[1096,691],[1098,700],[1126,722],[1126,780],[1120,786],[1093,792],[1032,793],[1017,789],[1009,796],[975,796]]
    outline.forEach(([x,y])=>ctx.lineTo(x,y))
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(original,960,610,200,200,960,610,200,200)
    ctx.restore()
    scarf(24,-98,112,1,t)
  }
  // Atlas frames anchored at the feet so changes of pose don't slide the boots.
  const frames = [[265,454,434],[757,454,434],[1261,456,436],
                  [280,969,465],[768,969,465],[1248,969,362]]
  function pose(i,h){
    const [x,y,height] = frames[i]
    const width = i===4 ? 390 : 338
    const w = width*h/height
    ctx.drawImage(poses,x-width/2,y-height,width,height,-w/2,-h,w,h)
  }
  let width,height,view,start,request,last=-1,active=true
  function layout(){
    view = home.clientWidth
    height = scene.clientHeight
    width = view/home.clientHeight<=1.4 ? height*1672/941 : view
    scene.style.width=width+'px'
  }
  function draw(t){
    const [x,y,h] = position(t)
    const greeting = t>=6 && t<7.85
    const rest = t>=9.35
    const reveal=smooth((t-13.65)/2.7)
    const zoom=1-reveal*Math.max(0,1-view*1672/(width*680))
    const span=width*zoom
    const follow=Math.min(width-view,Math.max(0,x*width/1672-view*(.43+.19*smooth((x-820)/247))))
    const panorama=Math.min(span-view,Math.max(0,1240*span/1672-view/2))
    const camera=follow*(1-reveal)+panorama*reveal
    scene.style.transform='translateX('+(-camera)+'px) scale('+zoom+')'
    canvas.style.left=bubble.style.left=x/16.72+'%'
    canvas.style.top=y/9.41+'%'
    bubble.style.display=greeting?'block':'none'
    bubble.style.top=(y-h-19)/9.41+'%'
    traveler.hidden=!rest
    if(rest){
      traveler.style.left=(x-95)*span/1672-camera+'px'
      traveler.style.width=178*span/1672+'px'
      traveler.style.height=170*zoom*height/941+'px'
      traveler.style.top=home.clientHeight-height*zoom+625*height*zoom/941+'px'
    }
    ctx.setTransform(1,0,0,1,210,290)
    ctx.clearRect(-210,-290,420,340)
    if(rest) return seated(t)
    ctx.fillStyle='rgba(26,21,46,.36)'
    ctx.beginPath()
    ctx.ellipse(0,-2,h*.3,h*.045,0,0,Math.PI*2)
    ctx.fill()
    if(greeting){
      scarf(h*.073,-h*.70,110,1,t)
      pose(Math.floor((t-6)*4)%2+3,h)
    } else if(t>=8.98){
      const crouch=smooth((t-8.98)/.37)
      scarf(22,-(121-23*crouch),111,1,t)
      pose(5,190-30*crouch)
    } else {
      walk(t,h)
    }
  }
  function tick(now){
    if(!active)return
    const t=Math.max(0,(now-start)/1000)
    if(now-last>=(t<16.4?15:40) || last<0){
      draw(t)
      last=now
    }
    if(!reduced.matches || t<16.5) request=requestAnimationFrame(tick)
  }
  function play(event){
    cancelAnimationFrame(request)
    start=performance.now()
    last=-1
    layout()
    if(reduced.matches && event?.type!=="click") draw(17)
    else tick(start)
  }
  Promise.all([angles,poses,original,meadow,laptop].map(img=>img.decode())).then(()=>{
    home.classList.add('playing')
    play()
    traveler.addEventListener('click',play)
    reduced.addEventListener('change',play)
    new ResizeObserver(()=>{
      layout()
      draw(reduced.matches?17:Math.max(0,(performance.now()-start)/1000))
    }).observe(home)
    new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting
      cancelAnimationFrame(request)
      if(active&&!reduced.matches) tick(performance.now())
    }).observe(home)
  })
})()
