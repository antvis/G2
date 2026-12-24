import{t}from"./src.DOUNRM1C.js";var e=`This Is Just To Say
William Carlos Williams, 1934

I have eaten
the plums
that were in
the icebox

and which
you were probably
saving
for breakfast

Forgive me
they were delicious
so sweet
and so cold`.split(`
`).map(t=>({text:t})),n=new t({container:`container`,autoFit:!0});n.options({type:`text`,data:e,encode:{x:.5,y:(t,e)=>e,text:`text`,color:(t,e)=>e,opacity:(t,e)=>e},scale:{y:{type:`point`},color:{offset:t=>1-t}},style:{textAlign:`center`,textBaseline:`middle`,fontSize:16},axis:!1,legend:!1}),n.render();