import fs from 'node:fs';
import {build} from 'esbuild';
import tailwind from 'tailwindcss';
import postcss from 'postcss';
import config from './theme.mjs';
const files=['index.html','app.jsx','offline.jsx'];
const css=await postcss([tailwind({...config,content:files})]).process('@tailwind base;@tailwind components;@tailwind utilities;', {from:undefined});
fs.writeFileSync('styles.css',css.css);
const common={bundle:true,minify:true,target:'es2020',legalComments:'inline'};
await build({...common,entryPoints:['app.jsx'],outfile:'app.js'});
await build({...common,stdin:{resolveDir:process.cwd(),contents:`
import React from 'react';
import ReactDOM from 'react-dom';
import * as lucide from 'lucide';
import Sortable from 'sortablejs';
Object.assign(window,{React,ReactDOM,Sortable,lucide:{...lucide,createIcons:opts=>lucide.createIcons({icons:lucide.icons,...opts})}});
`},outfile:'vendor.js'});

import {createHash} from 'node:crypto';
const integrity='sha256-'+createHash('sha256').update(fs.readFileSync('app.js')).digest('base64');
for(const file of ['index.html','sw.js']){
  const input=fs.readFileSync(file,'utf8');
  const pattern=/sha256-[a-zA-Z0-9+/]{43}=/g;
  if(input.match(pattern)?.length!==1)throw Error('Expected one app integrity value in '+file);
  fs.writeFileSync(file,input.replace(pattern,integrity));
}
