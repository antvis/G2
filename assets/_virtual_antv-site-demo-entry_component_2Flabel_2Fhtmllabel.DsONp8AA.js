import{t}from"./src.DOUNRM1C.js";var e=new t({container:`container`,autoFit:!0});e.options({type:`interval`,data:[{repo:`G`,star:918},{repo:`G2`,star:11688},{repo:`G6`,star:10045},{repo:`L7`,star:3125},{repo:`F2`,star:7820},{repo:`S2`,star:1231},{repo:`X6`,star:4755}],encode:{x:`repo`,y:`star`,color:`repo`},labels:[{text:`star`,render:(t,e)=>`
        <div style="left:-50%;top:-20px;position:relative;font-size:14px;">
          <span>${e.repo}</span>
          :
          <a href="https://github.com/antvis/${e.repo}" target="_blank">${e.star}</a>
        </div>
      `}],legend:!1}),e.render();