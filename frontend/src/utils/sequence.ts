export function classify(last:number,next:number){
 if(!Number.isSafeInteger(next)||next<1)return 'gap'
 if(next<=last)return 'duplicate'
 return next===last+1?'apply':'gap'
}
