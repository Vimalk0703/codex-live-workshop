import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
process.chdir(import.meta.dirname)
const require=createRequire(import.meta.url)
for (const lib of Object.keys(require('./package.json').dependencies)) assert(fs.existsSync('node_modules/'+lib+'/package.json'),lib)
const data=name=>require('./data/'+name+'.json')
const venues=data('venues-all'), starter=data('venues'), courts=venues.flatMap(v=>v.courts)
assert.equal(venues.length,100)
assert.deepEqual(starter,venues.slice(0,10))
for(const list of [venues,courts]) assert.equal(new Set(list.map(x=>x.id)).size,list.length)
assert.equal(data('cities').length,20)
for(const city of data('cities')) assert.equal(venues.filter(v=>v.city===city).length,5)
assert.deepEqual(new Set(starter.flatMap(v=>v.courts.map(c=>c.sport))),new Set(data('sports')))
for(const c of courts) {
 assert(fs.existsSync('public'+c.image))
 assert(c.weekdayPaise>0 && c.weekendPaise>0)
}
const demo=starter[0].courts[0]
assert(demo.sport==='Pickleball' && demo.weekdayPaise===60000 && demo.weekendPaise===60000)
for(const h of [18,19])assert(!demo.blockedHoursIST.includes(h))
for(const b of data('sample-bookings')) {
 const c=courts.find(c=>c.id===b.courtId)
 assert(c && !c.blockedHoursIST.includes(b.hourIST))
 assert(c.id!==demo.id || b.hourIST<18)
}
// When this folder is a Git repository, confirm the key file is ignored.
if (fs.existsSync('.git')) for(const file of ['.env.local'])execFileSync('git',['check-ignore',file])
console.log('Local checks passed. 10 starter centres, 100 total, 20 cities,',courts.length,'courts. Cloud connections untested.')
