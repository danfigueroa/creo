const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
function run(file, test) {
 const html = fs.readFileSync(__dirname+'/'+file+'.html','utf8')
 const context = {assert}
 for (const [,id] of html.matchAll(/id="(\w+)"/g)) context[id]={selectedIndex:0}
 vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+'\n'+test,context)
 console.log(file,'OK')
}
run('acolhimento',`
assert.equal(suggestions(requests).map(x=>x.id).join(), '0,1,2')
act(0,'passed')
assert.ok(!requests[0].prayed)
elsewhere()
assert.equal(suggestions(requests).map(x=>x.id).join(), '2,3')
act(2,'prayed');act(3,'passed')
assert.equal(suggestions(requests).length,0)
`)
run('amigos',`
advance('review');assert.equal(phase,'select')
toggleFriend(0);toggleFriend(1);advance('review');advance('sent')
revoke(0);assert.equal(chosen.size,1)
assert.ok(!choices.innerHTML.includes('Ana Lima'))
revoke(1);assert.match(choices.innerHTML,/Só você/)
`)
run('lista',`
act(0,'saved');assert.ok(!items[0].prayed)
update();assert.match(personal.innerHTML,/NOVIDADE/)
act(0,'muted');assert.ok(!personal.innerHTML.includes('NOVIDADE'))
act(0,'prayed');act(0,'saved');assert.ok(items[0].prayed)
act(0,'saved');lose();update()
assert.equal(items.length,0);assert.ok(!personal.innerHTML.includes('cirurgia'))
`)
