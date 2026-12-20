import {build} from 'vite';
import {mkdirSync,cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true});
cpSync('public','dist',{recursive:true});
mkdirSync('dist/assets',{recursive:true});
for(const name of ['ski-hero.webp','icon.png','trail-terrain.webp']){
 const binary=Buffer.from(readFileSync('artwork/'+name+'.b64','utf8'),'base64');
 if(binary.length<1000)throw Error('Invalid artwork '+name);
 writeFileSync('dist/assets/'+name,binary);
}

await build({configFile:false,build:{outDir:'dist',emptyOutDir:false,copyPublicDir:false,lib:{entry:'feedback.js',formats:['es'],fileName:()=> 'feedback.js'}}});
