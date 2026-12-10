"use strict";
const fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,p),"utf8");
const embed=(template,data,c,a)=>template.replace('<script defer src="calculator.js"></script><script defer src="app.js"></script>',"").replace("</body>",()=>'<script id="embedded-data" type="application/json">'+JSON.stringify(data).replace(/</g,"\\u003c")+'</script>\n<script>'+c.replace(/<\/script/gi,"<\\/script")+'</script>\n<script>'+a.replace(/<\/script/gi,"<\\/script")+'</script>\n</body>');
fs.writeFileSync(path.join(__dirname,"index.html"),embed(read("template.html"),JSON.parse(read("nutrient_schedule.json")),read("calculator.js"),read("app.js")));
