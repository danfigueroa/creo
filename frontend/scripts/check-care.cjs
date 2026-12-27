const { chromium } = require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath: process.env.CHROMIUM_PATH,headless:true})
 const p=await browser.newPage({locale:'pt-BR',viewport:{width:1280,height:820}})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const origin='http://127.0.0.1:5189'
 await p.addInitScript(()=>{localStorage.setItem('accessToken','fixture');localStorage.setItem('creo-lang','pt-BR')})
 const group={id:'g',name:'Comunidade fictícia',myRole:'ADMIN',isMember:true,joinPolicy:'INVITE_ONLY',description:'Teste',memberCount:2}
 const req={id:'r',title:'Pedido fictício',body:'Conteúdo fictício',category:'OTHER',authorId:'u2',authorUsername:'outra',authorDisplayName:'Outra',status:'ACTIVE',visibility:'PUBLIC',prayedCount:0,createdAt:new Date().toISOString()}
 await p.route('**/*',route=>{
 const u=new URL(route.request().url())
 if(u.origin!==origin)return route.abort()
 if(!u.pathname.startsWith('/mock/'))return route.continue()
 const path=u.pathname.slice(5)
 let json={items:[],total:0,meta:{totalPages:1},pagination:{totalPages:1}}
 if(path==='/profile')json={id:'me',username:'teste',displayName:'Teste',tradition:'CATHOLIC',language:'PT_BR'}
 if(path==='/groups')json={items:[group]}
 if(path==='/groups/g')json=group
 if(path==='/groups/g/invites'&&route.request().method()==='POST')json={items:[{token:'c'.repeat(64)}]}
 if(path==='/invites/redeem')json={name:group.name}
 if(path==='/requests/r')json=req
 if(path==='/me/requests')json={items:[{...req,title:u.searchParams.get('state')+u.searchParams.get('page')}],hasMore:u.searchParams.get('page')==='1'}
 return route.fulfill({json})
 })
 const go=path=>p.goto(origin+path)
 const click=name=>p.getByText(name,{exact:true}).first().click()
 const see=name=>p.getByText(name,{exact:true}).first().waitFor()
 try{
 await go('/profile')
 await see('open1')
 await p.locator('.pager__btn').last().click()
 await see('open2')
 await click('Atendidos')
 await see('answered1')
 console.log('A OK')
 await p.getByRole('button',{name:'Nova intenção'}).first().click()
 await p.locator('.publish footer').getByText(/Só você/).waitFor()
 await p.locator('.publish').getByText('Público',{exact:true}).click()
 await p.locator('.publish footer').getByText(/sem conta/).waitFor()
 console.log('B OK')
 await go('/groups/g')
 await click('Solicitações')
 await click('Criar convite')
 await p.locator('input[readonly]').first().waitFor()
 await go('/invite#'+'c'.repeat(64))
 await see(group.name)
 await click('Solicitar entrada')
 await p.locator('p[role=status]').waitFor()
 console.log('E OK')
 await go('/requests/r')
 await click('Denunciar')
 await click('Enviar denúncia')
 await see('Denúncia recebida para análise.')
 console.log('F OK')
 assert.deepEqual(errors,[])
 }catch(e){console.log(errors, (await p.locator('body').innerText()).slice(-750));throw e}finally{await browser.close()}
})()
