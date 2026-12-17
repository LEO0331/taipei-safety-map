import ts from 'typescript';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
const files = readdirSync('src',{recursive:true}).filter(p=>/\.tsx?$/.test(p)&&!p.endsWith('.test.ts')&&!p.endsWith('.d.ts'));
const graph = new Map(), errors=[];
let edges=0;
for(const file of files){
  const path=resolve('src',file), source=ts.createSourceFile(path,readFileSync(path,'utf8'),ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS), imports=[];
  for(const statement of source.statements){
    if((ts.isImportDeclaration(statement)||ts.isExportDeclaration(statement))&&statement.moduleSpecifier&&ts.isStringLiteral(statement.moduleSpecifier)){
      const target=statement.moduleSpecifier.text; edges++;
      if(target.startsWith('.')){
        const base=resolve(dirname(path),target), match=files.find(f=>[base,base+'.ts',base+'.tsx'].includes(resolve('src',f)));
        if(match)imports.push(match);
      }
      if(file.startsWith('lib/')&&(/\.tsx$/.test(target)||imports.some(p=>p.endsWith('.tsx'))))errors.push(file+' imports presentation');
    }
  }
  graph.set(file,imports);
}
const seen=new Set(), stack=new Set();
function visit(path){if(stack.has(path)){errors.push('Cycle: '+path);return;}if(seen.has(path))return;seen.add(path);stack.add(path);for(const target of graph.get(path)??[])visit(target);stack.delete(path);}
for(const file of files)visit(file);
if(files.length<50||edges<100)errors.push('Architecture inspection incomplete');
if(errors.length)throw Error([...new Set(errors)].join('\n'));
console.log('Architecture: '+files.length+' files, '+edges+' edges, no cycles.');
