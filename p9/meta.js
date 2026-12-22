// Shared labels and image names for walk-through and visual index.
export const schemes = {
 A:{title:'사선 바',tag:'두 곡면을 엇갈리게 놓아 입구에서 매장 안쪽으로 시선을 잇습니다.',dist:[1400,1100,984],axis:'두 바 사이',configuration:'좌우 2대씩'},
 B:{title:'대칭 바',tag:'같은 반경의 곡면과 두 개의 바가 후면 로고를 중심으로 마주 봅니다.',dist:[1511,1494,1009],axis:'두 바 사이',configuration:'좌우 2대씩'},
 C:{title:'중앙 바',tag:'원액기둥 네 대를 하나의 원형 바에 모아 양쪽에서 둘러볼 수 있습니다.',dist:[1401,1001,972],axis:'바와 가벽 사이',configuration:'중앙 4대'}
};
export const finishes={steel:'스테인리스',wood:'블랙우드'};
export const views={entry:'입구 전경',front:'매장 정면',angle:'우측 사선',curve:'좌측 사선',high:'상부 전경',bar:'원액 바',inside:'바 안쪽',wall:'왼쪽 선반',shelf:'오른쪽 선반',back:'후면 진열',aisle:'측면 통로',detail:'원물 아크릴'};
export const photo=(l,f,key,small=false)=>'./photos/'+l+'_'+f+'_'+key+(small?'_t':'')+'.webp';
export const planFor=(l)=>'./plans/'+l+'.png';
export const selectedURL=(target,l,f,view='',mode='')=>{
 const u=new URL(target,location.href);
 u.searchParams.set('layout',l);u.searchParams.set('finish',f);
 if(mode)u.searchParams.set('mode',mode);
 u.hash=view;return u.href
};
export const millimetres=n=>n.toLocaleString('en-US');
