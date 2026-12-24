import{t}from"./src.DOUNRM1C.js";function e(...t){return t.map(t=>Object.entries(t).map(([t,e])=>t+`:`+e).join(`;`)).join(`;`)}var n=new t({container:`container`,autoFit:!0});n.options({type:`interval`,data:{type:`fetch`,value:`https://gw.alipayobjects.com/os/bmw-prod/fb9db6b7-23a5-4c23-bbef-c54a55fee580.csv`},encode:{x:`letter`,y:`frequency`},axis:{y:{labelFormatter:`.0%`}},interaction:{tooltip:{disableNative:!0,bounding:{x:-1/0,y:-1/0,width:1/0,height:1/0},css:{".g2-tooltip":{background:`transparent`,"box-shadow":`none`,transform:`translate(-50%, -100%)`}},offset:[0,-10],mount:`body`,render:(t,{title:r,items:i})=>{let a=n.getContext().canvas.document.getElementsByClassName(`plot`)[0].getRenderBounds(),o=t.target.getRenderBounds().min[1]-a.min[1];return`<div>
        <div style="${e({position:`relative`,background:`#fff`,"box-shadow":`0 6px 12px 0 rgba(0, 0, 0, 0.12)`,"z-index":999,padding:`12px`,"min-width":`120px`})}">
          <h2
            style="${e({"margin-bottom":`9px`,"font-size":`18px`,"line-height":`30px`,"font-weight":`500px`})}"
          >
            Letter: ${r}
          </h2>
          ${i.map(t=>`<div style="font-size: 16px; color: #666">
                  <span style="${e({height:`10px`,width:`10px`,background:t.color,display:`inline-block`,"border-radius":`50%`})}"></span>
                  <span>${t.name}</span>
                  <span>${t.value}</span>
                </div>`).join(``)}
        </div>
        <div style="${e({width:`1px`,height:o+`px`,background:`#aaa`,position:`absolute`,left:`50%`,top:`90%`,"z-index":500})}"></div>
      </div>`}}}}),n.on(`element:click`,({data:t})=>n.emit(`tooltip:show`,{data:t,offsetY:0})),n.on(`plot:click`,()=>n.emit(`tooltip:hide`)),n.render();