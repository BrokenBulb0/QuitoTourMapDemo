import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'
import {gunzipSync} from 'node:zlib'
fs.mkdirSync('dist',{recursive:true})
for(const file of ['index.html','style.css','andes.svg'])fs.copyFileSync('src/'+file,'dist/'+file)
for (const prefix of ['quito','blocks']){
const tar=Buffer.concat(fs.readdirSync('assets').filter(f=>f.startsWith(prefix+'.tgz.')).sort().map(f=>fs.readFileSync('assets/'+f)))
execFileSync('tar',['-xzf','-','-C','dist'],{input:tar})
}
for(const name of ['urban.gz','cover.gz'])fs.copyFileSync('src/'+name,'dist/data/'+name)
for(const file of fs.readdirSync('dist/city')){
 const data=fs.readFileSync('dist/city/'+file)
 if(data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(8)!==data.length)throw Error(file)
}
if(fs.readdirSync('dist/city').length!==212)throw Error('Incomplete model set')
for(const file of fs.readdirSync('dist/data'))if(file.endsWith('.gz'))gunzipSync(fs.readFileSync('dist/data/'+file))
await import('./surfaces.js')
const sizes={meadow:512,slate:512,rock:512,bitumen:512,bark:256,leaves:512,coach:256,skyline:1024,andesite:512,tracery:256,tower:512}
for(const [name,n] of Object.entries(sizes)){
 const rgba=gunzipSync(fs.readFileSync('dist/data/'+name+'.gz'))
 if(rgba.length!==4*n*n)throw Error('Invalid texture size '+name)
}
await build({entryPoints:['src/main.js'],bundle:true,format:'esm',minify:true,outfile:'dist/app.js'})
await import('./checks.js')
await import('./simulation.js')
