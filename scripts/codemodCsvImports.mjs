
import ts from 'typescript';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname,relative} from 'node:path';
// AST-driven migration of named CSV helpers from the legacy shared barrel.
for(const file of readdirSync('scripts').filter(x=>x.endsWith('.ts')&&x!=='shared.ts')){
 const path=resolve('scripts',file),text=readFileSync(path,'utf8'),ast=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),edits=[];
 for(const node of ast.statements){
   if(!ts.isImportDeclaration(node)||!ts.isStringLiteral(node.moduleSpecifier)||node.moduleSpecifier.text!=='./shared.ts')continue;
   const bindings=node.importClause?.namedBindings;if(!bindings||!ts.isNamedImports(bindings)||node.importClause.isTypeOnly)continue;
   const names=bindings.elements.filter(el=>['parseCsv','decodeCsvBuffer'].includes((el.propertyName??el.name).text));
   if(!names.length)continue;
   const retained=bindings.elements.filter(el=>!names.includes(el));
   if(node.importClause.name)continue;
   const imports=(retained.length?'import { '+retained.map(el=>el.getText(ast)).join(', ')+" } from './shared.ts';\n":'')+'import { '+names.map(el=>el.getText(ast)).join(', ')+" } from '"+('./'+relative(dirname(path),resolve('scripts/sourceCsv.ts')))+"';";
   edits.push({start:node.getStart(ast),end:node.end,imports});
 }
 if(edits.length){console.log(file+': '+edits.length+' AST import migrations');if(process.argv.includes('--write')){let result=text;for(const e of edits.reverse())result=result.slice(0,e.start)+e.imports+result.slice(e.end);writeFileSync(path,result);}}
}
