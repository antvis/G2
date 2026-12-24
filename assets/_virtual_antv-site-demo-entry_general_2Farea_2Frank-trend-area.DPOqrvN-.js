import{t}from"./src.DOUNRM1C.js";var e=new t({container:`container`}),n={x:t=>t.month,y:t=>200-t.rank,shape:`smooth`};e.options({type:`view`,autoFit:!0,paddingRight:10,data:[{month:`一月`,rank:200},{month:`二月`,rank:160},{month:`三月`,rank:100},{month:`四月`,rank:80},{month:`五月`,rank:99},{month:`六月`,rank:36},{month:`七月`,rank:40},{month:`八月`,rank:20},{month:`九月`,rank:12},{month:`十月`,rank:15},{month:`十一月`,rank:6},{month:`十二月`,rank:1}],scale:{y:{nice:!0,tickMethod:()=>[0,50,100,170,199]}},axis:{y:{labelFormatter:t=>`第${200-t}名`}},children:[{type:`area`,encode:n,style:{opacity:.2},axis:{y:{labelFormatter:`~s`,title:!1}},style:{fill:`l(270) 0:#ffffff 0.9:#7ec2f3 1:#1890ff`,fillOpacity:.2},tooltip:!1},{type:`line`,encode:n,interaction:{tooltip:{render:(t,{title:e,items:n})=>`
<div style="display: flex; align-items: center;">
  <span>${e}：第</span>
  <h2
    style="
        margin-left: 8px;
        margin-right: 8px;
        margin-top:4px;
        font-size: 18px;
        line-height: 36px;
        font-weight: 500px"
  >
    ${200-n[0].value}
  </h2>
  <span>名</span>
</div>
          `}},style:{lineWidth:2}}]}),e.render();