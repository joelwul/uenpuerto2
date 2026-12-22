document.addEventListener('DOMContentLoaded',()=>{

document.querySelectorAll('.bp-reviews').forEach(section=>{
 const rail=section.querySelector('[data-review-rail]');
 section.querySelector('[data-review-prev]')?.addEventListener('click',()=>rail.scrollBy({left:-rail.clientWidth*.82,behavior:'smooth'}));
 section.querySelector('[data-review-next]')?.addEventListener('click',()=>rail.scrollBy({left:rail.clientWidth*.82,behavior:'smooth'}));
});

});