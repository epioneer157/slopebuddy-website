import test from 'node:test';
import assert from 'node:assert/strict';
import {validateIdea,queueRequest,readBoard,publicRequests,pendingRequests,reviewRequest,addVote} from './board.js';
function store(){
 let data=null, version=0;
 return {
  async get(){return structuredClone(data)},
  async getWithMetadata(){return data===null?null:{data:structuredClone(data),etag:String(version)}},
  async setJSON(key,next,condition){
   if(condition.onlyIfNew?data!==null:String(version)!==condition.onlyIfMatch)return {modified:false};
   data=structuredClone(next);version++;return {modified:true};
  }
 }
}
const idea={title:'New resort map',details:'Add better details to the trail maps.'};
const time='2026-12-19T12:00:00Z';
test('validate trims and rejects invalid fields',()=>{assert.deepEqual(validateIdea({title:' New   resort map ',details:idea.details}),idea);assert.throws(()=>validateIdea({title:'bad',details:'short'}),{status:400})});
test('pending ideas are private; approval can edit and publication excludes internals',async()=>{
 const s=store();await queueRequest(s,'a',idea,time);
 assert.deepEqual(publicRequests(await readBoard(s),null),[]);
 assert.equal(pendingRequests(await readBoard(s)).length,1);
 await assert.rejects(addVote(s,'a','v'),{status:404});
 await reviewRequest(s,'a',{...idea,title:'Edited resort map'});
 assert.deepEqual(publicRequests(await readBoard(s),null),[{id:'a',title:'Edited resort map',details:idea.details,createdAt:time,votes:0,voted:false}]);
 assert.deepEqual(pendingRequests(await readBoard(s)),[]);
});
test('rejection removes idea and invalid review is rejected',async()=>{
 const s=store();await queueRequest(s,'a',idea,time);await reviewRequest(s,'a',null);
 assert.deepEqual(await readBoard(s),[]);await assert.rejects(reviewRequest(s,'a',idea),{status:409});
});
test('concurrent suggestions and unique votes do not lose updates; ranked by vote count',async()=>{
 const s=store();await Promise.all([queueRequest(s,'a',idea,time),queueRequest(s,'b',idea,time)]);
 await Promise.all([reviewRequest(s,'a',idea),reviewRequest(s,'b',idea)]);
 await Promise.all([addVote(s,'b','first'),addVote(s,'b','first'),addVote(s,'b','second'),addVote(s,'a','third')]);
 const results=publicRequests(await readBoard(s),'first');
 assert.deepEqual(results.map(x=>[x.id,x.votes,x.voted]),[['b',2,true],['a',1,false]]);
 assert(!JSON.stringify(results).includes('first'));
});
