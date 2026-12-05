const reais=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})
const digits=value=>value.replace(/\D/g,'')
export function parsePrice(value){
  return digits(value)===''?null:Number(digits(value))/100
}
export function formatPrice(value){
  return value==null?'':reais.format(value)
}
export function bindPriceMask(input){
  const format=()=>{
    const remaining=digits(input.value.slice(input.selectionEnd)).length
    const cents=digits(input.value)
    input.value=cents?formatPrice(Number(cents)/100):''
    let cursor=input.value.length
    for(let n=0;cursor>0&&n<remaining;){if(/\d/.test(input.value[--cursor]))n++}
    input.setSelectionRange(cursor,cursor)
    input.setCustomValidity(cents.length&&Number(cents)>999999999999?'Preço máximo de R$ 9.999.999.999,99.':'')
  }
  input.addEventListener('input',format)
  input.addEventListener('paste',e=>{
    const pasted=e.clipboardData.getData('text').trim()
    const match=pasted.match(/^(?:R\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/)
    if(!match)return
    e.preventDefault()
    input.value=digits(match[1])+(match[2]||'').padEnd(2,'0')
    input.setSelectionRange(input.value.length,input.value.length)
    format()
  })
  input.addEventListener('keydown',e=>{
    if(e.key==='Backspace'&&input.selectionStart===input.value.length&&input.selectionEnd===input.value.length&&parsePrice(input.value)===0){e.preventDefault();input.value='';format()}
  })
}

