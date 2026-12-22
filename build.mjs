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

